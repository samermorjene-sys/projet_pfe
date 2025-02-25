import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Forgotpassword from "./components/forgotpassword";
import AdminDashboard from "./pages/AdminDashboard";
import TechnicianDashboard from "./pages/TechnicianDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import OTPverification from "./components/OTPVerification";
import VerifyOTP from "./components/VerifyOTP";
import Resetpassword from "./components/ResetPassword";



function App() {
  return (
      <Router>
          <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgotpassword" element={<Forgotpassword />} />
              <Route path="/otp-verification" element={<OTPverification />} />
              <Route path="/verify-otpp" element={<VerifyOTP />} />
              <Route path="/reset-password" element={<Resetpassword />} />
              
                            {/* Route protégée pour le technicien */}
              <Route element={<ProtectedRoute roleRequired="administrateur" />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          
        </Route>

        {/* Route protégée pour le technicien */}
        <Route element={<ProtectedRoute roleRequired="technicien" />}>
          <Route path="/technician-dashboard" element={<TechnicianDashboard />} />
        </Route>
      

          </Routes>
      </Router>
  );
}

export default App;
