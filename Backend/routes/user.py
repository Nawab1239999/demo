from fastapi import APIRouter, Request, Depends, HTTPException, status
from utils.jwt_handler import decode_token
from database.connection import users_collection, to_objectid
from fastapi.security import OAuth2PasswordBearer
from bson import ObjectId

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
user_router = APIRouter()

# Helper to convert ObjectId -> str
def serialize_doc(doc):
    doc["_id"] = str(doc["_id"])
    return doc


@user_router.get("/me")
def get_current_user(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="Authorization missing")
    
    parts = auth_header.split(" ")
    if len(parts) != 2:
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    token = parts[1]
    
    try:
        payload = decode_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token missing subject")
    
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user id in token")
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user["_id"] = str(user["_id"])
    user.pop("password", None)  # don’t return password
    return user


@user_router.get("/friends")
def get_friends(request: Request):
    # Get Authorization header
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="Authorization header missing")

    # Extract token
    parts = auth_header.split(" ")
    if len(parts) != 2:
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = parts[1]

    # Decode token
    try:
        payload = decode_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token missing subject")

    # Find current user by _id
    current_user = users_collection.find_one({"_id": to_objectid(user_id)})
    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Fetch friends
    friend_ids = current_user.get("friends", [])
    friends_cursor = users_collection.find({"_id": {"$in": [to_objectid(fid) for fid in friend_ids]}})

    friends = []
    for f in friends_cursor:
        friends.append({
            "_id": str(f["_id"]),
            "name": f.get("name"),
            "email": f.get("email")
        })

    # Return as object for frontend consistency
    return {"friends": friends}


@user_router.get("/users")
def get_users(request: Request):
    # Get Authorization header
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="Authorization missing")

    # Extract token
    parts = auth_header.split(" ")
    if len(parts) != 2:
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = parts[1]

    # Decode token
    try:
        payload = decode_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token missing subject")

    # Find current user by _id
    current_user = users_collection.find_one({"_id": to_objectid(user_id)})
    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Fetch all other users (exclude current user)
    users = []
    for user in users_collection.find({"_id": {"$ne": current_user["_id"]}}):
        users.append({
            "_id": str(user["_id"]),
            "name": user.get("name"),
            "email": user.get("email")
        })

    # Return as list
    return users
