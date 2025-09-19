// import React, { useEffect, useState } from "react";
// import API from "../axiosConfig";

// const UserManagement = () => {
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     API.get("/admin/users").then((res) => setUsers(res.data));
//   }, []);

//   return (
//     <div className="mt-20 px-6">
//       <h2 className="text-2xl font-bold mb-4">All Users</h2>
//       <table className="w-full border-collapse border border-gray-300">
//         <thead>
//           <tr>
//             <th className="border p-2">Name</th>
//             <th className="border p-2">Email</th>
//             <th className="border p-2">Registered</th>
//             <th className="border p-2">Actions</th>
//           </tr>
//         </thead>
//         <tbody>
//           {users.map((user) => (
//             <tr key={user._id}>
//               <td className="border p-2">{user.name}</td>
//               <td className="border p-2">{user.email}</td>
//               <td className="border p-2">{new Date(user.createdAt).toLocaleDateString()}</td>
//               <td className="border p-2 flex gap-2">
//                 <button className="px-2 py-1 bg-blue-500 text-white rounded">View</button>
//                 <button className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default UserManagement;
