import os
import uuid
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from utils.jwt_handler import decode_token
from database.connection import users_collection, files_collection
from fastapi.security import OAuth2PasswordBearer
from bson import ObjectId

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
file_router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ✅ Current User
def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token missing subject")
        # sub now stores user _id string
        from bson import ObjectId
        try:
            user = users_collection.find_one({"_id": ObjectId(user_id)})
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid user id in token")
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# ✅ Upload file route
@file_router.post("/upload")
async def upload_file(
    visibility: str = Query("private", enum=["private", "public"]),  # 🔥 frontend tab ke hisaab se
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    # Duplicate check: same user + same visibility cannot upload same filename
    existing = files_collection.find_one({
        "filename": file.filename,
        "owner_email": current_user["email"],
        "visibility": visibility
    })
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"You already uploaded a {visibility} file with this name"
        )

    # Unique filename generate
    file_ext = os.path.splitext(file.filename)[1].lower()  # e.g. ".pdf"
    unique_filename = f"{str(current_user['_id'])}_{uuid.uuid4().hex}{file_ext}"
    file_location = os.path.join(UPLOAD_DIR, unique_filename)

    # Save file
    with open(file_location, "wb") as f:
        content = await file.read()
        f.write(content)

    # MongoDB document
    file_doc = {
        "filename": file.filename,                # original name
        "stored_name": unique_filename,           # actual stored name
        "filepath": f"{UPLOAD_DIR}/{unique_filename}",
        "owner_email": current_user["email"],
        "userId": current_user["_id"],            # user reference
        "visibility": visibility,                 # "public" / "private"
        "fileType": file_ext.replace(".", ""),    # pdf, jpg, png, txt...
        "createdAt": datetime.utcnow()
    }

    result = files_collection.insert_one(file_doc)

    return {
        "message": "File uploaded successfully",
        "file": {
            "id": str(result.inserted_id),
            "filename": file_doc["filename"],
            "stored_name": file_doc["stored_name"],
            "filepath": file_doc["filepath"],
            "owner_email": file_doc["owner_email"],
            "visibility": file_doc["visibility"],
            "fileType": file_doc["fileType"],
            "createdAt": file_doc["createdAt"]
        },
    }

# ✅ Get recent uploaded files
@file_router.get("/recent")
async def get_recent_files(limit: int = 10):
    files = files_collection.find().sort("createdAt", -1).limit(limit)
    
    file_list = []
    for f in files:
        file_list.append({
            "id": str(f["_id"]),
            "filename": f.get("filename"),
            "owner_name": f.get("owner_name", "Unknown"),
            "createdAt": f.get("createdAt")
        })

    return {"files": file_list}

# ✅ Get all my private files
@file_router.get("/myfiles")
async def get_my_files(current_user: dict = Depends(get_current_user)):
    files = files_collection.find({
        "owner_email": current_user["email"],
        "visibility": "private"   # 🔥 sirf private files
    })
    file_list = []
    for f in files:
        file_list.append({
            "id": str(f["_id"]),
            "filename": f["filename"],
            "stored_name": f.get("stored_name"),
            "filepath": f["filepath"],
            "owner_email": f["owner_email"],
            "visibility": f.get("visibility", "private"),
            "fileType": f.get("fileType", "unknown"),
            "createdAt": f.get("createdAt")
        })
    return {"files": file_list}


# ✅ Get all my public files (uploaded by me)
@file_router.get("/mypublic")
async def get_my_public_files(current_user: dict = Depends(get_current_user)):
    files = files_collection.find({
        "owner_email": current_user["email"],
        "visibility": "public"
    })
    file_list = []
    for f in files:
        file_list.append({
            "id": str(f["_id"]),
            "filename": f["filename"],
            "stored_name": f.get("stored_name"),
            "filepath": f["filepath"],
            "owner_email": f["owner_email"],
            "visibility": f.get("visibility", "public"),
            "fileType": f.get("fileType", "unknown"),
            "createdAt": f.get("createdAt")
        })
    return {"files": file_list}


# ✅ Get all public files (visible to everyone)
@file_router.get("/public")
async def get_public_files():
    files = files_collection.find({"visibility": "public"})
    file_list = []
    for f in files:
        owner = users_collection.find_one({"email": f["owner_email"]})
        file_list.append({
            "id": str(f["_id"]),
            "filename": f["filename"],
            "stored_name": f.get("stored_name"),
            "filepath": f["filepath"],
            "owner_email": f["owner_email"],
            "owner_name": owner["name"] if owner else "Unknown",  
            "visibility": f.get("visibility", "public"),
            "fileType": f.get("fileType", "unknown"),
            "createdAt": f.get("createdAt")
        })
    return {"files": file_list}


# ✅ Delete file
@file_router.delete("/delete/{file_id}")
async def delete_file(file_id: str, current_user: dict = Depends(get_current_user)):
    file_doc = files_collection.find_one({
        "_id": ObjectId(file_id),
        "owner_email": current_user["email"]
    })

    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found or not owned by user")

    # Delete from disk
    file_path = file_doc["filepath"]
    if os.path.exists(file_path):
        os.remove(file_path)

    # Delete from DB
    files_collection.delete_one({"_id": ObjectId(file_id)})

    return {"message": "File deleted successfully"}
