import React from "react";
import { Navigate } from "react-router-dom";

// role: "admin" ya "user"
const ProtectedRoute = ({ children, role }) => {
  // Token aur role sessionStorage / localStorage me store kar sakte ho
  const token = sessionStorage.getItem("token");
  const userRole = sessionStorage.getItem("role"); // "admin" or "user"

  if (!token) {
    // Agar token nahi hai → login page
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    // Agar role mismatch → user ko unauthorized page ya dashboard
    if (userRole === "user") return <Navigate to="/user" replace />;
    else return <Navigate to="/" replace />;
  }

  return children; // Token aur role valid → render child component
};

export default ProtectedRoute;
