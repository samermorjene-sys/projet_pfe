import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ResetPassword.css";
import Navbar2 from "../components/Navbar2";

const ResetPassword = () => {
    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState(""); // Pour afficher les messages d'erreur ou de succès
    const navigate = useNavigate();

    // Fonction pour gérer la soumission du formulaire
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Vérifier que les mots de passe correspondent
        if (newPassword !== confirmPassword) {
            setMessage("Les mots de passe ne correspondent pas.");
            return;
        }

        try {
            // Envoyer la requête pour réinitialiser le mot de passe
            const res = await axios.post("http://localhost:3000/authRoutes/reset-password", {
                email,
                newPassword,
            });

            // Vérifier si la réponse est réussie
            if (res.status === 200) {
                setMessage("Mot de passe mis à jour avec succès");
                setTimeout(() => {
                    navigate("/login"); // Rediriger l'utilisateur vers la page de connexion après 1 seconde
                }, 1000);
            }
        } catch (error) {
            // En cas d'erreur
            if (error.response && error.response.data && error.response.data.message) {
                setMessage(error.response.data.message); // Message d'erreur du backend
            } else {
                setMessage("Une erreur s'est produite. Veuillez réessayer.");
            }
        }
    };

    return (
        <div className="reset-password-page">
                        <Navbar2 />
            <div className="reset-password-container">
                <h2 className="reset-password-title">Réinitialiser le mot de passe</h2>
                <form onSubmit={handleSubmit} className="reset-password-form">
                    <div className="input-grouppp">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Entrez votre adresse Gmail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ marginBottom: "10px" }}
                        />
                    </div>
                    <div className="input-grouppp">
                        <label htmlFor="newPassword">Nouveau mot de passe</label>
                        <input
                            type="password"
                            placeholder="Entrez votre mot de passe"
                            id="newPassword"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            style={{ marginBottom: "10px" }}
                        />
                    </div>
                    <div className="input-grouppp">
                        <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            placeholder="Entrez votre mot de passe"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            style={{ marginBottom: "10px" }}
                        />
                    </div>
                    <button type="submit" className="reset-password-button">
                        Réinitialiser
                    </button>
                </form>
                {message && (
                    <div className={`message ${message.includes("succès") ? "success" : "error"}`}>
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
