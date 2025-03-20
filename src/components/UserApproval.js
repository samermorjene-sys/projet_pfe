import { useEffect, useState } from "react";
import axios from "axios";
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1";
import './ValidationComptes.css'; // Importation du CSS

const UserApproval = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    axios.get("http://localhost:3000/admin/users/pending")
      .then(response => {
        setUsers(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Erreur:", error);
        setError("Impossible de charger les utilisateurs. Veuillez réessayer plus tard.");
        setLoading(false);
      });
  }, []);

  const handleStatusUpdate = (id, status) => {
    axios.put(`http://localhost:3000/admin/update-status/${id}`, { status })
      .then(() => {
        setUsers(users.filter(user => user._id !== id));
      })
      .catch(error => {
        console.error("Erreur:", error);
        alert(`Erreur lors de la mise à jour du statut: ${error.message}`);
      });
  };

  return (
    <div className="va-container">
      <Navbaracc />
      <div className="va-layout">
        <Sidebarsite />
        <div className="va-content">
          <div className="va-panel">
            <div className="va-panel__header">
              <h2 className="va-panel__title">Validation des Comptes</h2>
            </div>
            
            <div className="va-panel__body">
              {loading ? (
                <div className="va-loader">
                  <div className="va-loader__spinner"></div>
                </div>
              ) : error ? (
                <div className="va-error">{error}</div>
              ) : users.length === 0 ? (
                <div className="va-empty">
                  <svg className="va-empty__icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12zm-1-5a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1zm0-3a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <p className="va-empty__text">Aucun utilisateur en attente de validation</p>
                </div>
              ) : (
                <ul className="va-user-list">
                  {users.map((user) => (
                    <li key={user._id} className="va-user-list__item">
                      <div className="va-user-list__info">
                        <div className="va-user__profile">
                          <div className="va-user__avatar">
                            <svg className="va-user__avatar-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <div className="va-user__details">
                            <h3 className="va-user__name">{user.name} {user.lastname}</h3>
                            <div className="va-user__email">
                              <svg className="va-user__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              <span>{user.email}</span>
                            </div>
                            <div className="va-user__role">
                              <svg className="va-user__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                              </svg>
                              <span>Rôle: {user.role}</span>
                              <span>Site: {user.siteName}</span>
                            </div>
                                              
                          </div>
                        </div>
                      </div>
                      <div className="va-actions">
                        <button
                          onClick={() => handleStatusUpdate(user._id, "accepté")}
                          className="va-btn va-btn--accept"
                        >
                          <svg className="va-btn__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Accepter
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(user._id, "refusé")}
                          className="va-btn va-btn--reject"
                        >
                          <svg className="va-btn__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Refuser
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserApproval;