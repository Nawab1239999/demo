import React, { useEffect, useState } from "react";
import axios from "axios";

// Simple React PWA-style frontend for the File -> Train -> Chat flow.
// Assumptions:
// - Backend base URL: http://localhost:8000
// - Auth token is stored in localStorage under 'token' (Bearer)
// - Backend endpoints used:
//    POST /upload           -> Upload file (multipart/form-data)
//    GET  /myfiles          -> Returns list of files for current user
//    POST /train            -> Optional: ask backend to build index for file_id
//    POST /ask              -> file_id + question -> returns { answer }

const API_BASE = "http://localhost:8000";

function authHeaders() {
  const token = sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function ChatbotController() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [training, setTraining] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    fetchFiles();
  }, []);

  async function fetchFiles() {
    try {
      setLoadingFiles(true);
      const res = await axios.get(`${API_BASE}/myfiles`, { headers: authHeaders() });
      setFiles(res.data.files || []);
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to load files. Check console.");
    } finally {
      setLoadingFiles(false);
    }
  }

  async function handleUpload() {
    if (!uploadFile) return setStatusMessage("Select a file first");
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      setStatusMessage("Uploading...");
      await axios.post(`${API_BASE}/upload`, fd, { headers: { ...authHeaders(), "Content-Type": "multipart/form-data" } });
      setStatusMessage("Upload successful");
      setUploadFile(null);
      fetchFiles();
    } catch (err) {
      console.error(err);
      setStatusMessage("Upload failed");
    }
  }

  // When user selects a file we trigger a training call so backend builds index.
  // The backend should expose POST /train { file_id }
  // If your backend doesn't have /train, the frontend will still work because
  // /ask builds index on-demand. (But training ahead improves UX.)
  async function handleSelectFile(file) {
    setSelectedFile(file);
    setAnswer("");
    setQuestion("");
    setStatusMessage("");

    // Try to call /train to prepare index (non-blocking UI)
    if (!file) return;
    try {
      setTraining(true);
      setStatusMessage("Preparing chatbot for selected file...");
      // Try train endpoint first (recommended). Backend should return { ok: true }
      await axios.post(`${API_BASE}/train`, { file_id: file.id }, { headers: authHeaders() });
      setStatusMessage("Chatbot ready for this file.");
    } catch (err) {
      // If train endpoint not available, silently ignore. Indexing will happen on first ask.
      console.warn("/train failed or not available", err?.response?.status);
      setStatusMessage("Backend will build index when you ask the first question.");
    } finally {
      setTraining(false);
    }
  }

  async function handleAsk() {
    if (!selectedFile) return setStatusMessage("Select a file first");
    if (!question || question.trim().length < 2) return setStatusMessage("Type a question...");
    try {
      setChatLoading(true);
      setStatusMessage("Thinking...");
      const fd = new FormData();
      fd.append("file_id", selectedFile.id);
      fd.append("question", question);
      const res = await axios.post(`${API_BASE}/ask`, fd, { headers: authHeaders() });
      setAnswer(res.data.answer || "(no answer)");
      setStatusMessage("");
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to get answer. Check console.");
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Upload + Files */}
        <div className="col-span-1 bg-white rounded-2xl p-4 shadow">
          <h2 className="text-xl font-semibold mb-3">Your Files</h2>

          <div className="mb-4">
            <input
              type="file"
              onChange={(e) => setUploadFile(e.target.files[0])}
              className="block w-full text-sm"
            />
            <div className="flex gap-2 mt-2">
              <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={handleUpload}>
                Upload
              </button>
              <button className="px-3 py-2 border rounded" onClick={fetchFiles}>
                Refresh
              </button>
            </div>
          </div>

          <div className="h-64 overflow-auto border rounded p-2">
            {loadingFiles ? (
              <p>Loading files...</p>
            ) : files.length === 0 ? (
              <p className="text-sm text-gray-500">No files yet.</p>
            ) : (
              <ul>
                {files.map((f) => (
                  <li key={f.id} className="mb-2">
                    <button
                      className={`w-full text-left p-2 rounded ${selectedFile?.id === f.id ? "bg-indigo-50 border-l-4 border-indigo-500" : "hover:bg-gray-50"}`}
                      onClick={() => handleSelectFile(f)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{f.filename}</div>
                          <div className="text-xs text-gray-500">{f.filepath}</div>
                        </div>
                        <div className="text-xs text-gray-400">Select</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 text-sm text-gray-600">{statusMessage}</div>
        </div>

        {/* Middle: Chat */}
        <div className="col-span-2 bg-white rounded-2xl p-4 shadow">
          <h2 className="text-xl font-semibold mb-3">Chatbot</h2>

          {!selectedFile ? (
            <div className="p-6 text-center text-gray-500">Select a file from left to prepare the chatbot.</div>
          ) : (
            <div>
              <div className="mb-4">
                <div className="text-sm text-gray-600">File:</div>
                <div className="font-medium text-lg">{selectedFile.filename}</div>
              </div>

              <div className="mb-4">
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full border rounded p-2"
                  placeholder="Ask a question about the selected file..."
                />
              </div>

              <div className="flex gap-2">
                <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={handleAsk} disabled={chatLoading}>
                  {chatLoading ? "Thinking..." : "Ask"}
                </button>

                <button
                  className="px-4 py-2 border rounded"
                  onClick={() => {
                    setQuestion("");
                    setAnswer("");
                  }}
                >
                  Clear
                </button>
              </div>

              <div className="mt-6">
                <div className="text-sm text-gray-500 mb-2">Answer:</div>
                <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded min-h-[120px]">{answer || <span className="text-gray-400">No answer yet</span>}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto mt-6 text-sm text-gray-500">Tip: keep token in localStorage as 'token'</div>
    </div>
  );
}
