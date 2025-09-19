import React, { useState, useEffect } from "react";
import Sidebar from "./SidebarLayout";
import Navbar from "./UserNavBar"; 
import { Outlet, useNavigate } from "react-router-dom"; 
import API from "../Services/api";
import '../index.css';

export default function DashboardLayout() {
  const [open, setOpen] = useState(true);
  const [user, setUser] = useState(null); 
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem("token"); 
    if (!token) {
      navigate("/"); 
      return;
    }

    API.get("/user/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        // console.log(" API Success:", res.data); 
        setUser(res.data); // backend ka exact data yahan save ho raha
      })
      .catch((err) => {
        console.error("❌ API Error:", err.response?.data || err.message);
        sessionStorage.removeItem("token");
        navigate("/");
      });
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="w-[100%] h-[100%] flex overflow-hidden">
      {/* Sidebar */}
      <Sidebar open={open} setOpen={setOpen} />

      {/* Right side content */}
      <div
        className={`flex-1 transition-all duration-300 ${
          open ? "ml-64" : "ml-16"
        }`}
      >
        {/* Navbar */}
        <Navbar open={open} user={user} onLogout={handleLogout} />

        {/* Main body */}
        <main
          className={`overflow-y-auto p-8 pt-22 bg-white box-border ${
            open
              ? "left-64 w-[calc(100vw-16rem)]"
              : "left-16 w-[calc(100vw-4rem)]"
          }`}
          style={{ minHeight: "calc(100vh - 4rem)", maxHeight: "100vh" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
