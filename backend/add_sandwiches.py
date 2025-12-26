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

async def add_sandwiches():
    print("🔍 Ajout des sandwiches manquants basés sur l'image du menu...")
    
    # Trouver la catégorie Naans (les sandwiches sont dans cette catégorie)
    naans_cat = await db.categories.find_one({"name": "Naans"}, {"_id": 0})
    if not naans_cat:
        print("❌ Catégorie Naans non trouvée")
        return
    
    category_id = naans_cat["id"]
    
    # Sandwiches à ajouter selon l'image
    # Tous les sandwiches ont: Seul: 8€, + Frites: 9€, Menu: 10€
    # Sauf Caprice et Le Gourmand: Seul: 9€, + Frites: 10€, Menu: 11€
    
    sandwiches = [
        # Cordon Bleu
        {"name": "Cordon Bleu", "description": "1x Cordon Bleu", "price": 8.00},
        {"name": "Cordon Bleu + Frites", "description": "1x Cordon Bleu avec frites", "price": 9.00},
        {"name": "Cordon Bleu Menu", "description": "1x Cordon Bleu + Frites + Boisson", "price": 10.00},
        
        # Tenders
        {"name": "Tenders", "description": "2x Tenders", "price": 8.00},
        {"name": "Tenders + Frites", "description": "2x Tenders avec frites", "price": 9.00},
        {"name": "Tenders Menu", "description": "2x Tenders + Frites + Boisson", "price": 10.00},
        
        # Le Steak
        {"name": "Le Steak", "description": "3x Steaks 45g", "price": 8.00},
        {"name": "Le Steak + Frites", "description": "3x Steaks 45g avec frites", "price": 9.00},
        {"name": "Le Steak Menu", "description": "3x Steaks 45g + Frites + Boisson", "price": 10.00},
        
        # L'Escalope
        {"name": "L'Escalope", "description": "Escalope Marinée", "price": 8.00},
        {"name": "L'Escalope + Frites", "description": "Escalope Marinée avec frites", "price": 9.00},
        {"name": "L'Escalope Menu", "description": "Escalope Marinée + Frites + Boisson", "price": 10.00},
        
        # Kebab
        {"name": "Kebab", "description": "Kebab Dinde et Veau", "price": 8.00},
        {"name": "Kebab + Frites", "description": "Kebab Dinde et Veau avec frites", "price": 9.00},
        {"name": "Kebab Menu", "description": "Kebab Dinde et Veau + Frites + Boisson", "price": 10.00},
        
        # Merguez
        {"name": "Merguez", "description": "Merguez Épicé", "price": 8.00},
        {"name": "Merguez + Frites", "description": "Merguez Épicé avec frites", "price": 9.00},
        {"name": "Merguez Menu", "description": "Merguez Épicé + Frites + Boisson", "price": 10.00},
        
        # Végétarien
        {"name": "Végétarien", "description": "Falafel, Crudités", "price": 8.00},
        {"name": "Végétarien + Frites", "description": "Falafel, Crudités avec frites", "price": 9.00},
        {"name": "Végétarien Menu", "description": "Falafel, Crudités + Frites + Boisson", "price": 10.00},
        
        # Caprice (prix différents)
        {"name": "Caprice", "description": "2x Viandes au choix", "price": 9.00},
        {"name": "Caprice + Frites", "description": "2x Viandes au choix avec frites", "price": 10.00},
        {"name": "Caprice Menu", "description": "2x Viandes au choix + Frites + Boisson", "price": 11.00},
        
        # Le Gourmand (prix différents)
        {"name": "Le Gourmand", "description": "Tandoori, Tikka", "price": 9.00},
        {"name": "Le Gourmand + Frites", "description": "Tandoori, Tikka avec frites", "price": 10.00},
        {"name": "Le Gourmand Menu", "description": "Tandoori, Tikka + Frites + Boisson", "price": 11.00},
    ]
    
    added = 0
    updated = 0
    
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
    asyncio.run(add_sandwiches())
