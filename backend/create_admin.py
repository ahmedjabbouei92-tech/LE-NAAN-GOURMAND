import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from passlib.context import CryptContext
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_admin():
    # Check if admin exists
    existing = await db.users.find_one({"email": "admin@naangourmand.com"}, {"_id": 0})
    if existing:
        print("✅ Admin existe déjà!")
        return
    
    # Create admin
    admin = {
        "id": str(uuid.uuid4()),
        "email": "admin@naangourmand.com",
        "password": pwd_context.hash("admin123"),
        "name": "Admin",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(admin)
    print("✅ Admin créé avec succès!")
    print("   Email: admin@naangourmand.com")
    print("   Password: admin123")

if __name__ == "__main__":
    asyncio.run(create_admin())
