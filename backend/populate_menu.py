import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def populate_menu():
    print("🗑️  Nettoyage des anciennes données...")
    await db.categories.delete_many({})
    await db.menu_items.delete_many({})
    
    # Créer les catégories
    categories = [
        {"id": str(uuid.uuid4()), "name": "Naans", "description": "Nos délicieux naans", "order": 1},
        {"id": str(uuid.uuid4()), "name": "Tacos", "description": "Tacos gourmands", "order": 2},
        {"id": str(uuid.uuid4()), "name": "Burgers", "description": "Burgers classiques", "order": 3},
        {"id": str(uuid.uuid4()), "name": "Naan Burgers", "description": "Burgers dans du naan", "order": 4},
        {"id": str(uuid.uuid4()), "name": "Bowls", "description": "Nos bowls", "order": 5},
        {"id": str(uuid.uuid4()), "name": "Assiettes", "description": "Assiettes complètes", "order": 6},
        {"id": str(uuid.uuid4()), "name": "Sandwichs Spécial", "description": "Sandwichs gourmands", "order": 7},
        {"id": str(uuid.uuid4()), "name": "Accompagnements", "description": "Frites, nuggets et plus", "order": 8},
        {"id": str(uuid.uuid4()), "name": "Menus", "description": "Nos menus complets", "order": 9},
    ]
    
    print("📦 Création des catégories...")
    await db.categories.insert_many(categories)
    
    # Helper pour trouver l'ID de catégorie
    def get_cat_id(name):
        return next(c["id"] for c in categories if c["name"] == name)
    
    # Menu items
    menu_items = []
    
    # NAANS
    naans_cat = get_cat_id("Naans")
    naans = [
        {"name": "Tandoori", "description": "Poulet Paprika", "price": 8.00},
        {"name": "Tandoori + Frites", "description": "Poulet Paprika avec frites", "price": 9.00},
        {"name": "Tandoori Menu", "description": "Poulet Paprika + Frites + Boisson", "price": 10.00},
        {"name": "Chicken Tikka", "description": "Poulet Curry", "price": 8.00},
        {"name": "Chicken Tikka + Frites", "description": "Poulet Curry avec frites", "price": 9.00},
        {"name": "Chicken Tikka Menu", "description": "Poulet Curry + Frites + Boisson", "price": 10.00},
        {"name": "L'Oriental", "description": "Poulet Mariné, Poivrons, Oignon", "price": 8.00},
        {"name": "L'Oriental + Frites", "description": "Poulet Mariné, Poivrons, Oignon avec frites", "price": 9.00},
        {"name": "L'Oriental Menu", "description": "Poulet Mariné, Poivrons, Oignon + Frites + Boisson", "price": 10.00},
        {"name": "Kefta", "description": "Viande Hachée Marinée", "price": 8.00},
        {"name": "Kefta + Frites", "description": "Viande Hachée Marinée avec frites", "price": 9.00},
        {"name": "Kefta Menu", "description": "Viande Hachée Marinée + Frites + Boisson", "price": 10.00},
    ]
    
    for item in naans:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": naans_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # TACOS
    tacos_cat = get_cat_id("Tacos")
    tacos = [
        {"name": "Tacos Simple", "description": "1 viande au choix", "price": 8.00},
        {"name": "Tacos Simple + Frites", "description": "1 viande au choix avec frites", "price": 9.00},
        {"name": "Tacos Simple Menu", "description": "1 viande au choix + Frites + Boisson", "price": 10.00},
        {"name": "Tacos Caprice", "description": "2 viandes au choix", "price": 9.00},
        {"name": "Tacos Caprice + Frites", "description": "2 viandes au choix avec frites", "price": 10.00},
        {"name": "Tacos Caprice Menu", "description": "2 viandes au choix + Frites + Boisson", "price": 11.00},
        {"name": "Tacos Royal", "description": "3 viandes au choix", "price": 11.00},
        {"name": "Tacos Royal + Frites", "description": "3 viandes au choix avec frites", "price": 12.00},
        {"name": "Tacos Royal Menu", "description": "3 viandes au choix + Frites + Boisson", "price": 13.00},
        {"name": "Tacos Cordon Bleu", "description": "1x Cordon Bleu", "price": 8.00},
        {"name": "Tacos Tenders", "description": "2x Tenders", "price": 8.00},
        {"name": "Tacos Le Steak", "description": "3x Steaks 45g", "price": 8.00},
        {"name": "Tacos L'Escalope", "description": "Escalope Mariné", "price": 8.00},
        {"name": "Tacos Kebab", "description": "Kebab Dinde et Veau", "price": 8.00},
        {"name": "Tacos Merguez", "description": "Merguez Épicé", "price": 8.00},
        {"name": "Tacos Végétarien", "description": "Falafel, Crudités", "price": 8.00},
        {"name": "Tacos Le Gourmand", "description": "Tandoori, Tikka", "price": 9.00},
    ]
    
    for item in tacos:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": tacos_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # BURGERS CLASSIQUES
    burgers_cat = get_cat_id("Burgers")
    burgers = [
        {"name": "Chicken Burger", "description": "Poulet Pané, Cheddar", "price": 6.50},
        {"name": "Chicken Burger + Frites", "description": "Poulet Pané, Cheddar avec frites", "price": 7.50},
        {"name": "Chicken Burger Menu", "description": "Poulet Pané, Cheddar + Frites + Boisson", "price": 8.50},
        {"name": "Cheese Burger", "description": "1 Steak, Cheddar", "price": 6.50},
        {"name": "Cheese Burger + Frites", "description": "1 Steak, Cheddar avec frites", "price": 7.50},
        {"name": "Cheese Burger Menu", "description": "1 Steak, Cheddar + Frites + Boisson", "price": 8.50},
        {"name": "Gourmand Burger", "description": "3 Steaks, Cheddar, Bacon", "price": 10.00},
        {"name": "Gourmand Burger + Frites", "description": "3 Steaks, Cheddar, Bacon avec frites", "price": 11.00},
        {"name": "Gourmand Burger Menu", "description": "3 Steaks, Cheddar, Bacon + Frites + Boisson", "price": 12.00},
        {"name": "Végé Burger", "description": "Galette Végétarienne, Cheddar", "price": 6.50},
        {"name": "Végé Burger + Frites", "description": "Galette Végétarienne, Cheddar avec frites", "price": 7.50},
        {"name": "Végé Burger Menu", "description": "Galette Végétarienne, Cheddar + Frites + Boisson", "price": 8.50},
        {"name": "Le 360", "description": "2x Steaks 180g, 2x Cheddars", "price": 10.50},
        {"name": "Le 360 + Frites", "description": "2x Steaks 180g, 2x Cheddars avec frites", "price": 11.50},
        {"name": "Le 360 Menu", "description": "2x Steaks 180g, 2x Cheddars + Frites + Boisson", "price": 12.50},
    ]
    
    for item in burgers:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": burgers_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # NAAN BURGERS
    naan_burgers_cat = get_cat_id("Naan Burgers")
    naan_burgers = [
        {"name": "Tenders Burger", "description": "2 Tenders, Cheddar", "price": 9.00},
        {"name": "Tenders Burger + Frites", "description": "2 Tenders, Cheddar avec frites", "price": 10.00},
        {"name": "Tenders Burger Menu", "description": "2 Tenders, Cheddar + Frites + Boisson", "price": 11.00},
        {"name": "Le 180", "description": "1 Steak 180g, Cheddar", "price": 10.00},
        {"name": "Le 180 + Frites", "description": "1 Steak 180g, Cheddar avec frites", "price": 11.00},
        {"name": "Le 180 Menu", "description": "1 Steak 180g, Cheddar + Frites + Boisson", "price": 12.00},
        {"name": "Big Bacon", "description": "Steak, Galette PDT, Bacon, Cheddar", "price": 10.00},
        {"name": "Big Bacon + Frites", "description": "Steak, Galette PDT, Bacon, Cheddar avec frites", "price": 11.00},
        {"name": "Big Bacon Menu", "description": "Steak, Galette PDT, Bacon, Cheddar + Frites + Boisson", "price": 12.00},
        {"name": "Naan Végé Burger", "description": "Galette Végétarienne, Cheddar", "price": 8.00},
        {"name": "Naan Végé Burger + Frites", "description": "Galette Végétarienne, Cheddar avec frites", "price": 9.00},
        {"name": "Naan Végé Burger Menu", "description": "Galette Végétarienne, Cheddar + Frites + Boisson", "price": 10.00},
    ]
    
    for item in naan_burgers:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": naan_burgers_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # BOWLS
    bowls_cat = get_cat_id("Bowls")
    bowls = [
        {"name": "Bowl Simple", "description": "1 viande au choix", "price": 9.00},
        {"name": "Bowl Caprice", "description": "2 viandes au choix", "price": 10.00},
        {"name": "Bowl Royal", "description": "3 viandes au choix", "price": 11.00},
        {"name": "Bowl NG", "description": "Riz, sauce fromagère, tenders, chili thaï, oignon frits", "price": 11.00},
    ]
    
    for item in bowls:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": bowls_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # ASSIETTES
    assiettes_cat = get_cat_id("Assiettes")
    assiettes = [
        {"name": "Assiette Simple", "description": "1 viande au choix", "price": 12.00},
        {"name": "Assiette Caprice", "description": "2 viandes au choix", "price": 13.00},
        {"name": "Assiette Royal", "description": "3 viandes au choix", "price": 14.00},
    ]
    
    for item in assiettes:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": assiettes_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # SANDWICHS SPÉCIAL
    sandwichs_cat = get_cat_id("Sandwichs Spécial")
    sandwichs = [
        {"name": "Palmer", "description": "Kebab, Mozza, Bacon", "price": 9.00},
        {"name": "Palmer + Frites", "description": "Kebab, Mozza, Bacon avec frites", "price": 10.00},
        {"name": "Palmer Menu", "description": "Kebab, Mozza, Bacon + Frites + Boisson", "price": 11.00},
        {"name": "Raclette", "description": "2 Steaks, GPDT, Raclette", "price": 9.00},
        {"name": "Raclette + Frites", "description": "2 Steaks, GPDT, Raclette avec frites", "price": 10.00},
        {"name": "Raclette Menu", "description": "2 Steaks, GPDT, Raclette + Frites + Boisson", "price": 11.00},
        {"name": "Normand", "description": "Poulet, Sauce Fromagère", "price": 9.00},
        {"name": "Normand + Frites", "description": "Poulet, Sauce Fromagère avec frites", "price": 10.00},
        {"name": "Normand Menu", "description": "Poulet, Sauce Fromagère + Frites + Boisson", "price": 11.00},
        {"name": "Suprême", "description": "3 Steaks, GPDT, Bacon, Escalope de Poulet", "price": 11.00},
        {"name": "Suprême + Frites", "description": "3 Steaks, GPDT, Bacon, Escalope de Poulet avec frites", "price": 12.00},
        {"name": "Suprême Menu", "description": "3 Steaks, GPDT, Bacon, Escalope de Poulet + Frites + Boisson", "price": 13.00},
    ]
    
    for item in sandwichs:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": sandwichs_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # ACCOMPAGNEMENTS
    accompagnements_cat = get_cat_id("Accompagnements")
    accompagnements = [
        {"name": "Frites Classic", "description": "Portion de frites", "price": 2.50},
        {"name": "Frites Cheddar", "description": "Frites avec cheddar fondu", "price": 3.00},
        {"name": "Frites Cheddar Oignon", "description": "Frites avec cheddar et oignons frits", "price": 3.50},
        {"name": "Stick Mozza x4", "description": "4 bâtonnets de mozzarella", "price": 4.00},
        {"name": "Nuggets x4", "description": "4 nuggets de poulet", "price": 4.00},
        {"name": "Oignon Rings x4", "description": "4 rondelles d'oignon", "price": 3.50},
        {"name": "Tenders x4", "description": "4 tenders de poulet", "price": 5.50},
        {"name": "Wings x4", "description": "4 ailes de poulet", "price": 5.00},
        {"name": "Camembert x4", "description": "4 camemberts panés", "price": 4.00},
        {"name": "Cheese Naan", "description": "Naan au fromage", "price": 4.00},
    ]
    
    for item in accompagnements:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": accompagnements_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    # MENUS
    menus_cat = get_cat_id("Menus")
    menus = [
        {"name": "Menu Big Blindé", "description": "Naan au choix + Cheese Burger + Frites + 2 Wings + 2 Tenders + Boisson 33cl", "price": 16.00},
        {"name": "Menu Le Blindé", "description": "Naan au choix + Cheese Burger + Frites + Boisson 33cl", "price": 13.00},
        {"name": "Menu Enfant", "description": "Cheese burger ou 5 nuggets ou barquette kebab + Frites + Capri Sun", "price": 6.50},
    ]
    
    for item in menus:
        menu_items.append({
            "id": str(uuid.uuid4()),
            "category_id": menus_cat,
            "name": item["name"],
            "description": item["description"],
            "price": item["price"],
            "image_url": None,
            "available": True
        })
    
    print(f"🍔 Création de {len(menu_items)} articles...")
    await db.menu_items.insert_many(menu_items)
    
    # Créer les paramètres par défaut
    settings = {
        "id": "restaurant_settings",
        "restaurant_open": True,
        "opening_hours": {
            "monday": {"open": "11:30", "close": "01:00"},
            "tuesday": {"open": "11:30", "close": "01:00"},
            "wednesday": {"open": "11:30", "close": "01:00"},
            "thursday": {"open": "11:30", "close": "01:00"},
            "friday": {"open": "11:30", "close": "01:00"},
            "saturday": {"open": "11:30", "close": "01:00"},
            "sunday": {"open": "11:30", "close": "01:00"}
        },
        "delivery_start_hour": 18,
        "delivery_end_hour": 0,
        "delivery_zones": ["75001", "75002", "75003", "75004", "75005"],
        "delivery_fee": 3.0,
        "delivery_radius_km": 5.0
    }
    
    await db.settings.delete_many({})
    await db.settings.insert_one(settings)
    
    print("✅ Base de données peuplée avec succès!")
    print(f"   - {len(categories)} catégories")
    print(f"   - {len(menu_items)} articles")
    print("   - Paramètres restaurant configurés")

if __name__ == "__main__":
    asyncio.run(populate_menu())
    print("\n🎉 Menu complet créé!")
