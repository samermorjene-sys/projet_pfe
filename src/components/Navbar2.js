import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 w-full flex justify-between items-center px-10 py-5 bg-transparent backdrop-blur-md z-50">
    <Link to="/">
       <h1 className="text-5xl font-bold text-blue-800">LEONI</h1>
    </Link>
        <div className="flex gap-6">
        <div className="navb"> 
          <Link to="/" className="text-blue-600 font-semibold ">À propos de nous</Link>
          <Link to="/login" className="text-blue-600 font-semibold ">se connecter</Link>
          <Link to="/signup" className="text-blue-600 font-semibold ">S'inscrire</Link>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
