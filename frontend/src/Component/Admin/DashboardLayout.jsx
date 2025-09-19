import { useState, useRef, useEffect } from "react";
import {
  Bell,
  User,
  ShoppingCart,
  DollarSign,
  Package,
  X,
  ChevronRight,
} from "lucide-react";
import "./admin.css";
import UserPage from "./user";
import MaterialPage from "./material";
import EditProfilePage from "./EditProfilePage"; // Import EditProfilePage

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const [active, setActive] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileDropdown, setProfileDropdown] = useState(false);

  const [adminName, setAdminName] = useState("Admin");
  const [adminEmail, setAdminEmail] = useState("admin@example.com");
  const [adminPhoto, setAdminPhoto] = useState("/admin-profile.jpg");

  const dropdownRef = useRef(null);

  const sidebarItems = ["Overview", "Users", "Material"];

  const revenueData = [
    { month: "Jan", revenue: 21000 },
    { month: "Feb", revenue: 25000 },
    { month: "Mar", revenue: 28000 },
    { month: "Apr", revenue: 30000 },
    { month: "May", revenue: 35000 },
    { month: "Jun", revenue: 40000 },
    { month: "Jul", revenue: 42000 },
  ];

  const usersData = [
    { month: "Jan", users: 20 },
    { month: "Feb", users: 35 },
    { month: "Mar", users: 25 },
    { month: "Apr", users: 40 },
    { month: "May", users: 50 },
    { month: "Jun", users: 55 },
    { month: "Jul", users: 60 },
  ];

  const handleSignOut = () => {
    console.log("Sign out clicked");
  };

  const handleEditProfile = () => {
    setProfileDropdown(false);
    setActive("EditProfile");
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const renderContent = () => {
    switch (active) {
      case "Users":
        return <UserPage />;
      case "Material":
        return <MaterialPage />;
      case "EditProfile":
        return (
          <EditProfilePage
            name={adminName}
            email={adminEmail}
            setName={setAdminName}
            setEmail={setAdminEmail}
            setPhoto={setAdminPhoto} // pass setPhoto here
            setActive={setActive}     // return to Overview after saving
          />
        );
      default:
        return (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white shadow rounded-2xl p-4">
                <p className="text-gray-500 text-sm">Total Users</p>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">12,345</h2>
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-green-500 text-xs">+12% from last month</p>
              </div>
              <div className="bg-white shadow rounded-2xl p-4">
                <p className="text-gray-500 text-sm">Total Orders</p>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">8,924</h2>
                  <ShoppingCart className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-green-500 text-xs">+8% from last month</p>
              </div>
              <div className="bg-white shadow rounded-2xl p-4">
                <p className="text-gray-500 text-sm">Revenue</p>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">$284,592</h2>
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-green-500 text-xs">+15% from last month</p>
              </div>
              <div className="bg-white shadow rounded-2xl p-4">
                <p className="text-gray-500 text-sm">Products</p>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">1,423</h2>
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-green-500 text-xs">+3% from last month</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white shadow rounded-2xl p-4">
                <h3 className="font-semibold mb-4">Revenue Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white shadow rounded-2xl p-4">
                <h3 className="font-semibold mb-4">New Users Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={usersData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="users" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white shadow rounded-2xl p-4">
              <h3 className="font-semibold mb-4">Recent Activities</h3>
              <ul className="space-y-4 text-sm">
                <li className="flex flex-col sm:flex-row sm:justify-between border-b pb-2">
                  <span>New user registered</span>
                  <span className="text-gray-500">5 minutes ago</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:justify-between border-b pb-2">
                  <span>Order completed</span>
                  <span className="text-gray-500">12 minutes ago</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:justify-between border-b pb-2">
                  <span>Product updated</span>
                  <span className="text-gray-500">1 hour ago</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:justify-between border-b pb-2">
                  <span>New review posted</span>
                  <span className="text-gray-500">2 hours ago</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:justify-between">
                  <span>Payment processed</span>
                  <span className="text-gray-500">3 hours ago</span>
                </li>
              </ul>
            </div>
          </>
        );
    }
  };

  return (
    <div className="flex w-[100vw] min-h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="fixed md:static top-0 md:h-screen h-full w-64 bg-indigo-600 text-white z-40">
          <div className="px-6 py-4 text-xl font-bold border-b border-indigo-900 flex justify-between items-center relative">
            Admin Panel
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {sidebarItems.map((item) => (
              <button
                key={item}
                onClick={() => setActive(item)}
                className={`w-full flex items-center px-4 py-2 rounded-lg transition-all duration-200 text-left ${
                  active === item
                    ? "bg-white text-indigo-600 font-bold shadow-md"
                    : "hover:bg-blue-600"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>
      )}

      {/* Arrow button when sidebar hidden */}
      {!sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(true)}
          className="fixed top-2 left-2 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-gray-500/30 backdrop-blur-sm cursor-pointer hover:bg-gray-500/50 transition"
        >
          <ChevronRight className="w-6 h-6 text-black" />
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 w-[100%] p-4 sm:p-6 transition-all duration-300`}>
        {/* Header */}
        <div className="flex flex-col sticky top-6 sm:flex-row justify-between items-start sm:items-center mb-6 bg-white shadow rounded-xl p-4 gap-4">
          <div className="flex items-center gap-4 w-full justify-between">
            <div className="text-2xl font-bold text-indigo-500">{active} Page &gt;</div>
          </div>

          {/* Admin Profile & Notification */}
          <div className="relative flex items-center gap-4" ref={dropdownRef}>
            <Bell className="w-6 h-6 text-gray-600" />

            <div className="relative">
              <div
                onClick={() => setProfileDropdown(!profileDropdown)}
                className="flex items-center gap-2 bg-indigo-100 p-1 rounded-lg hover:bg-indigo-200 cursor-pointer"
              >
                <img
                  src={adminPhoto}
                  alt="Admin"
                  className="w-6 h-6 rounded-full object-cover border-2 border-indigo-500"
                />
                <span className="font-medium text-indigo-700 text-sm">{adminName}</span>
              </div>

              {/* Dropdown */}
              {profileDropdown && (
                <div className="absolute right-0 mt-2 w-36 bg-white shadow-xl rounded-lg overflow-hidden z-50 border border-gray-200 animate-fade-in">
                  <div
                    onClick={handleEditProfile}
                    className="w-full px-4 py-2 hover:bg-indigo-50 text-indigo-600 font-medium text-sm cursor-pointer transition-colors duration-200"
                  >
                    Edit Profile
                  </div>
                  <div
                    onClick={handleSignOut}
                    className="w-full px-4 py-2 hover:bg-red-50 text-red-600 font-medium text-sm cursor-pointer transition-colors duration-200"
                  >
                    Sign Out
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className=" w-[100%] max-h-[550px] h-[100%] p-2 box-border">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
