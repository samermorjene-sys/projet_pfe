import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
    // Fonction pour faire défiler jusqu'à une section
    const scrollToSection = (id) => {
      const section = document.getElementById(id);
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }

    };

  return (
    <nav className="fixed top-0 left-0 w-full flex justify-between items-center px-10 py-5 bg-transparent backdrop-blur-md z-50">
    <Link to="/">
       <h1 className="text-5xl font-bold text-blue-800">LEONI</h1>
    </Link>
        <div className="flex gap-6">
        <div className="navb"> 
        <button onClick={() => scrollToSection("about")} className="text-blue-600 font-semibold ">À propos de nous</button>
          <button onClick={() => scrollToSection("products")} className="text-blue-600 font-semibold ">Produits</button>
          <button onClick={() => scrollToSection("data-center")} className="text-blue-600 font-semibold ">Centre de données</button>
          <button onClick={() => scrollToSection("explore")} className="text-blue-600 font-semibold ">Explorer</button>
          <button onClick={() => scrollToSection("contact")} className="text-blue-600 font-semibold ">Contactez-nous</button>
          <Link to="/Signup" className="text-blue-600 font-semibold ">S'inscrire</Link>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
