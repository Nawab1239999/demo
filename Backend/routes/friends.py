from fastapi import APIRouter, Request, HTTPException, Body
from database.connection import users_collection, to_objectid
from utils.jwt_handler import decode_token

friends_router = APIRouter()

# ------------------ Helper: get current user from token ------------------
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

    user = users_collection.find_one({"_id": to_objectid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user

# ------------------ Send Friend Request ------------------
@friends_router.post("/request")
def send_request(request: Request, data: dict = Body(...)):
    current_user = get_current_user(request)
    to_user_id = data.get("toUser")
    if not to_user_id:
        raise HTTPException(status_code=400, detail="toUser is required")

    if str(current_user["_id"]) == to_user_id:
        raise HTTPException(status_code=400, detail="Cannot send request to yourself")

    to_user = users_collection.find_one({"_id": to_objectid(to_user_id)})
    if not to_user:
        raise HTTPException(status_code=404, detail="Target user not found")

    # Prevent duplicate requests (support legacy keys)
    sent_requests = current_user.get("sent_requests", current_user.get("send_requests", []))
    incoming_for_target = to_user.get("friend_requests", to_user.get("friends_requests", []))
    if to_user_id in sent_requests:
        raise HTTPException(status_code=400, detail="Friend request already sent")
    if str(current_user["_id"]) in incoming_for_target:
        raise HTTPException(status_code=400, detail="Friend request already pending")

    # Update both users
    users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$addToSet": {"sent_requests": to_user_id}, "$pull": {"send_requests": to_user_id}}
    )
    users_collection.update_one(
        {"_id": to_objectid(to_user_id)},
        {"$addToSet": {"friend_requests": str(current_user["_id"])}, "$pull": {"friends_requests": str(current_user["_id"])}}
    )

    return {"message": "Friend request sent"}

# ------------------ Get Pending Friend Requests ------------------
@friends_router.get("/requests")
def get_requests(request: Request):
    current_user = get_current_user(request)
    pending_ids = current_user.get("friend_requests", current_user.get("friends_requests", []))

    requests = []
    for uid in pending_ids:
        user = users_collection.find_one({"_id": to_objectid(uid)})
        if user:
            requests.append({
                "fromUserId": str(user["_id"]),
                "fromUserName": user.get("name"),
                "fromUserEmail": user.get("email")
            })
    return {"requests": requests}

# ------------------ Respond to Friend Request ------------------
@friends_router.post("/respond")
def respond_request(
    request: Request,
    fromUserId: str = Body(...),
    accept: bool = Body(...)
):
    current_user = get_current_user(request)

    if fromUserId not in current_user.get("friend_requests", current_user.get("friends_requests", [])):
        raise HTTPException(status_code=404, detail="Friend request not found")

    if accept:
        # Add to each other's friends list
        users_collection.update_one(
            {"_id": current_user["_id"]},
            # store friend ids as strings to keep storage consistent and avoid ObjectId/string mixing
            {"$addToSet": {"friends": fromUserId}, "$pull": {"friend_requests": fromUserId, "friends_requests": fromUserId}}
        )
        users_collection.update_one(
            {"_id": to_objectid(fromUserId)},
            {"$addToSet": {"friends": str(current_user["_id"])}, "$pull": {"sent_requests": str(current_user["_id"]), "send_requests": str(current_user["_id"])}}
        )
        return {"message": "Friend request accepted"}
    else:
        # Reject request
        users_collection.update_one(
            {"_id": current_user["_id"]},
            {"$pull": {"friend_requests": fromUserId, "friends_requests": fromUserId}}
        )
        users_collection.update_one(
            {"_id": to_objectid(fromUserId)},
            {"$pull": {"sent_requests": str(current_user["_id"]), "send_requests": str(current_user["_id"])}}
        )
        return {"message": "Friend request rejected"}

# ------------------ Get Friends List ------------------
@friends_router.get("/friends")
@friends_router.get("")
def get_friends(request: Request):
    current_user = get_current_user(request)
    friend_ids = current_user.get("friends", [])

    # Ensure all friend_ids are ObjectId
    object_ids = []
    for fid in friend_ids:
        try:
            # to_objectid now handles both ObjectId and str and will raise ValueError for invalid ids
            object_ids.append(to_objectid(fid))
        except Exception:
            # skip malformed ids rather than causing a 500
            continue

    friends_cursor = users_collection.find({"_id": {"$in": object_ids}})

    friends = []
    for f in friends_cursor:
        friends.append({
            "_id": str(f["_id"]),   # convert ObjectId to string
            "name": f.get("name"),
            "email": f.get("email")
        })

    return {"friends": friends}
