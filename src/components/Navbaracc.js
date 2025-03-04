import React from "react";
import { Link } from "react-router-dom";
import {  Search  } from "lucide-react";
import "./Navbaracc.css";


const Navbar = () => {
  return (
    <nav className="navbaracc">
      {/* Menu + Logo */}
      <div className="navbar-left">
      <Link to="/">
        <h1 className="logo">LEONI</h1>
        </Link>
      </div>

      {/* Barre de Recherche */}
      <div className="search-bar">
        <Search size={19} className="search-icon" />
        <input type="text" placeholder="Rechercher" className="search-input" />
      </div>

      {/* Profil utilisateur */}
      <div className="navbar-right">
        <div className="profile">
        <Link to="/Profile">
         <span className="profile-initials">mon Profil</span>
          </Link>
        </div>
        </div>
    </nav>
  );
};
export default Navbar;
