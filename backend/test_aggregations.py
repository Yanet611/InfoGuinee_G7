import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

db = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017/"))[os.getenv("DB_NAME", "infoguinee_db")]

def test():
    print("--- 1. Trends ($unwind) ---")
    trends = list(db.articles.aggregate([
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]))
    for t in trends: print(f"  {t['_id']}: {t['count']}")

    print("\n--- 2. Engagement ---")
    engagement = list(db.articles.aggregate([
        {"$sort": {"nb_commentaires": -1, "nb_vues": -1}},
        {"$limit": 3},
        {"$project": {"titre": 1, "nb_commentaires": 1}}
    ]))
    for e in engagement: print(f"  {e['titre'][:30]}... : {e['nb_commentaires']} comments")

    print("\n--- 3. Source Activity ---")
    sources = list(db.articles.aggregate([
        {"$group": {"_id": "$source", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]))
    for s in sources: print(f"  {s['_id']}: {s['count']}")

    print("\n--- 4. Temporal ---")
    temporal = list(db.articles.aggregate([
        {"$project": {"month": {"$substr": ["$date_publication", 0, 7]}}},
        {"$group": {"_id": "$month", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]))
    for temp in temporal: print(f"  {temp['_id']}: {temp['count']}")

if __name__ == "__main__":
    test()
