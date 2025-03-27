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
          <SidebarLink to="/techtab" icon={<Users size={20} />} text="menu" location={location} />
          <SidebarLink to="/tablau de board" icon={<Users size={20} />} text="tablau de board" location={location} />
          
          <h2 className="sidebar-title">Travail</h2>
          <SidebarLink to="/checklist" icon={<Settings size={20} />} text="ma checkliste" location={location} />
          <SidebarLink to="/anomalietech" icon={<List size={20} />} text="les anomalies" location={location} />

          <h2 className="sidebar-title">Discussion</h2>
          <SidebarLink to="/chattech" icon={<MessageCircle size={20} />} text="Chat" location={location} />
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
