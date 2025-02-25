import React, { useState } from 'react';
import axios from 'axios';
import './OTP.css';
import Navbar2 from "../components/Navbar2";

const OTPVerification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    if (/[^0-9]/.test(value) && value !== '') return; // Only allow numbers and empty input (for backspace)

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move focus to the next input if the current one is filled
    if (value && index < otp.length - 1) {
      document.getElementById(`otp-input-${index + 1}`).focus();
    }

    // Move focus to the previous input if the current one is empty (when deleting)
    if (!value && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
    }
  };

  const handlePaste = (e, index) => {
    const pastedData = e.clipboardData.getData('Text');
    const otpArray = pastedData.split('').slice(0, 6); // Only take the first 6 characters if more are pasted

    const newOtp = [...otp];
    otpArray.forEach((char, i) => {
      if (i + index < otp.length) {
        newOtp[i + index] = char; // Fill the OTP with the pasted numbers
      }
    });

    setOtp(newOtp);

    // Move the focus to the next empty input after pasting
    const nextIndex = otpArray.length + index < otp.length ? otpArray.length + index : otp.length - 1;
    document.getElementById(`otp-input-${nextIndex}`).focus();

    // Prevent the default paste behavior to avoid overriding the input
    e.preventDefault();
  };

  const handleBackspace = (e, index) => {
    if (e.key === 'Backspace' && otp[index] === '') {
      if (index > 0) {
        document.getElementById(`otp-input-${index - 1}`).focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');

    try {
      const response = await axios.post('http://localhost:3000/authRoutes/verify-otp', { email, otp: otpCode });

      if (response.status === 200) {
        setIsSuccess(true);
        setMessage(response.data.message);
      }
    } catch (error) {
      setIsSuccess(false);
      if (error.response && error.response.data) {
        setMessage(error.response.data.message);
      } else {
        setMessage('Erreur de connexion');
      }
    }
  };

  return (
    < div className='otpback'>
        <Navbar2 />
    <div className="otp-verification-container">
      <h2 className="otp-title">Vérification OTP</h2>
      <form className="otp-form" onSubmit={handleSubmit}>
        <div className="email-input-container">
          <label className="email-label">Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="email-input-field"
          />
        </div>
        <div className="otp-inputs-container">
          {otp.map((value, index) => (
            <input
              key={index}
              type="text"
              id={`otp-input-${index}`}
              value={value}
              onChange={(e) => handleOtpChange(e, index)}
              onPaste={(e) => handlePaste(e, index)} // Add paste handler here
              onKeyDown={(e) => handleBackspace(e, index)} // Handle backspace
              maxLength="1"
              className="otp-input-field"
              autoFocus={index === 0} // Focus the first input by default
            />
          ))}
        </div>
        <button type="submit" className="submit-button123">Vérifier OTP</button>
      </form>
      {message && (
        <div className={`response-message123 ${isSuccess ? 'success-message123' : 'error-message123'}`}>
          {message}
        </div>
      )}
    </div>
    </div>
  );
};

export default OTPVerification;
