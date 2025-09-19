from fastapi import APIRouter, HTTPException, Depends
from models.user import RegisterModel, Token
from database.connection import users_collection
from utils.hash import hash_password, verify_password
from utils.jwt_handler import create_access_token
from fastapi.security import OAuth2PasswordRequestForm
from datetime import datetime
from zoneinfo import ZoneInfo
from bson import ObjectId

auth_router = APIRouter()

@auth_router.post("/register")
def register(user: RegisterModel):
    # Check if email already exists
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already exists")
    
    new_user = {
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "friends": [],             # initially no friends
        "friend_requests": [],     # incoming requests
        "sent_requests": [],       # outgoing requests
        "createdAt": datetime.now(ZoneInfo("Asia/Kolkata")),
        "updatedAt": datetime.now(ZoneInfo("Asia/Kolkata"))
    }

    result = users_collection.insert_one(new_user)

    return {
        "msg": "User registered successfully",
        "user": {
            "id": str(result.inserted_id),
            "name": user.name,
            "email": user.email
        }
    }

@auth_router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = users_collection.find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token({"sub": str(user["_id"])})  # use _id instead of email

    return {"access_token": token, "token_type": "bearer"}
