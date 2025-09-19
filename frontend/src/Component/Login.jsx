import React, { useState } from "react";
import axios from "axios";
import "../index.css";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import AnimatedBackground from "../Animation/BackgroundHome";
import logo from "../assets/Logo.jpg";

const API = "http://localhost:8000"; // Backend API

const Login = () => {
  const [state, setState] = useState("login");
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false); // ✅ loading state

  const navigate = useNavigate();

  const onChangeHandler = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // start loading
    try {
      if (state === "login") {
        // LOGIN API
        const res = await axios.post(
          `${API}/auth/login`,
          new URLSearchParams({
            username: data.email,
            password: data.password,
          }),
          {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
          }
        );
        sessionStorage.setItem("token", res.data.access_token);
        toast.success("Login Successful ✅");
        navigate("/user");
      } else {
        // REGISTER API
        await axios.post(`${API}/auth/register`, {
          name: data.name,
          email: data.email,
          password: data.password,
        });
        toast.success("Registration successful ✅, now login");
        setState("login");
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Server Error");
    } finally {
      setLoading(false); // stop loading
    }
  };

  return (
    <div
      onClick={() => navigate("/")}
      className="fixed top-0 bottom-0 right-0 left-0 z-30 flex items-center justify-center text-sm text-gray-600"
      style={{
        background: `linear-gradient(-45deg, #ff6ec4, #7873f5, #42e695, #ff8c00)`,
        backgroundSize: "400% 400%",
        animation: "gradientBG 15s ease infinite",
      }}
    >
      <AnimatedBackground />
      <Toaster position="top-center" reverseOrder={false} />

      <div
        className="w-fit h-fit p-2 flex items-center justify-center rounded-2xl z-50"
        style={{ border: "2px solid white" }}
      >
        <form
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:w-[400px] text-center border rounded-2xl px-8 bg-white dark:bg-gray-800 
             opacity-0 animate-fadeIn"
          style={{ fontFamily: "Epunda Slab" }}
        >
          <img src={logo} alt="Logo" className="w-24 m-auto mt-10" />
          <h1 className="text-zinc-900 dark:text-white text-3xl font-medium">
            {state === "login" ? "Login" : "Register"}
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-2 pb-6">
            Please {state === "login" ? "sign in" : "sign up"} to continue
          </p>

          {/* NAME (only register) */}
          {state !== "login" && (
            <div className="flex items-center w-full mt-4 border h-12 rounded-full pl-6 gap-2">
              <input
                type="text"
                placeholder="Name"
                className="bg-transparent outline-none text-sm w-full h-full"
                name="name"
                value={data.name}
                onChange={onChangeHandler}
                required
              />
            </div>
          )}

          {/* EMAIL */}
          <div className="flex items-center w-full mt-4 border h-12 rounded-full pl-6 gap-2">
            <input
              type="email"
              placeholder="Email id"
              className="bg-transparent outline-none text-sm w-full h-full"
              name="email"
              value={data.email}
              onChange={onChangeHandler}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="flex items-center mt-4 w-full border h-12 rounded-full pl-6 gap-2">
            <input
              type="password"
              placeholder="Password"
              className="bg-transparent outline-none text-sm w-full h-full"
              name="password"
              value={data.password}
              onChange={onChangeHandler}
              required
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full h-11 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity flex items-center justify-center"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : state === "login" ? (
              "Login"
            ) : (
              "Create Account"
            )}
          </button>

          {/* Switch between login & register */}
          <p className="text-sm mt-3 mb-11">
            {state === "login"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              className="text-indigo-500"
              onClick={() =>
                setState((prev) => (prev === "login" ? "register" : "login"))
              }
            >
              {state === "login" ? "Register" : "Login"}
            </button>
          </p>
        </form>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes gradientBG {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .animate-fadeIn {
          animation: fadeIn 0.8s ease forwards;
        }
      `}</style>
    </div>
  );
};

export default Login;
