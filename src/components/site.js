import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiEdit, FiTrash2, FiBarChart2, FiPlus, FiX, FiUsers, FiMapPin, FiCode } from 'react-icons/fi';
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 
import './SiteManagement.css'; // Import the CSS file

const SiteManagement = () => {
  const [sites, setSites] = useState([]);
  const [error, setError] = useState(null);

  // States for modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  
  // State for current site being edited/deleted
  const [currentSite, setCurrentSite] = useState({
    name: '',
    code: '',
    localisation: ''
  });

  // Fetch sites
  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/sites');
      setSites(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors de la récupération des sites');
      console.error(err);
    }
  };

  // Form input handling
  const handleInputChange = (e) => {
    setCurrentSite({
      ...currentSite,
      [e.target.name]: e.target.value
    });
  };

  // CRUD Actions
  const addSite = async () => {
    try {
      await axios.post('http://localhost:3000/api/sites/add', currentSite);
      fetchSites();
      setShowAddModal(false);
      setCurrentSite({ name: '', code: '', localisation: '' });
    } catch (err) {
      setError('Erreur lors de l\'ajout du site');
      console.error(err);
    }
  };

  const updateSite = async () => {
    try {
      await axios.put(`http://localhost:3000/api/sites/${currentSite._id}`, currentSite);
      fetchSites();
      setShowEditModal(false);
    } catch (err) {
      setError('Erreur lors de la mise à jour du site');
      console.error(err);
    }
  };

  const deleteSite = async () => {
    try {
      await axios.delete(`http://localhost:3000/api/sites/${currentSite._id}`);
      fetchSites();
      setShowDeleteModal(false);
    } catch (err) {
      setError('Erreur lors de la suppression du site');
      console.error(err);
    }
  };

  // Modal handlers
  const handleEditClick = (site) => {
    setCurrentSite(site);
    setShowEditModal(true);
  };

  const handleDeleteClick = (site) => {
    setCurrentSite(site);
    setShowDeleteModal(true);
  };

  const handleStatsClick = (site) => {
    setCurrentSite(site);
    setShowStatsModal(true);
  };

  // Reusable Modal Component
  const Modal = ({ show, onClose, title, children, actions }) => {
    if (!show) return null;
    
    return (
      <div className="modal-overlay">
        <div className="modal-container">
          <div className="modal-header">
            <h3>{title}</h3>
            <button onClick={onClose} className="modal-close-btn">
              <FiX size={24} />
            </button>
          </div>
          
          <div className="modal-content">
            {children}
          </div>
          
          <div className="modal-footer">
            {actions}
          </div>
        </div>
      </div>
    );
  };

  // Site Form Component
  const SiteForm = () => (
    <div className="site-form">
      <div className="form-group">
        <label htmlFor="name">Nom du site</label>
        <input
          id="name"
          type="text"
          name="name"
          value={currentSite.name}
          onChange={handleInputChange}
          placeholder="Entrez le nom du site"
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="code">Code</label>
        <input
          id="code"
          type="text"
          name="code"
          value={currentSite.code}
          onChange={handleInputChange}
          placeholder="Entrez le code du site"
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="localisation">Localisation</label>
        <input
          id="localisation"
          type="text"
          name="localisation"
          value={currentSite.localisation}
          onChange={handleInputChange}
          placeholder="Entrez la localisation du site"
        />
      </div>
    </div>
  );

  return (
    <div className="site-management-container">
      <Navbaracc />
      <Sidebarsite />      
      <div className="header-section">
          <button 
          onClick={() => {
            setCurrentSite({ name: '', code: '', localisation: '' });
            setShowAddModal(true);
          }}
          className="add-site-btn"
        >
          <FiPlus className="btn-icon" /> Ajouter un site
        </button>
      </div>
      
      {error && (
        <div className="error-alert">
          <p>{error}</p>
        </div>
      )}
      
      <div className="sites-grid">
        {sites.length > 0 ? (
          sites.map((site) => (
            <div key={site._id} className="site-card">
              <div className="site-card-header">
                <h2>{site.name}</h2>
              </div>
              
              <div className="site-card-content">
                <div className="site-code">
                  <FiCode className="icon" size={18} />
                  <p>Code: <span>{site.code}</span></p>
                </div>
                
                <div className="site-location">
                  <FiMapPin className="icon location-icon" size={18} />
                  <p>
                    <span>Localisation:</span> {site.localisation}
                  </p>
                </div>
                
                <div className="site-users-actions">
                  <div className="users-count">
                    <FiUsers className="icon" size={20} />
                    <span>
                      {site.users && site.users.length > 0 ? site.users.length : '0'} Utilisateurs
                    </span>
                  </div>
                  <div className="site-actions">
                    <button 
                      onClick={() => handleEditClick(site)}
                      className="edit-btn"
                      aria-label="Éditer"
                    >
                      <FiEdit size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(site)}
                      className="delete-btn"
                      aria-label="Supprimer"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="site-stats-section">
                <button 
                  onClick={() => handleStatsClick(site)}
                  className="stats-btn"
                >
                  <FiBarChart2 className="btn-icon" size={18} /> Statistiques
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-sites-placeholder">
            <p>Aucun site trouvé. Cliquez sur "Ajouter un site" pour commencer.</p>
            <button 
              onClick={() => {
                setCurrentSite({ name: '', code: '', localisation: '' });
                setShowAddModal(true);
              }}
              className="add-site-secondary-btn"
            >
              <FiPlus /> Ajouter un site
            </button>
          </div>
        )}
      </div>
      
      {/* Add Site Modal */}
      <Modal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Ajouter un nouveau site"
        actions={
          <>
            <button 
              onClick={() => setShowAddModal(false)}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={addSite}
              className="confirm-btn"
            >
              Ajouter
            </button>
          </>
        }
      >
        <SiteForm />
      </Modal>
      
      {/* Edit Site Modal */}
      <Modal
        show={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Modifier le site"
        actions={
          <>
            <button 
              onClick={() => setShowEditModal(false)}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={updateSite}
              className="confirm-btn"
            >
              Mettre à jour
            </button>
          </>
        }
      >
        <SiteForm />
      </Modal>
      
      {/* Delete Site Modal */}
      <Modal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Confirmer la suppression"
        actions={
          <>
            <button 
              onClick={() => setShowDeleteModal(false)}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={deleteSite}
              className="delete-btn"
            >
              Supprimer
            </button>
          </>
        }
      >
        <div className="delete-confirmation">
          <div className="delete-warning">
            <p>
              Êtes-vous sûr de vouloir supprimer le site <span className="site-name">{currentSite.name}</span> ?
              Cette action est irréversible.
            </p>
          </div>
        </div>
      </Modal>
      
      {/* Stats Modal */}
      <Modal
        show={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        title={`Statistiques du site: ${currentSite.name}`}
        actions={
          <button 
            onClick={() => setShowStatsModal(false)}
            className="confirm-btn"
          >
            Fermer
          </button>
        }
      >
        <div className="site-stats-content">
          <h4>Informations détaillées</h4>
          
          <div className="stats-grid">
            <div className="site-info-card">
              <h5>Informations générales</h5>
              <ul>
                <li><span>Nom:</span> {currentSite.name}</li>
                <li><span>Code:</span> {currentSite.code}</li>
                <li><span>Localisation:</span> {currentSite.localisation}</li>
              </ul>
            </div>
            
            <div className="site-users-card">
              <h5>Utilisateurs</h5>
              {currentSite.users && currentSite.users.length > 0 ? (
                <ul>
                  {currentSite.users.map((user, index) => (
                    <li key={index}>
                      {user.name} {user.lastname} ({user.email})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-users">Aucun utilisateur associé à ce site.</p>
              )}
            </div>
          </div>
          
          <div className="stats-placeholder">
            <p>Des statistiques plus détaillées pourraient être ajoutées ici selon vos besoins spécifiques</p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SiteManagement;