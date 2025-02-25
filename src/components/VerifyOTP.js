import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./VerifyOTPP.css";
import Navbar2 from "../components/Navbar2";

const VerifyOTP = () => {
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [message, setMessage] = useState(""); 
    const navigate = useNavigate();

  
    const handleChange = (e, index) => {
        const value = e.target.value;

        if (value === "" || /^[0-9]$/.test(value)) { // Vérifier si l'entrée est un chiffre
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

         
            if (value && index < otp.length - 1) {
                document.getElementById(`otp-input-${index + 1}`).focus();
            }
        }
    };

    const handlePaste = (e, index) => {
        const pastedData = e.clipboardData.getData('Text');
        const otpArray = pastedData.split('').slice(0, 6); 

        const newOtp = [...otp];
        otpArray.forEach((char, i) => {
            if (i + index < otp.length) {
                newOtp[i + index] = char; 
            }
        });

        setOtp(newOtp);

        // Move the focus to the next empty input after pasting
        const nextIndex = otpArray.length + index < otp.length ? otpArray.length + index : otp.length - 1;
        document.getElementById(`otp-input-${nextIndex}`).focus();

        
        e.preventDefault();
    };

    
    const handleBackspace = (e, index) => {
        if (e.key === 'Backspace' && otp[index] === '') {
            if (index > 0) {
                document.getElementById(`otp-input-${index - 1}`).focus();
            }
        }
    };

   
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        const otpString = otp.join(""); 

        try {
           
            const res = await axios.post("http://localhost:3000/authRoutes/verify-otpp", { otp: otpString });

        
            if (res.status === 200 && res.data.message === "OTP validé avec succès") {
                
                setMessage("OTP validé avec succès");
                
             
                setTimeout(() => {
                    navigate(`/reset-password`);
                }, 1000); 
            } else {
          
                setMessage(res.data.message); 
            }
        } catch (error) {

            console.error("Erreur lors de la vérification de l'OTP :", error);


            if (error.response && error.response.data && error.response.data.message) {
                setMessage(error.response.data.message); 
            } else {
                setMessage("Une erreur s'est produite. Veuillez réessayer."); 
            }
        }
    };

    return (
        <div className="verifyotp-page">
                        <Navbar2 />
            <div className="verifyotp-container">
                <h2 className="verifyotp-title">Vérification OTP</h2>
                <form onSubmit={handleVerifyOTP} className="verifyotp-form">
                    <div className="verifyotp-input-group">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                id={`otp-input-${index}`}
                                type="text"
                                maxLength="1"
                                className="verifyotp-input"
                                value={digit}
                                onChange={(e) => handleChange(e, index)}
                                onPaste={(e) => handlePaste(e, index)} // Lier l'événement de collage
                                onKeyDown={(e) => handleBackspace(e, index)} // Lier l'événement de suppression
                                autoFocus={index === 0}
                                style={{
                                    width: "40px", // Taille des cases
                                    height: "40px", // Taille des cases
                                    textAlign: "center", // Alignement du texte au centre
                                    margin: "0 5px", // Espacement entre les cases
                                    fontSize: "20px", // Taille du texte
                                    borderRadius: "8px", // Bordure arrondie
                                    border: "1px solid #ccc", // Bordure de chaque case
                                }}
                            />
                        ))}
                    </div>
                    <button type="submit" className="verifyotp-button">Vérifier</button>
                </form>
                {message && (
                    <p className={`message ${message.includes("réessayer") ? 'success' : 'error'}`}>
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
};

export default VerifyOTP;
