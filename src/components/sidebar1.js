import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Users, MessageCircle, List, Settings} from "lucide-react";
import "./sidebar1.css";


export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [darkMode] = useState(() => localStorage.getItem("darkMode") === "true");
  const location = useLocation();

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  return (
    <>
      {/* Bouton menu */}
      <button onClick={() => setIsOpen(!isOpen)} className="menu-button">
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <div className={`sidebar-container ${isOpen ? "open" : ""}`}>
        <div className="sidebar-menu">
          <h2 className="sidebar-title">Menu principal</h2>
          <SidebarLink to="/invitation" icon={<Users size={20} />} text="Invitations" location={location} />
          <SidebarLink to="/users" icon={<Users size={20} />} text="Utilisateurs" location={location} />
          <SidebarLink to="/site" icon={<Settings size={20} />} text="Site" location={location} />

          <h2 className="sidebar-title">Travail</h2>
          <SidebarLink to="/checklists" icon={<List size={20} />} text="Listes de contrôle" location={location} />
          <SidebarLink to="/anomalies" icon={<List size={20} />} text="Listes d'anomalies" location={location} />

          <h2 className="sidebar-title">Discussion</h2>
          <SidebarLink to="/chat" icon={<MessageCircle size={20} />} text="Chat" location={location} />
          <SidebarLink to="/Chatbot" icon={<MessageCircle size={20} />} text="ChatTech" location={location} />
           

        </div>
      </div>
    </>
  );
}

function SidebarLink({ to, text, icon, location }) {
  return (
    <Link to={to} className={`sidebar-item ${location.pathname === to ? "active" : ""}`}>
      {icon && <span>{icon}</span>}
      {text}
    </Link>
  );
}
