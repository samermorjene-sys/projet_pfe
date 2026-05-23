import React from "react";
import { Link } from "react-router-dom";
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


      {/* Profil utilisateur */}
      <div className="navbar-right">
        <div className="profile">
        <Link to="/Profile">
         <span className="profile-initials">Profil</span>
          </Link>
        </div>
        </div>
    </nav>
  );
};
export default Navbar;
