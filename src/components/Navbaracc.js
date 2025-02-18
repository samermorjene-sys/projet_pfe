import React from "react";
import { Menu,  Search , ChevronDown } from "lucide-react";
import "./Navbaracc.css";


const Navbar = () => {
  return (
    <nav className="navbaracc">
      {/* Menu + Logo */}
      <div className="navbar-left">
        <button className="menu-button">
          <Menu size={35} />
        </button>
        <h1 className="logo">LEONI</h1>
      </div>

      {/* Barre de Recherche */}
      <div className="search-bar">
        <Search size={19} className="search-icon" />
        <input type="text" placeholder="Rechercher" className="search-input" />
      </div>

      {/* Profil utilisateur */}
      <div className="navbar-right">
        <div className="profile">
          <span className="profile-initials">Sm</span>
          <ChevronDown size={16} />
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
