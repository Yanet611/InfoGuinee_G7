import os
from pymongo import MongoClient
from django.conf import settings

class MongoDB:
    """
    Singleton class to manage MongoDB connection.
    Ultra Premium implementation with connection pooling and lazy initialization.
    """
    _client = None
    _db = None

    @classmethod
    def get_db(cls):
        if cls._db is None:
            mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
            db_name = os.getenv("DB_NAME", "infoguinee_db")
            
            # Connection pooling is handled by MongoClient automatically
            cls._client = MongoClient(mongo_uri)
            cls._db = cls._client[db_name]
            print(f"--- MongoDB connected to: {db_name} ---")
        return cls._db

    @classmethod
    def close(cls):
        if cls._client:
            cls._client.close()
            cls._client = None
            cls._db = None
