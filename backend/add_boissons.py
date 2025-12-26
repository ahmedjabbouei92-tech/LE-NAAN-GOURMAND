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

async def add_boissons():
    print("🥤 Ajout de la catégorie Boissons...")
    
    # Créer la catégorie Boissons
    boissons_category = {
        "id": str(uuid.uuid4()),
        "name": "Boissons",
        "description": "Nos boissons fraîches",
        "order": 10
    }
    
    # Vérifier si la catégorie existe déjà
    existing_cat = await db.categories.find_one({"name": "Boissons"}, {"_id": 0})
    if existing_cat:
        print("ℹ️  Catégorie Boissons existe déjà, utilisation de l'existante")
        boissons_category = existing_cat
    else:
        await db.categories.insert_one(boissons_category)
        print("✅ Catégorie Boissons créée")
    
    category_id = boissons_category["id"]
    
    # Liste des boissons avec leurs prix
    boissons = [
        {"name": "Coca Cola", "price": 2.00},
        {"name": "Coca Cherry", "price": 2.00},
        {"name": "Coca Zéro", "price": 2.00},
        {"name": "Lipton Ice Tea", "price": 2.00},
        {"name": "Oasis Tropical", "price": 2.00},
        {"name": "Oasis Fraise", "price": 2.00},
        {"name": "Fanta Orange", "price": 2.00},
        {"name": "Fanta Citron", "price": 2.00},
        {"name": "Hawaï", "price": 2.00},
        {"name": "Orangina", "price": 2.00},
        {"name": "Sprite", "price": 2.00},
        {"name": "Eau", "price": 1.50},
    ]
    
    print(f"🥤 Ajout de {len(boissons)} boissons...")
    
    # Supprimer les anciennes boissons de cette catégorie
    await db.menu_items.delete_many({"category_id": category_id})
    
    # Ajouter les nouvelles boissons
    boissons_items = []
    for boisson in boissons:
        boissons_items.append({
            "id": str(uuid.uuid4()),
            "category_id": category_id,
            "name": boisson["name"],
            "description": None,
            "price": boisson["price"],
            "image_url": None,
            "available": True
        })
    
    await db.menu_items.insert_many(boissons_items)
    
    print("✅ Boissons ajoutées avec succès!")
    print(f"   - {len(boissons)} boissons")
    print("\n📋 Liste des boissons:")
    for item in boissons_items:
        print(f"   • {item['name']}: {item['price']}€")

if __name__ == "__main__":
    asyncio.run(add_boissons())
    print("\n🎉 Boissons ajoutées au menu!")
