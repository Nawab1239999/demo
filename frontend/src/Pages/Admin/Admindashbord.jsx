// import React, { useState, useEffect } from "react";
// import AdminNavbar from "D:\hackathon\frontend\src\Component\Admin\Navber.jsx";
// import API from "../axiosConfig";
// import MaterialUpload from "../Admin/MaterialUpload";
// import UserManagement from "./UserManagement";

// const AdminDashboard = () => {
//   // Default view: users page
//   const [view, setView] = useState("users"); // "dashboard" | "users" | "upload"
//   const [stats, setStats] = useState({ totalUsers: 0, totalMaterials: 0 });

//   // Fetch stats (optional)
//   useEffect(() => {
//     const fetchStats = async () => {
//       try {
//         const usersRes = await API.get("/admin/users");
//         const materialsRes = await API.get("/admin/materials");
//         setStats({ totalUsers: usersRes.data.length, totalMaterials: materialsRes.data.length });
//       } catch (err) {
//         console.error(err);
//       }
//     };
//     fetchStats();
//   }, []);

//   return (
//     <div className="min-h-screen bg-gray-100">
//       {/* Admin Navbar */}
//       <AdminNavbar />

//       <div className="mt-20 px-6">
//         {/* Dashboard Navigation Buttons */}
//         <div className="flex gap-4 mb-6">
//           <button
//             className={`px-4 py-2 rounded ${view === "dashboard" ? "bg-indigo-600 text-white" : "bg-white shadow"}`}
//             onClick={() => setView("dashboard")}
//           >
//             Dashboard
//           </button>
//           <button
//             className={`px-4 py-2 rounded ${view === "users" ? "bg-indigo-600 text-white" : "bg-white shadow"}`}
//             onClick={() => setView("users")}
//           >
//             Users
//           </button>
//           <button
//             className={`px-4 py-2 rounded ${view === "upload" ? "bg-indigo-600 text-white" : "bg-white shadow"}`}
//             onClick={() => setView("upload")}
//           >
//             Upload Material
//           </button>
//         </div>

//         {/* Conditional Rendering Based on Selected View */}
//         {view === "dashboard" && (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="p-6 bg-white rounded shadow">
//               <h2 className="text-xl font-semibold mb-2">Total Users</h2>
//               <p className="text-3xl font-bold">{stats.totalUsers}</p>
//             </div>
//             <div className="p-6 bg-white rounded shadow">
//               <h2 className="text-xl font-semibold mb-2">Total Materials</h2>
//               <p className="text-3xl font-bold">{stats.totalMaterials}</p>
//             </div>
//           </div>
//         )}

//         {view === "users" && <UserManagement />}
//         {view === "upload" && <MaterialUpload />}
//       </div>
//     </div>
//   );
// };

// export default AdminDashboard;
