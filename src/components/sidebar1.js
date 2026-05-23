import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Users, MessageCircle, List, Settings, LogOut } from "lucide-react";
import "./sidebar1.css";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [darkMode] = useState(() => localStorage.getItem("darkMode") === "true");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // Fonction de déconnexion
  const handleLogout = () => {
    // Supprimer les données d'authentification du localStorage
    localStorage.removeItem("authToken");
    localStorage.removeItem("userInfo");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userPreferences");
    
    // Fermer le modal
    setShowLogoutModal(false);
    
    // Rediriger vers la page de connexion
    navigate("/login");
    
    // Message de confirmation (optionnel)
    console.log("Utilisateur déconnecté avec succès");
  };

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
          <SidebarLink to="/chat" icon={<MessageCircle size={20} />} text="Chat" location={location} />

          <Link to="/chatbotadmin" className="bb">
            <svg height="24" width="24" fill="#FFFFFF" viewBox="0 0 24 24" data-name="Layer 1" id="Layer_1" className="sparkle">
              <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z"></path>
            </svg>
            <span className="text">ChatTech</span>
          </Link>

          {/* Bouton de déconnexion */}
          <button 
            onClick={() => setShowLogoutModal(true)}
            className="sidebar-item logout-button flex items-center gap-2 w-full text-left p-3 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
          >
            <LogOut size={20} className="text-red-500" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Modal de confirmation de déconnexion */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Confirmer la déconnexion
              </h3>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Contenu */}
            <div className="mb-6">
              <p className="text-gray-600">
                Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez vous reconnecter pour accéder à votre compte.
              </p>
            </div>

            {/* Boutons d'action */}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                Annuler
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
              >
                <LogOut size={16} />
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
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