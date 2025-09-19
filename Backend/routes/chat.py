from fastapi import APIRouter
from database.connection import db, to_objectid
from datetime import datetime

chat_router = APIRouter()

@chat_router.post("/send")
def send_message(chatId: str, sender: str, receiver: str, content: str):
    message = {
        "chatId": to_objectid(chatId),
        "sender": to_objectid(sender),
        "receiver": to_objectid(receiver),
        "content": content,
        "createdAt": datetime.utcnow(),
        "read": False
    }
    db.messages.insert_one(message)
    db.chats.update_one({"_id": to_objectid(chatId)},
                        {"$set": {"lastMessage": content, "lastMessageAt": datetime.utcnow()}})
    return {"message": "Message sent"}

@chat_router.get("/{chatId}")
def get_messages(chatId: str):
    msgs = list(db.messages.find({"chatId": to_objectid(chatId)}).sort("createdAt", 1))
    for m in msgs:
        m["_id"] = str(m["_id"])
    return msgs
