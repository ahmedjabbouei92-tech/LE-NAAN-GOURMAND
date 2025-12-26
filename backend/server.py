from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, time as dt_time, timedelta
from passlib.context import CryptContext
import jwt
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.environ.get('JWT_SECRET', 'your_secret_key')
JWT_ALGORITHM = "HS256"

# Stripe
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    role: str = "admin"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    order: int = 0

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    order: int = 0

class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category_id: str
    image_url: Optional[str] = None
    available: bool = True

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    price: float
    category_id: str
    image_url: Optional[str] = None
    available: bool = True

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int
    notes: Optional[str] = None

class OrderCreate(BaseModel):
    items: List[OrderItem]
    delivery_type: str  # "click_collect" or "delivery"
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    delivery_address: Optional[str] = None
    postal_code: Optional[str] = None
    notes: Optional[str] = None

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    items: List[OrderItem]
    subtotal: float
    delivery_fee: float
    total: float
    delivery_type: str
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    delivery_address: Optional[str] = None
    postal_code: Optional[str] = None
    notes: Optional[str] = None
    status: str = "pending"  # pending, paid, preparing, ready, completed, cancelled
    payment_session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderStatusUpdate(BaseModel):
    status: str

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "restaurant_settings"
    restaurant_open: bool = True
    opening_hours: Dict[str, Dict[str, str]] = {}
    delivery_start_hour: int = 18  # 18h00
    delivery_end_hour: int = 0  # 00h00 (midnight)
    delivery_zones: List[str] = []  # postal codes
    delivery_fee: float = 3.0
    delivery_radius_km: Optional[float] = None

class SettingsUpdate(BaseModel):
    restaurant_open: Optional[bool] = None
    opening_hours: Optional[Dict[str, Dict[str, str]]] = None
    delivery_start_hour: Optional[int] = None
    delivery_end_hour: Optional[int] = None
    delivery_zones: Optional[List[str]] = None
    delivery_fee: Optional[float] = None
    delivery_radius_km: Optional[float] = None

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    order_id: str
    amount: float
    currency: str = "eur"
    payment_status: str = "pending"  # pending, paid, failed, expired
    status: str = "initiated"  # initiated, completed, failed
    metadata: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Address Book Models
class AddressCreate(BaseModel):
    label: str  # "Maison", "Bureau", etc.
    address: str
    postal_code: str
    city: str
    phone: Optional[str] = None
    is_default: bool = False

class Address(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    label: str
    address: str
    postal_code: str
    city: str
    phone: Optional[str] = None
    is_default: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    token = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return token

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Non authentifié")
    token = authorization.replace("Bearer ", "")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token invalide")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Utilisateur non trouvé")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")

# ==================== DELIVERY TIME CHECK ====================

def is_delivery_available() -> bool:
    """Check if delivery is available based on current time (18h-00h)"""
    now = datetime.now()
    current_hour = now.hour
    # Delivery from 18:00 to 00:00 (midnight)
    if current_hour >= 18 or current_hour < 0:
        return True
    return False

async def is_restaurant_open() -> bool:
    """Check if restaurant is open based on configured hours"""
    settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
    if not settings or not settings.get("restaurant_open"):
        return False
    
    now = datetime.now()
    day_name = now.strftime("%A").lower()
    # Convert French to English day names
    day_map = {
        "lundi": "monday", "mardi": "tuesday", "mercredi": "wednesday",
        "jeudi": "thursday", "vendredi": "friday", "samedi": "saturday",
        "dimanche": "sunday"
    }
    
    # Get English day name
    weekday = now.strftime("%A").lower()
    if weekday not in settings.get("opening_hours", {}):
        weekday = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"][now.weekday()]
    
    hours = settings.get("opening_hours", {}).get(weekday)
    if not hours:
        return True  # If no hours configured, assume open
    
    open_time = hours.get("open", "00:00")
    close_time = hours.get("close", "23:59")
    
    # Parse times
    open_hour, open_minute = map(int, open_time.split(":"))
    close_hour, close_minute = map(int, close_time.split(":"))
    
    current_time = now.hour * 60 + now.minute
    open_minutes = open_hour * 60 + open_minute
    close_minutes = close_hour * 60 + close_minute
    
    # Handle overnight closing (e.g., open until 01:00)
    if close_hour < open_hour or (close_hour == 1 and open_hour > 1):
        # Restaurant closes after midnight
        if current_time >= open_minutes or current_time <= close_minutes:
            return True
    else:
        # Normal hours (same day)
        if open_minutes <= current_time <= close_minutes:
            return True
    
    return False

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    user = User(
        email=user_data.email,
        name=user_data.name,
        role="admin"
    )
    doc = user.model_dump()
    doc['password'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    token = create_access_token({"user_id": user.id})
    return {"user": user.model_dump(), "token": token}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    token = create_access_token({"user_id": user['id']})
    user_obj = User(**user)
    return {"user": user_obj.model_dump(), "token": token}

# ==================== CLIENT AUTH ROUTES ====================

@api_router.post("/client/register")
async def client_register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    user = User(
        email=user_data.email,
        name=user_data.name,
        role="client"
    )
    doc = user.model_dump()
    doc['password'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    doc['phone'] = ""
    doc['address'] = ""
    doc['postal_code'] = ""
    
    await db.users.insert_one(doc)
    token = create_access_token({"user_id": user.id})
    return {"user": user.model_dump(), "token": token}

@api_router.post("/client/login")
async def client_login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    if user.get('role') != 'client':
        raise HTTPException(status_code=403, detail="Accès réservé aux clients")
    
    token = create_access_token({"user_id": user['id']})
    user_obj = User(**user)
    return {"user": user_obj.model_dump(), "token": token}

@api_router.get("/client/profile")
async def get_client_profile(current_user: User = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user.id}, {"_id": 0, "password": 0})
    return user

@api_router.put("/client/profile")
async def update_client_profile(
    phone: Optional[str] = None,
    address: Optional[str] = None,
    postal_code: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    update_data = {}
    if phone is not None:
        update_data['phone'] = phone
    if address is not None:
        update_data['address'] = address
    if postal_code is not None:
        update_data['postal_code'] = postal_code
    
    if update_data:
        await db.users.update_one(
            {"id": current_user.id},
            {"$set": update_data}
        )
    
    user = await db.users.find_one({"id": current_user.id}, {"_id": 0, "password": 0})
    return user

@api_router.get("/client/orders")
async def get_client_orders(current_user: User = Depends(get_current_user)):
    orders = await db.orders.find(
        {"customer_email": current_user.email},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    
    return orders

# ==================== ADDRESS BOOK ROUTES ====================

@api_router.get("/client/addresses")
async def get_client_addresses(current_user: User = Depends(get_current_user)):
    addresses = await db.addresses.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("is_default", -1).to_list(50)
    return addresses

@api_router.post("/client/addresses")
async def create_client_address(address_data: AddressCreate, current_user: User = Depends(get_current_user)):
    # If this is the default address, unset other defaults
    if address_data.is_default:
        await db.addresses.update_many(
            {"user_id": current_user.id},
            {"$set": {"is_default": False}}
        )
    
    # Check if this is the first address (make it default)
    existing_count = await db.addresses.count_documents({"user_id": current_user.id})
    is_first = existing_count == 0
    
    address = Address(
        user_id=current_user.id,
        label=address_data.label,
        address=address_data.address,
        postal_code=address_data.postal_code,
        city=address_data.city,
        phone=address_data.phone,
        is_default=address_data.is_default or is_first
    )
    
    doc = address.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.addresses.insert_one(doc)
    
    # Return without _id
    del doc['_id'] if '_id' in doc else None
    return {"message": "Adresse ajoutée", "id": doc['id']}

@api_router.put("/client/addresses/{address_id}")
async def update_client_address(address_id: str, address_data: AddressCreate, current_user: User = Depends(get_current_user)):
    # Verify ownership
    existing = await db.addresses.find_one({"id": address_id, "user_id": current_user.id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Adresse non trouvée")
    
    # If setting as default, unset others
    if address_data.is_default:
        await db.addresses.update_many(
            {"user_id": current_user.id, "id": {"$ne": address_id}},
            {"$set": {"is_default": False}}
        )
    
    await db.addresses.update_one(
        {"id": address_id},
        {"$set": {
            "label": address_data.label,
            "address": address_data.address,
            "postal_code": address_data.postal_code,
            "city": address_data.city,
            "phone": address_data.phone,
            "is_default": address_data.is_default
        }}
    )
    
    updated = await db.addresses.find_one({"id": address_id}, {"_id": 0})
    return updated

@api_router.delete("/client/addresses/{address_id}")
async def delete_client_address(address_id: str, current_user: User = Depends(get_current_user)):
    # Verify ownership
    existing = await db.addresses.find_one({"id": address_id, "user_id": current_user.id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Adresse non trouvée")
    
    await db.addresses.delete_one({"id": address_id})
    
    # If deleted was default, set another as default
    if existing.get('is_default'):
        first_address = await db.addresses.find_one({"user_id": current_user.id}, {"_id": 0})
        if first_address:
            await db.addresses.update_one(
                {"id": first_address['id']},
                {"$set": {"is_default": True}}
            )
    
    return {"message": "Adresse supprimée"}

@api_router.put("/client/addresses/{address_id}/default")
async def set_default_address(address_id: str, current_user: User = Depends(get_current_user)):
    # Verify ownership
    existing = await db.addresses.find_one({"id": address_id, "user_id": current_user.id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Adresse non trouvée")
    
    # Unset all defaults
    await db.addresses.update_many(
        {"user_id": current_user.id},
        {"$set": {"is_default": False}}
    )
    
    # Set this one as default
    await db.addresses.update_one(
        {"id": address_id},
        {"$set": {"is_default": True}}
    )
    
    return {"message": "Adresse par défaut mise à jour"}

# ==================== PUBLIC ROUTES ====================

@api_router.get("/menu/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return categories

@api_router.get("/menu/items", response_model=List[MenuItem])
async def get_menu_items(category_id: Optional[str] = None):
    query = {"available": True}
    if category_id:
        query["category_id"] = category_id
    items = await db.menu_items.find(query, {"_id": 0}).to_list(1000)
    return items

@api_router.get("/settings/hours")
async def get_hours():
    settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
    if not settings:
        default_settings = Settings()
        doc = default_settings.model_dump()
        await db.settings.insert_one(doc)
        settings = doc
    
    # Check if restaurant is currently open based on hours
    is_open = await is_restaurant_open()
    
    return {
        "restaurant_open": is_open and settings.get("restaurant_open", True),
        "opening_hours": settings.get("opening_hours", {}),
        "manual_override": settings.get("restaurant_open", True)
    }

@api_router.get("/settings/delivery")
async def get_delivery_settings():
    settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
    if not settings:
        default_settings = Settings()
        doc = default_settings.model_dump()
        await db.settings.insert_one(doc)
        settings = doc
    
    delivery_available = is_delivery_available()
    return {
        "delivery_available": delivery_available,
        "delivery_start_hour": settings.get("delivery_start_hour", 18),
        "delivery_end_hour": settings.get("delivery_end_hour", 0),
        "delivery_zones": settings.get("delivery_zones", []),
        "delivery_fee": settings.get("delivery_fee", 3.0),
        "delivery_radius_km": settings.get("delivery_radius_km")
    }

# ==================== ORDER ROUTES ====================

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate):
    # Check if restaurant is open
    is_open = await is_restaurant_open()
    if not is_open:
        raise HTTPException(status_code=400, detail="Le restaurant est actuellement fermé. Horaires: 11h30 - 01h00")
    
    # Validate delivery if needed
    if order_data.delivery_type == "delivery":
        if not is_delivery_available():
            raise HTTPException(status_code=400, detail="La livraison n'est disponible qu'entre 18h00 et 00h00")
        if not order_data.delivery_address or not order_data.postal_code:
            raise HTTPException(status_code=400, detail="Adresse et code postal requis pour la livraison")
    
    # Calculate totals
    subtotal = sum(item.price * item.quantity for item in order_data.items)
    delivery_fee = 0.0
    
    if order_data.delivery_type == "delivery":
        settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
        if settings:
            delivery_fee = settings.get("delivery_fee", 3.0)
        else:
            delivery_fee = 3.0
    
    total = subtotal + delivery_fee
    
    order = Order(
        items=order_data.items,
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total=total,
        delivery_type=order_data.delivery_type,
        customer_name=order_data.customer_name,
        customer_phone=order_data.customer_phone,
        customer_email=order_data.customer_email,
        delivery_address=order_data.delivery_address,
        postal_code=order_data.postal_code,
        notes=order_data.notes
    )
    
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.orders.insert_one(doc)
    
    return order

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    if isinstance(order['created_at'], str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    return Order(**order)

# ==================== PAYMENT ROUTES ====================

@api_router.post("/payment/checkout")
async def create_checkout(request: Request, order_id: str, origin_url: str):
    # Get order
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # Create checkout session
    success_url = f"{origin_url}/order-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/cart"
    
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_request = CheckoutSessionRequest(
        amount=float(order['total']),
        currency="eur",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"order_id": order_id}
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Save payment transaction
    payment = PaymentTransaction(
        session_id=session.session_id,
        order_id=order_id,
        amount=float(order['total']),
        metadata={"order_id": order_id}
    )
    doc = payment.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.payment_transactions.insert_one(doc)
    
    # Update order with session_id
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"payment_session_id": session.session_id}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payment/status/{session_id}")
async def get_payment_status(request: Request, session_id: str):
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update payment transaction
    payment = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if payment and payment['payment_status'] != 'paid' and checkout_status.payment_status == 'paid':
        await db.payment_transactions.update_one(
            {"session_id": session_id, "payment_status": {"$ne": "paid"}},
            {"$set": {
                "payment_status": checkout_status.payment_status,
                "status": "completed",
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        # Update order status
        await db.orders.update_one(
            {"payment_session_id": session_id},
            {"$set": {"status": "paid"}}
        )
    
    return checkout_status.model_dump()

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            # Update payment and order
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id, "payment_status": {"$ne": "paid"}},
                {"$set": {
                    "payment_status": "paid",
                    "status": "completed",
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }}
            )
            
            await db.orders.update_one(
                {"payment_session_id": webhook_response.session_id},
                {"$set": {"status": "paid"}}
            )
        
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== ADMIN ROUTES ====================

@api_router.get("/admin/categories", response_model=List[Category])
async def admin_get_categories(current_user: User = Depends(get_current_user)):
    categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return categories

@api_router.post("/admin/categories", response_model=Category)
async def admin_create_category(category_data: CategoryCreate, current_user: User = Depends(get_current_user)):
    category = Category(**category_data.model_dump())
    doc = category.model_dump()
    await db.categories.insert_one(doc)
    return category

@api_router.put("/admin/categories/{category_id}", response_model=Category)
async def admin_update_category(category_id: str, category_data: CategoryCreate, current_user: User = Depends(get_current_user)):
    result = await db.categories.update_one(
        {"id": category_id},
        {"$set": category_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    return Category(**category)

@api_router.delete("/admin/categories/{category_id}")
async def admin_delete_category(category_id: str, current_user: User = Depends(get_current_user)):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Catégorie non trouvée")
    return {"message": "Catégorie supprimée"}

@api_router.get("/admin/menu/items", response_model=List[MenuItem])
async def admin_get_menu_items(current_user: User = Depends(get_current_user)):
    items = await db.menu_items.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/admin/menu/items", response_model=MenuItem)
async def admin_create_menu_item(item_data: MenuItemCreate, current_user: User = Depends(get_current_user)):
    item = MenuItem(**item_data.model_dump())
    doc = item.model_dump()
    await db.menu_items.insert_one(doc)
    return item

@api_router.put("/admin/menu/items/{item_id}", response_model=MenuItem)
async def admin_update_menu_item(item_id: str, item_data: MenuItemCreate, current_user: User = Depends(get_current_user)):
    result = await db.menu_items.update_one(
        {"id": item_id},
        {"$set": item_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Article non trouvé")
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return MenuItem(**item)

@api_router.delete("/admin/menu/items/{item_id}")
async def admin_delete_menu_item(item_id: str, current_user: User = Depends(get_current_user)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article non trouvé")
    return {"message": "Article supprimé"}

@api_router.get("/admin/settings", response_model=Settings)
async def admin_get_settings(current_user: User = Depends(get_current_user)):
    settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
    if not settings:
        default_settings = Settings()
        doc = default_settings.model_dump()
        await db.settings.insert_one(doc)
        return default_settings
    return Settings(**settings)

@api_router.put("/admin/settings")
async def admin_update_settings(settings_data: SettingsUpdate, current_user: User = Depends(get_current_user)):
    update_dict = {k: v for k, v in settings_data.model_dump().items() if v is not None}
    if update_dict:
        await db.settings.update_one(
            {"id": "restaurant_settings"},
            {"$set": update_dict},
            upsert=True
        )
    settings = await db.settings.find_one({"id": "restaurant_settings"}, {"_id": 0})
    return settings

@api_router.get("/admin/orders", response_model=List[Order])
async def admin_get_orders(current_user: User = Depends(get_current_user)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

@api_router.put("/admin/orders/{order_id}/status")
async def admin_update_order_status(order_id: str, status_data: OrderStatusUpdate, current_user: User = Depends(get_current_user)):
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status_data.status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(order['created_at'], str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    return Order(**order)

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()