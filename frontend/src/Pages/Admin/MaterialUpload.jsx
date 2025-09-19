// import React, { useState } from "react";
// import API from "../axiosConfig";

// const MaterialUpload = () => {
//   const [file, setFile] = useState(null);
//   const [title, setTitle] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("title", title);

//     await API.post("/admin/upload-material", formData);
//     alert("Material uploaded successfully");
//     setFile(null);
//     setTitle("");
//   };

//   return (
//     <div className="mt-20 px-6">
//       <h2 className="text-2xl font-bold mb-4">Upload Material</h2>
//       <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
//         <input
//           type="text"
//           placeholder="Title"
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//           className="border px-3 py-2 rounded"
//           required
//         />
//         <input type="file" onChange={(e) => setFile(e.target.files[0])} required />
//         <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-500">
//           Upload
//         </button>
//       </form>
//     </div>
//   );
// };

// export default MaterialUpload;
