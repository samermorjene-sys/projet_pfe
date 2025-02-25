import React, { useState } from "react";
import { Link } from "react-router-dom";
import { User, Eye, EyeOff } from "lucide-react"; // Importation des icônes
import "./Login.css";
import leoniIcon from "./assets/Logo_Leoni.png";
import Navbar2 from "../components/Navbar2";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  // Utilisation de formData pour gérer les champs email et password
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(""); // Pour afficher les erreurs
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const navigate = useNavigate(); // Hook pour la redirection

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(""); 

    try {
      const res = await axios.post("http://localhost:3000/authRoutes/login", {
        email: formData.email,
        password: formData.password,
      });

      // Stocker le token et le rôle dans le localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);


      // Rediriger l'utilisateur selon son rôle
      if (res.data.user.role === "administrateur") {
        navigate("/admin-dashboard");
       
      } else {
        navigate("/technician-dashboard");
      }
    } catch (error) {
      setError(error.response?.data?.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <Navbar2 />
      <form className="login-form" onSubmit={handleLogin}>
        <img src={leoniIcon} alt="Leoni Icon" className="iconlioni" />

        {/* Champ Email */}
        <div className="input-group relative">
          <label>Email</label>
          <input
            className="ep pr-10"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            type="email"
            placeholder="Enter your Email"
            required
          />
          <User className="absolute right-5 top-6 transform -translate-y-1/5 text-gray-500" size={25} />
        </div>

        {/* Champ Mot de Passe avec Affichage/Masquage */}
        <div className="input-group relative">
          <label>Password</label>
          <input
            className="ep pr-10"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter your Password"
            required
          />
          <button
            type="button"
            className="absolute right-5 top-6 transform -translate-y-1/5 text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <Eye size={25} /> : <EyeOff size={25} />}
          </button>
        </div>

        {/* Affichage de l'erreur si elle existe */}
        {error && <p className="erreur147">{error}</p>}

        <div className="options">
        <Link to="/forgotpassword">
          <span className="forgot-password">Forgot password?</span>
          </Link> 
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <div className="account">
          <div>
            <span className="a">Vous n'avez pas encore de compte ?</span>
            <Link to="/Signup">
              <span className="sign-up"> S'inscrire</span>
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Login;
