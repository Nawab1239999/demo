import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Home, Users, LogOut, Search, BookOpen, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/logo/logo.png";

export const NAV_ITEMS = [
  { to: "/user", label: "Home", Icon: Home, end: true },
  { to: "/user/MaterialManage", label: "Manage Material", Icon: Users },
  { to: "/user/TopicSearch", label: "Search Topics", Icon: BookOpen },
  { to: "/user/Chats", label: "Chats", Icon: MessageCircle },
  { to: null, label: "Sign out", Icon: LogOut, logout: true }, 
];

export default function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <aside
      style={{ zIndex: "1000" }}
      className={`absolute left-0 top-0 h-screen z-50 bg-white shadow-sm transition-all duration-300 ${
        open ? "w-64" : "w-16"
      }`}
    >
      {/* Header */}
      <div className="h-16 flex items-center px-3">
        <img
          src={logo}
          alt="Logo"
          onClick={() => setOpen((s) => !s)}
          className="h-10 w-auto cursor-pointer"
        />
        {open && <div className="ml-2 font-semibold">SmartStudy HUB</div>}
      </div>

      {/* Search */}
      {open && (
        <div className="px-3 mt-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
            <input
              type="search"
              placeholder="Search..."
              className="w-full pl-10 pr-3 py-2 rounded-md border border-blue-100 text-sm"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="mt-4 px-2">
        {NAV_ITEMS.map(({ to, label, Icon, end, logout }) =>
          logout ? (
            <div
              key={label}
              onClick={handleLogout}
              className="flex items-center gap-3 p-2 my-1 rounded-md text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <Icon className="w-5 h-5 text-red-500" />
              {open && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                >
                  {label}
                </motion.span>
              )}
            </div>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 p-2 my-1 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-blue-50"
                }`
              }
            >
              <Icon className="w-5 h-5 text-blue-600" />
              <AnimatePresence>
                {open && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          )
        )}
      </nav>
    </aside>
  );
}
