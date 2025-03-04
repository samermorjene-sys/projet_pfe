import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Eye, EyeOff } from "lucide-react";
import "./Signup.css";
import leoniIcon from "./assets/Logo_Leoni.png";
import Navbar2 from "../components/Navbar2";
import axios from "axios";

const Signup = () => {
  const [formData, setFormData] = useState({
    matricule: "",
    name: "",
    lastname: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "technicien",
    site: "", // Initialement vide, on va charger les sites après
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sites, setSites] = useState([]); // Liste des sites
  const navigate = useNavigate();

  // Fonction pour récupérer les sites depuis l'API
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/sites"); // URL de l'API
        setSites(response.data); // Mettre à jour l'état avec les sites récupérés
        if (response.data.length > 0) {
          setFormData((prev) => ({ ...prev, site: response.data[0].name })); // Prendre le 1er site par défaut
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des sites:", error);
      }
    };

    fetchSites(); // Appeler la fonction dès le chargement du composant
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => { 
    e.preventDefault();

    // Vérification du matricule (5 chiffres)
    const matriculeRegex = /^[0-9]{5}$/;
    if (!matriculeRegex.test(formData.matricule)) {
      return alert("Le matricule doit contenir exactement 5 chiffres.");
    }

    // Vérification du format de l'email (@gmail.com)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(formData.email)) {
      return alert("L'email doit être une adresse @gmail.com.");
    }

    try {
      const res = await axios.post("http://localhost:3000/authRoutes/signup", {
        matricule: formData.matricule,
        name: formData.name,
        lastname: formData.lastname,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword, 
        role: formData.role,
        site: formData.site,
      });

      alert(res.data.message);
      navigate('/otp-verification', { state: { email: formData.email } });
    } catch (error) {
      alert("Erreur lors de l'inscription : " + error.response.data.message);
    }
  };

  return (
    <div className="signup-wrapper">
      <Navbar2 />
      <form className="signup-form" onSubmit={handleSignup}>
        <img 
          src={leoniIcon} 
          alt="Leoni Icon" 
          className="ileoni" 
          style={{ height: "180px", width: "180px" }} 
        />

        {/* Champ Matricule */}
        <div className="input-group">
          <label>Matricule</label>
          <input
            type="text"
            name="matricule"
            value={formData.matricule}
            onChange={handleChange}
            placeholder="Entrez votre matricule (5 chiffres)"
            required
          />
        </div>

        {/* Champ Nom */}
        <div className="input-group">
          <label>Nom</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Entrez votre nom"
            required
          />
        </div>

        {/* Champ Prénom */}
        <div className="input-group">
          <label>Prénom</label>
          <input
            type="text"
            name="lastname"
            value={formData.lastname}
            onChange={handleChange}
            placeholder="Entrez votre prénom"
            required
          />
        </div>

        {/* Champ Email */}
        <div className="input-group relative">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Entrez votre email"
            required
          />
          <User className="absolute right-5 top-4 text-gray-500" size={25} />
        </div>

        {/* Champ Mot de Passe */}
        <div className="input-group relative">
          <label>Mot de passe</label>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Entrez votre mot de passe"
            required
          />
          <button
            type="button"
            className="absolute right-5 top-4 text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <Eye size={25} /> : <EyeOff size={25} />}
          </button>
        </div>

        {/* Champ Confirmation Mot de Passe */}
        <div className="input-group relative">
          <label>Confirmer le mot de passe</label>
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirmez votre mot de passe"
            required
          />
          <button
            type="button"
            className="absolute right-5 top-4 text-gray-500"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <Eye size={25} /> : <EyeOff size={25} />}
          </button>
        </div>

        {/* Sélection du rôle */}
        <div className="input-group">
          <label>Rôle</label>
          <select name="role" value={formData.role} onChange={handleChange} required>
            <option value="administrateur">Administrateur</option>
            <option value="technicien">Technicien</option>
          </select>
        </div>

        {/* Sélection du site */}
        <div className="input-group">
          <label>Site</label>
          <select name="site" value={formData.site} onChange={handleChange} required>
            {sites.map((site) => (
              <option key={site._id} value={site.name}>
                {site.name}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="submit-button">S'inscrire</button>
        <div className="account">
          <div>
            <span className="a"> J'ai déjà un compte ?</span>
            <Link to="/Login"><span className="sign-up"> Login</span></Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Signup;
