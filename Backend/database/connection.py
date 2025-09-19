# from pymongo import MongoClient
# from bson import ObjectId

# client = MongoClient("mongodb://localhost:27017/")
# db = client["chat_app"]



# from fastapi import FastAPI
from pymongo import MongoClient
from config.settings import MONGO_URL, DB_NAME
from bson import ObjectId


# connect to mongodb
client = MongoClient(MONGO_URL)  # or your Atlas URI
db = client[DB_NAME]

def to_objectid(id: str):
    # If caller already passed an ObjectId, return it unchanged
    try:
        if isinstance(id, ObjectId):
            return id
        # If it's a string, convert; if conversion fails, raise ValueError for caller to handle
        return ObjectId(str(id))
    except Exception:
        # Let callers decide how to handle invalid ids; raising ValueError avoids hidden 500s
        raise ValueError(f"Invalid ObjectId: {id}")


users_collection = db["users"]
files_collection = db["files"]  
# friend_requests_collection = db["friend_requests"]
messages_collection = db["messages"]
chats_collection = db["chats"]


