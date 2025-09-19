import React from "react";
import { useNavigate } from "react-router-dom";
import ProfileIcon from "../assets/admin.png"; // Admin profile icon

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-white shadow-md">
      <h1 className="font-bold text-xl cursor-pointer" onClick={() => navigate("/admin")}>
        Admin Panel
      </h1>

      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/admin/users")} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500">
          Users
        </button>
        <button onClick={() => navigate("/admin/upload")} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-500">
          Upload Material
        </button>
        <img src={ProfileIcon} alt="Admin" className="w-10 h-10 rounded-full cursor-pointer" />
      </div>
    </nav>
  );
};

export default Navbar;
