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

async def add_missing_items():
    print("🔍 Ajout des articles manquants...")
    
    # Trouver la catégorie Tacos
    tacos_cat = await db.categories.find_one({"name": "Tacos"}, {"_id": 0})
    if not tacos_cat:
        print("❌ Catégorie Tacos non trouvée")
        return
    
    category_id = tacos_cat["id"]
    
    # Articles à ajouter
    new_items = [
        # Tenders
        {"name": "Tacos Tenders + Frites", "description": "2x Tenders avec frites", "price": 9.00},
        {"name": "Tacos Tenders Menu", "description": "2x Tenders + Frites + Boisson", "price": 10.00},
        
        # Cordon Bleu
        {"name": "Tacos Cordon Bleu + Frites", "description": "1x Cordon Bleu avec frites", "price": 9.00},
        {"name": "Tacos Cordon Bleu Menu", "description": "1x Cordon Bleu + Frites + Boisson", "price": 10.00},
        
        # Végétarien
        {"name": "Tacos Végétarien + Frites", "description": "Falafel, Crudités avec frites", "price": 9.00},
        {"name": "Tacos Végétarien Menu", "description": "Falafel, Crudités + Frites + Boisson", "price": 10.00},
        
        # Le Steak
        {"name": "Tacos Le Steak + Frites", "description": "3x Steaks 45g avec frites", "price": 9.00},
        {"name": "Tacos Le Steak Menu", "description": "3x Steaks 45g + Frites + Boisson", "price": 10.00},
        
        # L'Escalope
        {"name": "Tacos L'Escalope + Frites", "description": "Escalope Mariné avec frites", "price": 9.00},
        {"name": "Tacos L'Escalope Menu", "description": "Escalope Mariné + Frites + Boisson", "price": 10.00},
        
        # Kebab
        {"name": "Tacos Kebab + Frites", "description": "Kebab Dinde et Veau avec frites", "price": 9.00},
        {"name": "Tacos Kebab Menu", "description": "Kebab Dinde et Veau + Frites + Boisson", "price": 10.00},
        
        # Merguez
        {"name": "Tacos Merguez + Frites", "description": "Merguez Épicé avec frites", "price": 9.00},
        {"name": "Tacos Merguez Menu", "description": "Merguez Épicé + Frites + Boisson", "price": 10.00},
        
        # Le Gourmand
        {"name": "Tacos Le Gourmand + Frites", "description": "Tandoori, Tikka avec frites", "price": 10.00},
        {"name": "Tacos Le Gourmand Menu", "description": "Tandoori, Tikka + Frites + Boisson", "price": 11.00},
    ]
    
    # Vérifier quels articles existent déjà
    added = 0
    for item_data in new_items:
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
            print(f"   ✅ {item['name']}")
            added += 1
        else:
            print(f"   ℹ️  {item_data['name']} (existe déjà)")
    
    print(f"\n✅ {added} articles ajoutés avec succès!")

if __name__ == "__main__":
    asyncio.run(add_missing_items())
