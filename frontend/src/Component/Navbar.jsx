import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Logo from "../assets/Logo.jpg";

const Navbar = () => {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);

  const handleLoginClick = () => {
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b bg-white shadow-md transition-all">
      
      {/* Logo */}
      <NavLink to={"/"} className="flex items-center">
        <img
          src={Logo}
          alt="Logo"
          className="h-12 w-auto object-contain"
        />
      </NavLink>

      {/* Desktop Menu */}
      <div className="hidden sm:flex items-center gap-8">
        <NavLink to={"/"} className="  hover:text-indigo-600">Home</NavLink>
        <NavLink to={"/"} className="hover:text-indigo-600">About</NavLink>
        <NavLink to={"/"} className="hover:text-indigo-600">Contact</NavLink>
        <button
          onClick={handleLoginClick}
          className="cursor-pointer px-6 py-2 bg-indigo-600 hover:bg-indigo-500 transition text-white rounded-full"
        >
          Login
        </button>
      </div>

      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        className="sm:hidden"
      >
        <svg width="21" height="15" viewBox="0 0 21 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="21" height="1.5" rx=".75" fill="#426287" />
          <rect x="8" y="6" width="13" height="1.5" rx=".75" fill="#426287" />
          <rect x="6" y="13" width="15" height="1.5" rx=".75" fill="#426287" />
        </svg>
      </button>

      {/* Mobile Menu */}
      <div className={`${open ? 'flex' : 'hidden'} absolute top-[60px] left-0 w-full bg-white shadow-md py-4 flex-col items-start gap-2 px-5 text-sm md:hidden`}>
        <NavLink to={"/"} className="block w-full py-2">Home</NavLink>
        <NavLink to={"/"} className="block w-full py-2">About</NavLink>
        <NavLink to={"/"} className="block w-full py-2">Contact</NavLink>
        <button
          onClick={handleLoginClick}
          className="cursor-pointer px-6 py-2 mt-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full text-sm"
        >
          Login
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
