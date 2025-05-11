import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Users, MessageCircle, List, Settings,LogOut} from "lucide-react";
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
          <SidebarLink to="/admintab" icon={<Users size={20} />} text="Page d'Accueil" location={location} />
          <SidebarLink to="/invitation" icon={<Users size={20} />} text="Invitations" location={location} />
          <SidebarLink to="/liste" icon={<Users size={20} />} text="Utilisateurs" location={location} />
          <SidebarLink to="/site" icon={<Settings size={20} />} text="Site" location={location} />

          <h2 className="sidebar-title">Travail</h2>
          <SidebarLink to="/checklist" icon={<List size={20} />} text="Listes de contrôle" location={location} />
          <SidebarLink to="/anomalie" icon={<List size={20} />} text="Listes d'anomalies" location={location} />
          <SidebarLink to="/rapport" icon={<List size={20} />} text="rapport" location={location} />

          <h2 className="sidebar-title">Discussion</h2>
          < SidebarLink to="/chat" icon={<MessageCircle size={20} />}  text="Chat" location={location} />

          <Link to="/chatbotadmin" className="bb">
        <svg height="24" width="24" fill="#FFFFFF" viewBox="0 0 24 24" data-name="Layer 1" id="Layer_1" className="sparkle">
          <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z"></path>
        </svg>

        <span className="text">ChatTech</span>
      </Link>
          < SidebarLink to="/chat" icon={<LogOut size={20} className="text-red-500" />} text="Déconnexion" location={location} />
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
