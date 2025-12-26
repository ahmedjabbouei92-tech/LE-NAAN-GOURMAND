import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def add_sandwich_items():
    print("🥪 Ajout des Sandwich dans la catégorie Naans...")
    
    # Trouver la catégorie Naans
    naans_cat = await db.categories.find_one({"name": "Naans"}, {"_id": 0})
    if not naans_cat:
        print("❌ Catégorie Naans non trouvée")
        return
    
    category_id = naans_cat["id"]
    
    # Sandwiches à ajouter (même prix que Tandoori: 8€, 9€, 10€)
    sandwiches = [
        # Sandwich Steaks
        {"name": "Sandwich Steaks", "description": "3x Steaks 45g", "price": 8.00},
        {"name": "Sandwich Steaks + Frites", "description": "3x Steaks 45g avec frites", "price": 9.00},
        {"name": "Sandwich Steaks Menu", "description": "3x Steaks 45g + Frites + Boisson", "price": 10.00},
        
        # Sandwich Tenders
        {"name": "Sandwich Tenders", "description": "2x Tenders", "price": 8.00},
        {"name": "Sandwich Tenders + Frites", "description": "2x Tenders avec frites", "price": 9.00},
        {"name": "Sandwich Tenders Menu", "description": "2x Tenders + Frites + Boisson", "price": 10.00},
        
        # Sandwich Escalope
        {"name": "Sandwich Escalope", "description": "Escalope Marinée", "price": 8.00},
        {"name": "Sandwich Escalope + Frites", "description": "Escalope Marinée avec frites", "price": 9.00},
        {"name": "Sandwich Escalope Menu", "description": "Escalope Marinée + Frites + Boisson", "price": 10.00},
        
        # Sandwich Cordon Bleu
        {"name": "Sandwich Cordon Bleu", "description": "1x Cordon Bleu", "price": 8.00},
        {"name": "Sandwich Cordon Bleu + Frites", "description": "1x Cordon Bleu avec frites", "price": 9.00},
        {"name": "Sandwich Cordon Bleu Menu", "description": "1x Cordon Bleu + Frites + Boisson", "price": 10.00},
    ]
    
    added = 0
    
    for item_data in sandwiches:
        # Vérifier si l'article existe déjà
        existing = await db.menu_items.find_one({"name": item_data["name"]}, {"_id": 0})
        if not existing:
            item = {
                "id": str(uuid.uuid4()),
                "category_id": category_id,
                "name": item_data["name"],
                "description": item_data["description"],
                "price": item_data["price"],
                "image_url": None,
                "available": True
            }
            await db.menu_items.insert_one(item)
            print(f"   ✅ Ajouté: {item['name']} - {item['price']}€")
            added += 1
        else:
            print(f"   ℹ️  Existe déjà: {item_data['name']}")
    
    print(f"\n✅ {added} articles ajoutés avec succès!")
    
    # Afficher le total
    total_items = await db.menu_items.count_documents({})
    print(f"📊 Total articles dans le menu: {total_items}")

if __name__ == "__main__":
    asyncio.run(add_sandwich_items())
