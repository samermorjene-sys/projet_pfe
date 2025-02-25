import React, { useState } from "react";
import { Link } from "react-router-dom";
import { User, Eye, EyeOff } from "lucide-react";
import "./Signup.css";
import leoniIcon from "./assets/Logo_Leoni.png";
import Navbar2 from "../components/Navbar2";
import axios from "axios";
import { useNavigate } from 'react-router-dom';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    lastname: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "technicien",
    site: "sidi_bou_Ali", 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => { 
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:3000/authRoutes/signup", {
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
          <select name="role" value={formData.role} onChange={handleChange}  required>
            <option value="administrateur">Administrateur</option>
            <option value="technicien">Technicien</option>
          </select>
        </div>
        {/* Sélection du site */}
        <div className="input-group">
          <label>site</label>
          <select name="site" value={formData.site} onChange={handleChange} required>
            <option value="sidi_bouali">Sidi Bou Ali</option>
            <option value="mateur">Mateur</option>
            <option value="manzel_hayet">Manzel Hayet</option>
            <option value="LWS4">LWS4</option>
            <option value="LWS3">LWS3</option>
          </select>
         </div>

        <button type="submit" className="submit-button">S'inscrire</button>
        <div className="account">
          <div>
            <span className="a"> J'ai déja un compte ?</span>
            <Link to="/Login"><span className="sign-up"> Login</span></Link>
          </div>
        </div>
      </form>
    </div>

  );
};

export default Signup;
