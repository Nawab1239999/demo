  import React, { useEffect, useState } from "react";
  import { Bell, UserPlus } from "lucide-react";
  import { useLocation } from "react-router-dom";
  import axios from "axios";

  export default function Navbar({ open, user }) {
    const location = useLocation();

    // Sidebar headings
    const headings = {
      "/user": "Home",
      "/user/MaterialManage": "Manage Material",
      "/user/TopicSearch": "Search Topics",
      "/logout": "Sign out",
    };

    const heading = headings[location.pathname] || "Dashboard";

    // Generate initials from user name
    const getInitials = (name) => {
      if (!name) return "?";
      const parts = name.split(" ");
      const first = parts[0]?.charAt(0).toUpperCase() || "";
      const last = parts[1]?.charAt(0).toUpperCase() || "";
      return first + last;
    };

    const token = sessionStorage.getItem("token");

    // States
    const [showNotifications, setShowNotifications] = useState(false);
    const [showFriendRequests, setShowFriendRequests] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [friendRequests, setFriendRequests] = useState([]);

    // Fetch recent files
    const fetchNotifications = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/file/recent", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(res.data.files || []);
      } catch (err) {
        console.error("Error fetching files:", err);
      }
    };

//     // Fetch friend requests
//     const fetchFriendRequests = async () => {
//       try {
//         const res = await axios.get("http://127.0.0.1:8000/friends/requests", {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setFriendRequests(res.data.requests || []);
//       } catch (err) {
//         console.error("Error fetching friend requests:", err);
//       }
//     };

//     useEffect(() => {
//       fetchNotifications();
//       fetchFriendRequests();
//     }, []);

//     // Accept friend request
//     const handleAccept = async (requestId) => {
//   try {
//     await axios.post(
//       "http://127.0.0.1:8000/friends/respond",
//       { requestId, accept: true },   // ✅ include accept
//       { headers: { Authorization: `Bearer ${token}` } }
//     );
//     fetchFriendRequests();
//   } catch (err) {
//     console.error("Error accepting request:", err);
//   }
// };

//     // Decline friend request
//     const handleDecline = async (requestId) => {
//       try {
//         await axios.post(
//           "http://127.0.0.1:8000/friends/decline",
//           { requestId },
//           { headers: { Authorization: `Bearer ${token}` } }
//         );
//         fetchFriendRequests();
//       } catch (err) {
//         console.error("Error declining request:", err);
//       }
//     };

    return (
      <header
        className={`absolute top-0 h-16 py-10 bg-white flex items-center shadow-[0px_0px_5px_2px_rgba(0,0,0,0.2)] justify-between px-4 transition-all duration-300 z-100 ${
          open ? "left-64 w-[calc(100%-16rem)]" : "left-16 w-[calc(100%-4rem)]"
        }`}
      >
        <h2 className="flex gap-1 font-semibold text-md text-[#646cff]">
          {heading} <span>&gt;</span>
        </h2>

        <div className="flex items-center gap-4">
          {/* 👥 Friend Requests */}
          {/* <div className="relative">
            <button
              onClick={() => {
                setShowFriendRequests(!showFriendRequests);
                setShowNotifications(false);
              }}
              className="relative hover:text-gray-900 flex gap-[1px] cursor-pointer p-1 mr-2"
            >
              <UserPlus className="w-5 h-5 text-gray-600 hover:text-indigo-600 hover:scale-120 font-bold" />
              {friendRequests.length > 0 && (
                <span className="absolute -top-[10px] -right-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[9px] rounded-full px-2 py-1">
                  {friendRequests.length}
                </span>
              )}
            </button>

            {showFriendRequests && (
              <div className="absolute right-0 mt-2 w-96 bg-white shadow-lg rounded-xl border border-gray-200 z-50 animate-fade-in">
                {/* Header /}
                <div className="px-5 py-3 border-b border-gray-200 font-semibold text-blue-700 flex justify-between items-center bg-blue-50 rounded-t-xl">
                  <span className="text-sm tracking-wide flex items-center gap-2">
                    <span className="text-lg">👥</span> Friend Requests
                  </span>
                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                    {friendRequests.length} new
                  </span>
                </div>

                {/* Requests List /}
                <div className="max-h-64 overflow-y-auto custom-scrollbar">
                  {friendRequests.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center italic">
                      🎉 No pending requests
                    </p>
                  ) : (
                    friendRequests.map((req) => (
                      <div
                        key={req._id}
                        className="px-5 py-3 border-b border-gray-100 hover:bg-blue-50 transition-all flex justify-between items-center rounded-lg group"
                      >
                        {/* Avatar + Name /}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold shadow-sm group-hover:scale-110 transition-transform duration-300">
                            {req.fromUserName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                            {req.fromUserName}
                          </span>
                        </div>

                        {/* Actions /}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAccept(req._id)}
                            className="bg-blue-500 text-white text-xs px-4 py-1.5 rounded-full shadow hover:bg-blue-600 hover:scale-105 transition-all duration-200"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleDecline(req._id)}
                            className="bg-gray-200 text-gray-700 text-xs px-4 py-1.5 rounded-full hover:bg-gray-300 hover:scale-105 transition-all duration-200"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div> */}

          {/* 🔔 File Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowFriendRequests(false);
              }}
              className="relative hover:text-gray-900 flex gap-[1px] cursor-pointer p-1 mr-5"
            >
              <Bell className="w-5 h-5 text-gray-600 hover:text-indigo-600 hover:scale-120 font-bold" />
              {notifications.length > 0 && (
                <span className="absolute -top-[10px] -right-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[9px] rounded-full px-2 py-1">
                  {notifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-96 bg-white shadow-lg rounded-xl border border-gray-200 z-50 animate-fade-in">
    {/* Header */}
    <div className="px-5 py-3 border-b border-gray-200 font-semibold text-blue-700 flex justify-between items-center bg-blue-50 rounded-t-xl">
      <span className="text-sm tracking-wide flex items-center gap-2">
        <span className="text-lg">📂</span> Recent Uploads
      </span>
      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
        {notifications.length} new
      </span>
    </div>

    {/* Files List */}
    <div className="max-h-64 overflow-y-auto custom-scrollbar">
      {notifications.length === 0 ? (
        <p className="p-6 text-sm text-gray-500 text-center italic">
          📭 No new uploads
        </p>
      ) : (
        notifications.map((file) => (
          <div
            key={file.id}
            className="px-5 py-3 border-b border-gray-100 hover:bg-blue-50 transition-all rounded-lg group flex justify-between items-center"
          >
            {/* File info */}
            <div className="flex flex-col">
              <span className="font-medium text-gray-800 text-sm group-hover:text-blue-600 transition-colors">
                {file.filename}
              </span>
              <span className="text-xs text-gray-500">by {file.owner_name}</span>
            </div>

            {/* File icon */}
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
              📄
            </div>
          </div>
        ))
      )}
    </div>
  </div>

            )}
          </div>

          {/* ✅ Logged-in user */}
          <div className="flex items-center gap-3 cursor-pointer">
            <span className="text-sm font-medium text-gray-700">
              {user?.name ||
                user?.username ||
                `${user?.first_name} ${user?.last_name}` ||
                "Guest"}
            </span>
            <div className="w-10 h-10 mr-3 rounded-full bg-[#1b84fa] flex items-center justify-center text-white font-bold">
              {getInitials(
                user?.name ||
                  user?.username ||
                  user?.first_name + " " + user?.last_name
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }
