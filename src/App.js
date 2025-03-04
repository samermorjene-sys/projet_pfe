import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Forgotpassword from "./components/forgotpassword";
import AdminDashboard from "./pages/AdminDashboard";
import TechnicianDashboard from "./pages/TechnicianDashboard";
import OTPverification from "./components/OTPVerification";
import VerifyOTP from "./components/VerifyOTP";
import Resetpassword from "./components/ResetPassword";
import Profile from "./pages/profile";
import UserApproval from "./components/UserApproval";
import Site from "./components/site";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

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
              <Route path="/Profile" element={<Profile />} />
              <Route path="/invitation" element={<UserApproval />} />
              <Route path="/site" element={<Site />} />


                            
                            {/* Route protégée pour le technicien */}
            <Route path="/dashboard/administrateur/:id" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />

        {/* Route protégée pour le technicien */}
            <Route path="/dashboard/technicien/:id" element={<PrivateRoute><TechnicianDashboard /></PrivateRoute>} />
          
           
      

          </Routes>
      </Router>
  );
}

export default App;
