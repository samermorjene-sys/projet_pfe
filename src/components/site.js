import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FiEdit, FiTrash2, FiBarChart2, FiPlus, FiX, FiUsers, FiMapPin, FiCode } from 'react-icons/fi';
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 
import './SiteManagement.css';

// Hook personnalisé pour la gestion des sites
const useSiteManagement = () => {
  const [sites, setSites] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSites = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/sites');
      setSites(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors de la récupération des sites');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addSite = useCallback(async (siteData) => {
    setIsLoading(true);
    try {
      await axios.post('http://localhost:3000/api/sites/add', siteData);
      await fetchSites();
      return { success: true };
    } catch (err) {
      setError('Erreur lors de l\'ajout du site');
      console.error(err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchSites]);

  const updateSite = useCallback(async (siteId, siteData) => {
    setIsLoading(true);
    try {
      await axios.put(`http://localhost:3000/api/sites/${siteId}`, siteData);
      await fetchSites();
      return { success: true };
    } catch (err) {
      setError('Erreur lors de la mise à jour du site');
      console.error(err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchSites]);

  const deleteSite = useCallback(async (siteId) => {
    setIsLoading(true);
    try {
      await axios.delete(`http://localhost:3000/api/sites/${siteId}`);
      await fetchSites();
      return { success: true };
    } catch (err) {
      setError('Erreur lors de la suppression du site');
      console.error(err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchSites]);

  useEffect(() => {
    fetchSites();
  }, [fetchSites]);

  return {
    sites,
    error,
    isLoading,
    fetchSites,
    addSite,
    updateSite,
    deleteSite,
    clearError: () => setError(null)
  };
};

// Hook personnalisé pour la gestion des modales
const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return {
    isOpen,
    openModal,
    closeModal
  };
};

// Composant Modal réutilisable
const Modal = ({ isOpen, onClose, title, children, actions }) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={(e) => {
      // Fermer le modal uniquement si l'utilisateur clique sur l'overlay et non sur le contenu
      if (e.target === e.currentTarget) onClose();
    }}>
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

// Composant pour le formulaire de site
const SiteForm = ({ site, onChange, isEditing }) => {
  return (
    <div className="site-form">
      <div className="form-group">
        <label htmlFor="name">Nom du site</label>
        <input
          id="name"
          type="text"
          name="name"
          value={site.name}
          onChange={onChange}
          placeholder="Entrez le nom du site"
          autoComplete="off"
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="code">Code</label>
        <input
          id="code"
          type="text"
          name="code"
          value={site.code}
          onChange={onChange}
          placeholder="Entrez le code du site"
          autoComplete="off"
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="localisation">Localisation</label>
        <input
          id="localisation"
          type="text"
          name="localisation"
          value={site.localisation}
          onChange={onChange}
          placeholder="Entrez la localisation du site"
          autoComplete="off"
        />
      </div>
    </div>
  );
};

// Composant pour la carte d'un site
const SiteCard = ({ site, onEdit, onDelete, onStats }) => {
  return (
    <div className="site-card">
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
              onClick={() => onEdit(site)}
              className="edit-btn"
              aria-label="Éditer"
            >
              <FiEdit size={18} />
            </button>
            <button 
              onClick={() => onDelete(site)}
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
          onClick={() => onStats(site)}
          className="stats-btn"
        >
          <FiBarChart2 className="btn-icon" size={18} /> Statistiques
        </button>
      </div>
    </div>
  );
};

// Statistiques du site
const SiteStats = ({ site }) => {
  return (
    <div className="site-stats-content">
      <h4>Informations détaillées</h4>
      
      <div className="stats-grid">
        <div className="site-info-card">
          <h5>Informations générales</h5>
          <ul>
            <li><span>Nom:</span> {site.name}</li>
            <li><span>Code:</span> {site.code}</li>
            <li><span>Localisation:</span> {site.localisation}</li>
          </ul>
        </div>
        
        <div className="site-users-card">
          <h5>Utilisateurs</h5>
          {site.users && site.users.length > 0 ? (
            <ul>
              {site.users.map((user, index) => (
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
  );
};

// Composant principal
const SiteManagement = () => {
  const { sites, error, isLoading, addSite, updateSite, deleteSite, clearError } = useSiteManagement();
  
  // States pour les modales
  const addModal = useModal();
  const editModal = useModal();
  const deleteModal = useModal();
  const statsModal = useModal();
  
  // State pour le site courant
  const [currentSite, setCurrentSite] = useState({
    name: '',
    code: '',
    localisation: ''
  });

  // Gestionnaire de modification du formulaire
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentSite((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Réinitialisation du formulaire
  const resetForm = () => {
    setCurrentSite({
      name: '',
      code: '',
      localisation: ''
    });
  };

  // Actions sur les sites
  const handleAddSite = async () => {
    const result = await addSite(currentSite);
    if (result.success) {
      addModal.closeModal();
      resetForm();
    }
  };

  const handleUpdateSite = async () => {
    const result = await updateSite(currentSite._id, currentSite);
    if (result.success) {
      editModal.closeModal();
    }
  };

  const handleDeleteSite = async () => {
    const result = await deleteSite(currentSite._id);
    if (result.success) {
      deleteModal.closeModal();
    }
  };

  // Handlers pour les modales
  const handleEditClick = (site) => {
    setCurrentSite(site);
    editModal.openModal();
  };

  const handleDeleteClick = (site) => {
    setCurrentSite(site);
    deleteModal.openModal();
  };

  const handleStatsClick = (site) => {
    setCurrentSite(site);
    statsModal.openModal();
  };

  const handleAddClick = () => {
    resetForm();
    addModal.openModal();
  };

  return (
    <div className="site-management-container">
      <Navbaracc />
      <Sidebarsite />      
      <div className="header-section">
        <button 
          onClick={handleAddClick}
          className="add-site-btn"
        >
          <FiPlus className="btn-icon" /> Ajouter un site
        </button>
      </div>
      
      {error && (
        <div className="error-alert">
          <p>{error}</p>
          <button onClick={clearError} className="close-alert">
            <FiX size={18} />
          </button>
        </div>
      )}
      
      {isLoading && (
        <div className="loading-indicator">
          <p>Chargement en cours...</p>
        </div>
      )}
      
      <div className="sites-grid">
        {sites.length > 0 ? (
          sites.map((site) => (
            <SiteCard 
              key={site._id} 
              site={site} 
              onEdit={handleEditClick} 
              onDelete={handleDeleteClick} 
              onStats={handleStatsClick} 
            />
          ))
        ) : (
          <div className="no-sites-placeholder">
            <p>Aucun site trouvé. Cliquez sur "Ajouter un site" pour commencer.</p>
            <button 
              onClick={handleAddClick}
              className="add-site-secondary-btn"
            >
              <FiPlus /> Ajouter un site
            </button>
          </div>
        )}
      </div>
      
      {/* Add Site Modal */}
      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.closeModal}
        title="Ajouter un nouveau site"
        actions={
          <>
            <button 
              onClick={addModal.closeModal}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={handleAddSite}
              className="confirm-btn"
              disabled={!currentSite.name || !currentSite.code}
            >
              Ajouter
            </button>
          </>
        }
      >
        <SiteForm 
          site={currentSite} 
          onChange={handleInputChange} 
          isEditing={false}
        />
      </Modal>
      
      {/* Edit Site Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.closeModal}
        title="Modifier le site"
        actions={
          <>
            <button 
              onClick={editModal.closeModal}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={handleUpdateSite}
              className="confirm-btn"
              disabled={!currentSite.name || !currentSite.code}
            >
              Mettre à jour
            </button>
          </>
        }
      >
        <SiteForm 
          site={currentSite} 
          onChange={handleInputChange} 
          isEditing={true}
        />
      </Modal>
      
      {/* Delete Site Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.closeModal}
        title="Confirmer la suppression"
        actions={
          <>
            <button 
              onClick={deleteModal.closeModal}
              className="cancel-btn"
            >
              Annuler
            </button>
            <button 
              onClick={handleDeleteSite}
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
        isOpen={statsModal.isOpen}
        onClose={statsModal.closeModal}
        title={`Statistiques du site: ${currentSite.name}`}
        actions={
          <button 
            onClick={statsModal.closeModal}
            className="confirm-btn"
          >
            Fermer
          </button>
        }
      >
        <SiteStats site={currentSite} />
      </Modal>
    </div>
  );
};

export default SiteManagement;