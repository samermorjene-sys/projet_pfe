import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './liteutilisateur.css'; // Importer le fichier CSS
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [sites, setSites] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    lastname: '',
    matricule: '',
    site: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState({ type: '', message: '' });
  
  // Récupérer les utilisateurs et les sites au chargement
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = sessionStorage.getItem("token");
  
        const [usersResponse, sitesResponse] = await Promise.all([
          fetch("http://localhost:3000/api/liste", {
            headers: {
              Authorization: token,
            },
          }),
          fetch("http://localhost:3000/api/sites", {
            headers: {
              Authorization: token,
            },
          }),
        ]);
  
        if (!usersResponse.ok || !sitesResponse.ok) {
          throw new Error("Erreur lors du chargement des données");
        }
  
        const usersData = await usersResponse.json();
        const sitesData = await sitesResponse.json();
  
        setUsers(usersData);
        setSites(sitesData);
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        showNotification("error", "Erreur lors du chargement des données");
      }
    };
  
    fetchData();
  }, []);
  

  // Fonction pour obtenir le nom du site à partir de son ID
  const getSiteName = (siteId) => {
    const site = sites.find(site => site._id === siteId);
    return site ? site.name : 'Site inconnu';
  };

  // Fonction pour afficher les notifications
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 4000);
  };

  // Gérer les changements de formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Effacer l'erreur pour ce champ dès que l'utilisateur commence à le modifier
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null
      });
    }
  };

  // Valider le formulaire
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = "Le nom est requis";
    if (!formData.lastname.trim()) newErrors.lastname = "Le prénom est requis";
    if (!/^\d{5}$/.test(formData.matricule)) newErrors.matricule = "Le matricule doit être composé de 5 chiffres";
    if (!formData.site) newErrors.site = "Veuillez sélectionner un site";
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = "Email invalide";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Ouvrir le formulaire de modification
  const handleEditClick = (user) => {
    setIsEditing(true);
    setSelectedUser(user);
    setFormData({
      name: user.name,
      lastname: user.lastname,
      matricule: user.matricule,
      site: user.site,
      email: user.email
    });
    setErrors({});
  };

  // Soumettre le formulaire de modification
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Veuillez corriger les erreurs dans le formulaire');
      return;
    }
    
    try {
      const response = await axios.put(`http://localhost:3000/api/liste/update/${selectedUser._id}`, formData);
      
      // Mettre à jour la liste des utilisateurs
      setUsers(users.map(user => 
        user._id === selectedUser._id ? response.data.user : user
      ));
      
      // Réinitialiser le formulaire
      setIsEditing(false);
      setSelectedUser(null);
      setFormData({
        name: '',
        lastname: '',
        matricule: '',
        site: '',
        email: ''
      });
      
      // Afficher un message de succès
      showNotification('success', 'Utilisateur modifié avec succès');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      if (error.response && error.response.data) {
        showNotification('error', error.response.data.message || 'Une erreur est survenue lors de la modification');
      } else {
        showNotification('error', 'Une erreur est survenue lors de la modification');
      }
    }
  };

  // Supprimer un utilisateur
  const handleDelete = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await axios.delete(`http://localhost:3000/api/liste/${userId}`);
        
        // Mettre à jour la liste des utilisateurs
        setUsers(users.filter(user => user._id !== userId));
        
        // Afficher un message de succès
        showNotification('success', 'Utilisateur supprimé avec succès');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showNotification('error', 'Une erreur est survenue lors de la suppression');
      }
    }
  };

  // Classes conditionnelles pour les champs de formulaire
  const getInputClassName = (fieldName) => {
    return `form-input ${errors[fieldName] ? 'form-input-error' : ''}`;
  };

  return (
    <div className="user-management">
        <Navbaracc />
      <Sidebarsite />
      
      {/* Notification */}
      {notification.message && (
        <div className={`notification ${notification.type === 'success' ? 'notification-success' : 'notification-error'}`}>
          <div className="notification-content">
            <div className="notification-icon">
              {notification.type === 'success' ? (
                <svg className="icon-success" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="icon-error" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="notification-message">
              <p>{notification.message}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Contenu principal */}
      <main className="main-contentt">
        {/* Formulaire de modification */}
        {isEditing && (
          <div className="edit-form-container">
            <h2 className="form-title">Modifier l'utilisateur</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nom</label>
                  <div className="input-container">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={getInputClassName('name')}
                    />
                    {errors.name && (
                      <div className="input-error-icon">
                        <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {errors.name && <p className="error-message">{errors.name}</p>}
                </div>
                
                <div className="form-group">
                  <label className="form-label">Prénom</label>
                  <div className="input-container">
                    <input
                      type="text"
                      name="lastname"
                      value={formData.lastname}
                      onChange={handleChange}
                      className={getInputClassName('lastname')}
                    />
                    {errors.lastname && (
                      <div className="input-error-icon">
                        <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {errors.lastname && <p className="error-message">{errors.lastname}</p>}
                </div>
                
                <div className="form-group">
                  <label className="form-label">Matricule</label>
                  <div className="input-container">
                    <input
                      type="text"
                      name="matricule"
                      value={formData.matricule}
                      onChange={handleChange}
                      className={getInputClassName('matricule')}
                    />
                    {errors.matricule && (
                      <div className="input-error-icon">
                        <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {errors.matricule && <p className="error-message">{errors.matricule}</p>}
                </div>
                
                <div className="form-group">
                  <label className="form-label">Site</label>
                  <div className="input-container">
                    <select
                      name="site"
                      value={formData.site}
                      onChange={handleChange}
                      className={getInputClassName('site')}
                    >
                      <option value="">Sélectionner un site</option>
                      {sites.map(site => (
                        <option key={site._id} value={site._id}>{site.name}</option>
                      ))}
                    </select>
                    {errors.site && (
                      <div className="input-error-icon">
                        <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {errors.site && <p className="error-message">{errors.site}</p>}
                </div>
                
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <div className="input-container">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={getInputClassName('email')}
                    />
                    {errors.email && (
                      <div className="input-error-icon">
                        <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {errors.email && <p className="error-message">{errors.email}</p>}
                </div>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setSelectedUser(null);
                    setErrors({});
                  }}
                  className="btn btn-cancel"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-save"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* Liste des utilisateurs */}
        <div className="users-table-container">
          <div className="table-header">
            <h2 className="table-title">
              <svg className="user-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
              Liste des utilisateurs
            </h2>
          </div>
          
          {users.length === 0 ? (
            <div className="empty-container">
              <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 20a8 8 0 110-16 8 8 0 010 16z" />
              </svg>
              <p className="empty-text">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Nom & Prénom</th>
                    <th>Matricule</th>
                    <th>Site</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} className="table-row">
                      <td className="user-name">{user.name} {user.lastname}</td>
                      <td className="user-matricule">{user.matricule}</td>
                      <td className="user-site">{getSiteName(user.site)}</td>
                      <td className="user-email">{user.email}</td>
                      <td className="user-actions">
                        <div className="actions-container">
                          <button
                            onClick={() => handleEditClick(user)}
                            className="btn-edit"
                          >
                            <svg className="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDelete(user._id)}
                            className="btn-delete"
                          >
                            <svg className="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserManagement;