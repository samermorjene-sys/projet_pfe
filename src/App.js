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
import Checklist from "./components/checklist";
import Chat from "./pages/Chat";
import Listeutilisateur from "./pages/listeutilisateur";
import Anomalie from "./components/anomalies";
import Dashboardadmin from "./pages/AdminDashboard";
import Tadmin from "./components/tadmin";
import Calendar from "./components/calendar";
import Static from "./components/static";
import Notification from "./components/notification";
import Dashboardtech from "./pages/TechnicianDashboard";
import Chattech from "./pages/chattech";
import Anomalietech from "./components/anomalietechnicien";
import Checklisttech from "./components/checklisttechnicien";
import Rapport from "./pages/rapport";
import Chatbota from "./pages/chatbot";
import Connected from "./components/connected";
import Chartadmin from "./components/chartadmin";
import Chatbottech from "./pages/chatbottechnicien";
// Importez votre composant 404
import NotFound from "./components/NotFound";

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
              <Route path="/checklist" element={<Checklist/>} />
              <Route path="/chat" element={<Chat/>} />
              <Route path="/liste" element={<Listeutilisateur/>} />
              <Route path="/anomalie" element={<Anomalie/>} />
              <Route path="/admintab" element={<Dashboardadmin/>} />
              <Route path="/tadmin" element={<Tadmin/>} />
              <Route path="/calendar" element={<Calendar/>} />
              <Route path="/static" element={<Static/>} />
              <Route path="/not" element={<Notification/>} />
              <Route path="/techtab" element={<Dashboardtech/>} />
              <Route path="/chattech" element={<Chattech/>} />
              <Route path="/anomalietech" element={<Anomalietech/>} />
              <Route path="/checklisttech" element={<Checklisttech/>} />
              <Route path="/rapport" element={<Rapport/>} />
              <Route path="/chatbotadmin" element={<Chatbota/>} />
              <Route path="/connected" element={<Connected/>} />
              <Route path="/chartadmin" element={<Chartadmin/>} />
              <Route path="/Chatbottech" element={<Chatbottech/>} />

              {/* Routes protégées */}
              <Route path="/dashboard/administrateur/:id" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
              <Route path="/dashboard/technicien/:id" element={<PrivateRoute><TechnicianDashboard /></PrivateRoute>} />

              {/* Route 404 - IMPORTANT: Doit être la dernière route */}
              <Route path="*" element={<NotFound />} />
          </Routes>
      </Router>
  );
}

export default App;