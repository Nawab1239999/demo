import React, { useEffect, useState } from "react";
import { MoreVertical, Smile, Send, SearchIcon, UserPlus } from "lucide-react";
import { GrAttachment } from "react-icons/gr";
import axios from "axios";
// TODO: could refactor to use central API instance; currently using absolute URLs.

export default function ChatPage() {
  const [friends, setFriends] = useState([]);
  const [searchFriends, setSearchFriends] = useState("");
  const [filteredFriends, setFilteredFriends] = useState([]);

  const [users, setUsers] = useState([]);
  const [searchUsers, setSearchUsers] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  const [pendingRequests, setPendingRequests] = useState([]);
  const [loadingRequest, setLoadingRequest] = useState({}); // Track loading per user

  const token = sessionStorage.getItem("token");

  // Generate initials
  const getInitials = (name) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // ---------------- Fetch Friends ----------------
  useEffect(() => {
    const fetchFriends = async () => {
      try {
  const res = await axios.get("http://127.0.0.1:8000/friends", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFriends(res.data.friends);
        setFilteredFriends(res.data.friends);
      } catch (err) {
        console.error("Error fetching friends:", err);
      }
    };
    fetchFriends();
  }, [token]);

  // // Filter friends
  useEffect(() => {
    if (!searchFriends.trim()) {
      setFilteredFriends(friends);
    } else {
      setFilteredFriends(
        friends.filter((friend) =>
          friend.name.toLowerCase().includes(searchFriends.toLowerCase())
        )
      );
    }
  }, [searchFriends, friends]);

  // ---------------- Fetch All Users ----------------
  useEffect(() => {
    const fetchUsers = async () => {
      try {
  const res = await axios.get("http://127.0.0.1:8000/user/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
        setFilteredUsers(res.data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, [token]);

  // Filter users
  useEffect(() => {
    if (!searchUsers.trim()) {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(
        users.filter((user) =>
          user.name.toLowerCase().includes(searchUsers.toLowerCase())
        )
      );
    }
  }, [searchUsers, users]);

  // ---------------- Fetch Pending Requests ----------------
  useEffect(() => {
    const fetchRequests = async () => {
      try {
  const res = await axios.get("http://127.0.0.1:8000/friends/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPendingRequests(res.data.requests);
      } catch (err) {
        console.error("Error fetching requests:", err);
      }
    };
    fetchRequests();
  }, [token]);

  // ---------------- Send Friend Request ----------------
  const sendFriendRequest = async (toUserId) => {
    try {
      setLoadingRequest((prev) => ({ ...prev, [toUserId]: true }));
      const res = await axios.post(
  "http://127.0.0.1:8000/friends/request",
        { toUser: toUserId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
    } catch (err) {
      console.error("Error sending friend request:", err);
      alert("Failed to send friend request");
    } finally {
      setLoadingRequest((prev) => ({ ...prev, [toUserId]: false }));
    }
  };

  // ---------------- Respond to Friend Request ----------------
  const respondRequest = async (fromUserId, accept) => {
    try {
      const res = await axios.post(
  "http://127.0.0.1:8000/friends/respond",
        { fromUserId, accept },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);

      // Update local state
      setPendingRequests((prev) =>
        prev.filter((req) => req.fromUserId !== fromUserId)
      );

      if (accept) {
        // refresh friends list
  const fr = await axios.get("http://127.0.0.1:8000/friends", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFriends(fr.data.friends);
      }
    } catch (err) {
      console.error("Error responding to friend request:", err);
      alert("Failed to respond");
    }
  };

  return (
    <div
      className="flex flex-col flex-wrap overflow-y-auto max-h-[550px] justify-center transition-all duration-300 p-3"
      style={{ height: "calc(100vh - 4rem)" }}
    >
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-4 h-[100%]">
        {/* Left Sidebar - Friends */}
        <aside className="flex flex-col h-[100%] max-h-[93%] p-2 min-w-[300px]">
          <div className="flex gap-3 items-center font-semibold text-gray-700 mb-3">
            Inbox{" "}
            <span className="flex items-center w-fit text-[10px] text-white bg-blue-400 px-2 py-1 rounded-full">
              {friends.length || 0} Total
            </span>
          </div>

          {/* Friends Search */}
          <div className="pb-6">
            <div className="relative px-1">
              <SearchIcon className="w-5 h-5 absolute top-[9px] left-[13px] text-gray-400" />
              <input
                type="text"
                placeholder="Search friends..."
                className="w-[99%] pl-9 pr-3 py-2 text-sm rounded-full bg-white shadow"
                value={searchFriends}
                onChange={(e) => setSearchFriends(e.target.value)}
              />
            </div>
          </div>

          {/* Friends List */}
          <div className="w-[99%] m-auto px-3 py-3 flex-1 overflow-y-auto bg-white h-[93%] rounded-2xl shadow">
            {filteredFriends.length > 0 ? (
              filteredFriends.map((friend, i) => (
                <div
                  key={friend._id}
                  className="px-4 py-3 flex items-center gap-3 mt-2 mb-2 cursor-pointer hover:bg-blue-50 rounded-full"
                >
                  <div className="w-10 h-10 rounded-full bg-[#1b84fa] flex items-center justify-center text-white font-bold">
                    {getInitials(friend.name)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{friend.name}</div>
                    <div className="text-xs truncate">{friend.email}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No Friends Found</p>
            )}
          </div>

          {/* Pending Friend Requests */}
          <div className="mt-4">
            <h3 className="font-semibold text-gray-700">Requests</h3>
            <div className="flex flex-col gap-2 mt-2">
              {pendingRequests.length > 0 ? (
                pendingRequests.map((req) => (
                  <div
                    key={req.fromUserId}
                    className="flex items-center justify-between bg-gray-100 px-3 py-2 rounded-lg"
                  >
                    <div>
                      <div className="font-medium">{req.fromUserName}</div>
                      <div className="text-xs text-gray-500">{req.fromUserEmail}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="px-3 py-1 bg-green-500 text-white rounded-md text-xs"
                        onClick={() => respondRequest(req.fromUserId, true)}
                      >
                        Accept
                      </button>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-xs"
                        onClick={() => respondRequest(req.fromUserId, false)}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No Requests</p>
              )}
            </div>
          </div>
        </aside>

        {/* Main Chat Window (Static for now) */}
        <main className="min-w-[300px] flex flex-col max-h-[93%] h-[100%] gap-3 shadow p-2 rounded-2xl box-border">
          <div className="h-18 mb-6 flex items-center justify-between px-4 bg-white rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1b84fa] flex items-center justify-center text-white font-bold">
                L
              </div>
              <div>
                <div className="font-semibold">Leslie Alexander</div>
                <div className="text-xs text-gray-500">Web Designer</div>
              </div>
            </div>
            <MoreVertical className="w-5 h-5 text-gray-500" />
          </div>
          <div className="flex-1 p-4 bg-white rounded-lg">Messages here...</div>
        </main>

        {/* Right Sidebar - All Users */}
        <aside className="min-w-[300px] bg-[#ffffff] max-h-[93%] overflow-y-auto h-[100%] rounded-md shadow">
          <div className="p-6 flex flex-col items-center w-full">
            <h2 className="font-bold text-lg mb-4">All Users</h2>

            {/* Users Search */}
            <div className="pb-6 w-[100%]">
              <div className="relative px-1">
                <SearchIcon className="w-5 h-5 absolute top-[9px] left-[13px] text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="w-[99%] pl-9 pr-3 py-2 text-sm rounded-full bg-white shadow"
                  value={searchUsers}
                  onChange={(e) => setSearchUsers(e.target.value)}
                />
              </div>
            </div>

            {/* Users List */}
            <div className="w-full flex flex-col gap-2 overflow-y-auto max-h-[70vh]">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between gap-3 w-full px-4 py-2 hover:shadow rounded-full cursor-pointer"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 mr-3 rounded-full bg-[#1b84fa] flex items-center justify-center text-white font-bold">
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </div>

                    {/* Friend Request Button */}
                    <button
                      disabled={loadingRequest[user._id]}
                      className={`flex items-center justify-center gap-2 px-3 py-2 rounded-full text-sm text-white transition-all duration-300
                        ${
                          loadingRequest[user._id]
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:scale-105"
                        }`}
                      onClick={() => sendFriendRequest(user._id)}
                    >
                      {loadingRequest[user._id] ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <UserPlus className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center">No Users Found</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}



