from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()
client = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017/"))
db = client[os.getenv("DB_NAME", "infoguinee_db")]

user = db.utilisateurs.find_one()
if user:
    print(f"User: {user['nom']}")
    print(f"Email: {user['email']}")
    print(f"Password in DB: {user['mot_de_passe'][:20]}...")
    if user['mot_de_passe'].startswith('pbkdf2_sha256'):
        print("Status: Hashed (Correct)")
    else:
        print("Status: Plain Text (Incorrect)")
else:
    print("No users found.")
