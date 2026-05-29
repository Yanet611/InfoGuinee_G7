import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "infoguinee_db")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def verify():
    print(f"Base de données : {DB_NAME}")
    print(f"Articles : {db.articles.count_documents({})}")
    print(f"Interactions : {db.interactions.count_documents({})}")
    print(f"Sources : {db.sources.count_documents({})}")
    print(f"Utilisateurs : {db.utilisateurs.count_documents({})}")
    
    # Check flexible schema
    types = db.articles.distinct("type")
    print(f"Types d'articles trouvés : {types}")
    
    for t in types:
        doc = db.articles.find_one({"type": t})
        print(f"\nExemple d'article {t} :")
        for key in ["aid", "type", "nb_mots", "video_url", "audio_url"]:
            if key in doc:
                print(f"  {key}: {doc[key]}")

if __name__ == "__main__":
    verify()
