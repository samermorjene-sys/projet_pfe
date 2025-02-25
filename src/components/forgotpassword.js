import { useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import "./forgotpassword.css"; 
import Navbar2 from "../components/Navbar2";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post("http://localhost:3000/authRoutes/forgot-password", { email });
            setMessage({ type: "success", text: "OTP envoyé à votre email" });

            setTimeout(() => {
                navigate("/verify-otpp", { state: { email } }); 
            }, 2000);
        } catch (error) {
            setMessage({ type: "error", text: "Erreur, veuillez réessayer" });
        }
    };

    return (
        <div className="forgotpage">
            <Navbar2 />
            <div className="forgot-password-container">
                <div className="forgot-password-box">
                    <div className="input-containere">
                        <label className="votregmail">Votre adresse Gmail :</label>
                        <input
                            type="email"
                            placeholder="Entrez votre adresse Gmail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="button-containere">
                        <button className="envoyer" type="submit" onClick={handleSubmit}>
                            Envoyer OTP
                        </button>
                    </div>
                    {message && (
                        <div className={`alert alert-${message.type}`}>
                            {message.text}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
