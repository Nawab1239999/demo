import React, { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import pdfImage from "../assets/icons/pdf-icon.png";
import wordImage from "../assets/icons/word-icon.png";
import textImage from "../assets/icons/text-icon.png";
import fileImage from "../assets/icons/file-icon.png";
import "../index.css";

import {
  SearchIcon,
  BookOpen,
  Download,
  MoreVertical,
  Trash2,
} from "lucide-react";
import axios from "axios";

const MaterialManage = () => {
  const [activeTab, setActiveTab] = useState("private"); // default Private
  const [file, setFile] = useState(null);

  const [privateFiles, setPrivateFiles] = useState([]);
  const [publicFiles, setPublicFiles] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [menuOpen, setMenuOpen] = useState(null);

  const token = sessionStorage.getItem("token");

  // Fetch Private files
  const fetchPrivateFiles = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/file/myfiles", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPrivateFiles(res.data.files || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch private files");
    }
  };

  // Fetch Public files
  const fetchPublicFiles = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/file/public");
      setPublicFiles(res.data.files || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch public files");
    }
  };

  // Load files when tab changes
  useEffect(() => {
    if (activeTab === "private") fetchPrivateFiles();
    else fetchPublicFiles();
  }, [activeTab]);

  // Handle file upload
  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(
        `http://127.0.0.1:8000/file/upload?visibility=${activeTab}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success("File uploaded successfully!");
      setFile(null);
      setIsModalOpen(false);

      // refresh after upload
      if (activeTab === "private") fetchPrivateFiles();
      else fetchPublicFiles();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Upload failed");
    }
  };

  // Delete file
  const handleDelete = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/file/delete/${fileId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("File deleted successfully!");
      if (activeTab === "private")
        setPrivateFiles((prev) => prev.filter((f) => f.id !== fileId));
      else setPublicFiles((prev) => prev.filter((f) => f.id !== fileId));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Delete failed");
    }
  };

  // Select correct list based on tab
  const currentFiles = activeTab === "private" ? privateFiles : publicFiles;

  // Filtered files by search (filename + owner_name)
  const filteredFiles = currentFiles.filter((file) => {
    const query = searchQuery.toLowerCase();
    return (
      file.filename.toLowerCase().includes(query) ||
      (file.owner_name && file.owner_name.toLowerCase().includes(query))
    );
  });

  // helper to remove extension
  const getFileNameWithoutExt = (filename) => {
    return filename.replace(/\.[^/.]+$/, "");
  };

  // ✅ Icon / preview by fileType
  const getFileIcon = (file) => {
    switch (file.fileType) {
      case "pdf":
        return pdfImage;
      case "doc":
      case "docx":
        return wordImage;
      case "txt":
        return textImage;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return `http://127.0.0.1:8000/${file.filepath}`;
      default:
        return fileImage;
    }
  };

  return (
    <div className="p-6 min-h-[400px] bg-gray-50 relative z-10 box-border">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Tabs + Search */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex space-x-4">
          <button
            className={`px-4 py-2 rounded-xl cursor-pointer ${
              activeTab === "public"
                ? "bg-indigo-500 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setActiveTab("public")}
          >
            Public Materials
          </button>
          <button
            className={`px-4 py-2 rounded-xl cursor-pointer ${
              activeTab === "private"
                ? "bg-indigo-500 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setActiveTab("private")}
          >
            Private Materials
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-92">
          <input
            type="text"
            placeholder="Search Material"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border rounded-full px-4 pl-10 py-2 w-full focus:ring focus:ring-indigo-300"
          />
          <SearchIcon className="w-5 h-5 absolute top-1/4 left-3 text-gray-400" />
        </div>

        {/* Upload Button */}
        <div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover cursor-pointer"
          >
            + Upload Material
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      {isModalOpen && (
        <div className=" z-20 absolute top-1/4 w-[100%]">
          <div className="bg-white rounded-xl shadow-[0px_0px_5px_3px_rgba(0,0,205,0.2)] p-6 w-[90%] sm:w-[400px] m-auto">
            <h2 className="text-lg font-bold mb-4">
              Upload to {activeTab === "private" ? "Private" : "Public"}{" "}
              Materials
            </h2>

            <input
              type="file"
              onChange={handleFileChange}
              className="mb-4 block w-full border rounded-lg p-2"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                className="px-4 py-2 rounded-lg bg-indigo-500 text-white hover"
              >
                Upload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Files Grid */}
      {filteredFiles.length === 0 ? (
        <p className="text-gray-600 text-center">No files found.</p>
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 h-[100vh] max-h-[480px] overflow-auto bg-amber-000 p-2">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="p-4 bg-white rounded-xl  h-[100%] max-h-[240px] shadow-[0px_0px_10px_2px_rgba(0,0,0,0.1)] hover:shadow-[0px_0px_10px_2px_rgba(79,57,246,0.3)] transition flex flex-col justify-between"
            >
              {/*  File card*/}
              <div className="flex flex-col gap-3 justify-center items-center rounded-lg p-2 bg-white relative">
                <div className="flex items-top justify-center relative">
                  {/* Preview / Icons */}
                  <img
                    src={getFileIcon(file)}
                    alt={file.filename}
                    className={`${
                      ["jpg", "jpeg", "png", "gif"].includes(file.fileType)
                        ? "w-full h-32 object-cover rounded mb-2"
                        : "w-26 h-26 object-contain mx-auto mb-2"
                    }`}
                  />

                  {/* 3 Dots Menu */}
                  <div className="absolute mt-3 top-[-32px] right-[-47%]">
                    <button
                      onClick={() =>
                        setMenuOpen(menuOpen === file.id ? null : file.id)
                      }
                      className="p-2 rounded-[10px] hover:bg-gray-200 cursor-pointer"
                    >
                      <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>

                    {menuOpen === file.id && (
                      <div className="absolute left-12 top-[-10px] p-2 mt-2 w-40 bg-white rounded-lg shadow-lg border z-50">
                        {/* ✅ Agar Word file nahi hai to Read button dikhaye */}
                        {!(
                          file.fileType === "doc" || file.fileType === "docx"
                        ) && (
                          <a
                            href={`http://127.0.0.1:8000/${file.filepath}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 w-full rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <BookOpen className="w-4 h-4" />
                            Read
                          </a>
                        )}

                        {/* Download (always visible) */}
                        <a
                          href={`http://127.0.0.1:8000/${file.filepath}`}
                          download={file.filename}
                          className="flex items-center gap-2 w-full rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>

                        {/* Delete (always visible) */}
                        <button
                          onClick={() => handleDelete(file.id)}
                          className="flex items-center gap-2 w-full rounded-full px-4 py-2 text-sm text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="font-semibold text-lg mb-2">
                  {getFileNameWithoutExt(file.filename)}
                </h3>
                {activeTab === "public" && (
                  <p className="w-full text-sm text-white bg-indigo-500 p-2 rounded-lg">
                  Upload by {file.owner_name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MaterialManage;
