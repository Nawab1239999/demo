import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/", // FastAPI backend
});

// Automatically attach token (prefer sessionStorage; fallback localStorage)
API.interceptors.request.use((req) => {
  let token = null;
  try {
    if (typeof window !== 'undefined') {
      token = sessionStorage.getItem('token') || localStorage.getItem('token');
    }
  } catch (_) {
    // ignore storage access errors
  }
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
