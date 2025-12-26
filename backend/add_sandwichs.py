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

async def add_sandwichs():
    print("🥪 Ajout des sandwichs Tenders et Escalope...")
    
    # Trouver la catégorie Sandwichs Spécial
    sandwichs_cat = await db.categories.find_one({"name": "Sandwichs Spécial"}, {"_id": 0})
    if not sandwichs_cat:
        print("❌ Catégorie Sandwichs Spécial non trouvée")
        return
    
    category_id = sandwichs_cat["id"]
    
    # Articles à ajouter
    new_items = [
        # Tenders
        {"name": "Tenders", "description": "2x Tenders", "price": 8.00},
        {"name": "Tenders + Frites", "description": "2x Tenders avec frites", "price": 9.00},
        {"name": "Tenders Menu", "description": "2x Tenders + Frites + Boisson", "price": 10.00},
        
        # Escalope
        {"name": "Escalope", "description": "Escalope Marinée", "price": 8.00},
        {"name": "Escalope + Frites", "description": "Escalope Marinée avec frites", "price": 9.00},
        {"name": "Escalope Menu", "description": "Escalope Marinée + Frites + Boisson", "price": 10.00},
    ]
    
    # Ajouter les articles
    added = 0
    for item_data in new_items:
        existing = await db.menu_items.find_one({"name": item_data["name"], "category_id": category_id}, {"_id": 0})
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
            print(f"   ✅ {item['name']}")
            added += 1
        else:
            print(f"   ℹ️  {item_data['name']} (existe déjà)")
    
    print(f"\n✅ {added} sandwichs ajoutés avec succès!")

if __name__ == "__main__":
    asyncio.run(add_sandwichs())
