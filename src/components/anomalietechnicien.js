import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, Edit2, MessageCircle, AlertTriangle, CheckCircle, Clock, X, Image, Send } from 'lucide-react';
import './anomalie.css';
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar2"; 

const AnomaliesPagee = () => {
  // State variables
  const [anomalies, setAnomalies] = useState([]);
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false); // Changement ici: modal au lieu de form
  const [isEditing, setIsEditing] = useState(false);
  const [checklists, setChecklists] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'moyenne',
    status: 'en attente',
    dueDate: '',
    checklistId: ''
  });
  
  // Comment form data
  const [commentData, setCommentData] = useState({
    comment: '',
    image: null
  });
  
  // Preview of selected image
  const [imagePreview, setImagePreview] = useState(null);
  
  // Get token from session storage
  const token = sessionStorage.getItem('token');
  
  // Priority styles mapping
  const priorityStyles = {
    'faible': 'priority-faible',
    'moyenne': 'priority-moyenne',
    'haute': 'priority-haute'
  };
  
  // Status icons and styles mapping
  const statusInfo = {
    'en attente': {
      icon: <Clock className="status-icon" />,
      className: 'status-pending'
    },
    'en cours': {
      icon: <AlertTriangle className="status-icon" />,
      className: 'status-in-progress'
    },
    'terminée': {
      icon: <CheckCircle className="status-icon" />,
      className: 'status-completed'
    }
  };

  // Headers for API requests
  const headers = {
    'Authorization': token,
    'Content-Type': 'application/json'
  };

  // Fetch all anomalies
  const fetchAnomalies = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/anomalies/myanomalie', {
        method: 'GET',
        headers
      });
      
      if (!response.ok) throw new Error('Erreur lors de la récupération des anomalies');
      
      const data = await response.json();
      setAnomalies(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Fetch all checklists
  const fetchChecklists = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/checklists', {
        method: 'GET',
        headers
      });
      
      if (!response.ok) throw new Error('Erreur lors de la récupération des checklists');
      
      const data = await response.json();
      setChecklists(data);
    } catch (err) {
      console.error('Erreur lors du chargement des checklists:', err);
    }
  };

  // Fetch comments for a specific anomaly
  const fetchComments = async (anomalyId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/anomalies/${anomalyId}/comments`, {
        method: 'GET',
        headers
      });
      
      if (!response.ok) throw new Error('Erreur lors de la récupération des commentaires');
      
      const data = await response.json();
      setComments(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Select an anomaly to view details
  const handleSelectAnomaly = async (anomaly) => {
    setSelectedAnomaly(anomaly);
    await fetchComments(anomaly._id);
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle comment form input changes
  const handleCommentInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image' && files && files[0]) {
      setCommentData({
        ...commentData,
        image: files[0]
      });
      
      // Create a preview for the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(files[0]);
    } else {
      setCommentData({
        ...commentData,
        [name]: value
      });
    }
  };

  // Create a new anomaly
  const handleCreateAnomaly = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/api/anomalies', {
        method: 'POST',
        headers,
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Erreur lors de la création de l\'anomalie');
      
      await fetchAnomalies();
      setShowForm(false);
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  // Update an existing anomaly
  const handleUpdateAnomaly = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:3000/api/anomalies/${selectedAnomaly._id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Erreur lors de la mise à jour de l\'anomalie');
      
      await fetchAnomalies();
      setShowForm(false);
      setIsEditing(false);
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete an anomaly
  const handleDeleteAnomaly = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette anomalie ?')) return;
    
    try {
      const response = await fetch(`http://localhost:3000/api/anomalies/${id}`, {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) throw new Error('Erreur lors de la suppression de l\'anomalie');
      
      await fetchAnomalies();
      if (selectedAnomaly && selectedAnomaly._id === id) {
        setSelectedAnomaly(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Add a comment to an anomaly
  const handleAddComment = async (e) => {
    e.preventDefault();
    try {
      const formDataObj = new FormData();
      formDataObj.append('comment', commentData.comment);
      if (commentData.image) {
        formDataObj.append('image', commentData.image);
      }
      
      const response = await fetch(`http://localhost:3000/api/anomalies/${selectedAnomaly._id}/comment`, {
        method: 'POST',
        headers: {
          'Authorization': token
        },
        body: formDataObj
      });
      
      if (!response.ok) throw new Error('Erreur lors de l\'ajout du commentaire');
      
      await fetchComments(selectedAnomaly._id);
      setShowCommentModal(false); // Fermer le popup modal
      setCommentData({ comment: '', image: null });
      setImagePreview(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Reset form fields
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'moyenne',
      status: 'en attente',
      dueDate: '',
      checklistId: ''
    });
  };

  // Reset comment form
  const resetCommentForm = () => {
    setCommentData({
      comment: '',
      image: null
    });
    setImagePreview(null);
  };

  // Edit an anomaly
  const handleEditClick = (anomaly) => {
    setFormData({
      title: anomaly.title,
      description: anomaly.description,
      priority: anomaly.priority,
      status: anomaly.status,
      dueDate: anomaly.dueDate ? new Date(anomaly.dueDate).toISOString().substring(0, 10) : '',
      checklistId: anomaly.checklist ? anomaly.checklist._id : ''
    });
    setIsEditing(true);
    setShowForm(true);
  };

  // Open comment modal
  const openCommentModal = () => {
    resetCommentForm();
    setShowCommentModal(true);
  };

  // Close comment modal
  const closeCommentModal = () => {
    setShowCommentModal(false);
    resetCommentForm();
  };

  // Cancel image upload
  const handleCancelImage = () => {
    setCommentData({
      ...commentData,
      image: null
    });
    setImagePreview(null);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Non défini';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Filter anomalies by status and search term
  const filteredAnomalies = anomalies
    .filter(anomaly => filterStatus === 'all' || anomaly.status === filterStatus)
    .filter(anomaly => 
      anomaly.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      anomaly.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Load anomalies and checklists on component mount
  useEffect(() => {
    fetchAnomalies();
    fetchChecklists();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="anomalies-page">
       <Navbaracc />
       <Sidebarsite />
      <div className="containeranomalie">
        <div className="page-headeranomalie">
          <h1>Liste des Anomalies</h1>
          <button
            onClick={() => {
              setIsEditing(false);
              resetForm();
              setShowForm(true);
            }}
            className="btn-primary"
          >
            <PlusCircle className="icon" />
            Nouvelle Anomalie
          </button>
        </div>

        {error && (
          <div className="error-alert">
            <AlertTriangle className="error-icon" />
            <div>
              <p className="error-title">Erreur</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Search and filters */}
        <div className="search-filter-containera">
          <div className="search-filter-wrappera">
            <div className="search-containera">
              <div className="search-icon-wrappera">
                <svg className="search-icona" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                  <path stroke="currentColora" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"/>
                </svg>
              </div>
              <input 
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-inputa" 
                placeholder="Rechercher une anomalie..." 
              />
            </div>
            <div className="filter-containera">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-selecta"
              >
                <option value="all">Tous les statuts</option>
                <option value="en attente">En attente</option>
                <option value="en cours">En cours</option>
                <option value="terminée">Terminée</option>
              </select>
            </div>
          </div>
        </div>

        <div className="main-contenta">
          {/* List of anomalies */}
          <div className="anomalies-list-container">
            <div className="anomalies-list-header">
              <h2>Liste des Anomalies</h2>
            </div>
            
            <div className="anomalies-list">
              {filteredAnomalies.length === 0 ? (
                <div className="no-anomalies">
                  <AlertTriangle className="empty-icon" />
                  <p>Aucune anomalie trouvée</p>
                  {searchTerm && <p className="search-hint">Essayez avec d'autres termes de recherche</p>}
                </div>
              ) : (
                filteredAnomalies.map((anomaly) => (
                  <div
                    key={anomaly._id}
                    className={`anomaly-item ${
                      selectedAnomaly && selectedAnomaly._id === anomaly._id ? 'anomaly-item-selected' : ''
                    }`}
                    onClick={() => handleSelectAnomaly(anomaly)}
                  >
                    <div className="anomaly-header">
                      <div className="anomaly-title-container">
                        <h3 className="anomaly-title">{anomaly.title}</h3>
                        <p className="anomaly-description">{anomaly.description}</p>
                      </div>
                      <div className="anomaly-badges">
                        <span className={`badge ${priorityStyles[anomaly.priority]}`}>
                          {anomaly.priority}
                        </span>
                        <div className={`badge ${statusInfo[anomaly.status].className}`}>
                          {statusInfo[anomaly.status].icon}
                          <span>{anomaly.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="anomaly-footer">
                      <span className="date-info">
                        <Clock className="date-icon" />
                        {formatDate(anomaly.createdAt)}
                      </span>
                      {anomaly.dueDate && (
                        <span className="due-date">
                          <Clock className="date-icon" />
                          {formatDate(anomaly.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Details and comments */}
          <div className="details-container">
            {selectedAnomaly ? (
              <div className="anomaly-details">
                {/* Anomaly details */}
                <div className="details-header">
                  <div className="title-actions">
                    <h2 className="detail-title">{selectedAnomaly.title}</h2>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEditClick(selectedAnomaly)}
                        className="action-button edit-button"
                        aria-label="Modifier"
                      >
                        <Edit2 className="action-icon" />
                      </button>
                      <button
                        onClick={() => handleDeleteAnomaly(selectedAnomaly._id)}
                        className="action-button delete-button"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </div>
                  </div>

                  <div className="detail-badges">
                    <span className={`detail-badge ${priorityStyles[selectedAnomaly.priority]}`}>
                      Priorité: {selectedAnomaly.priority}
                    </span>
                    <span className={`detail-badge ${statusInfo[selectedAnomaly.status].className}`}>
                      {statusInfo[selectedAnomaly.status].icon}
                      <span className="badge-label">Statut: {selectedAnomaly.status}</span>
                    </span>
                    {selectedAnomaly.dueDate && (
                      <span className="detail-badge due-date-badge">
                        <Clock className="badge-icon" />
                        Échéance: {formatDate(selectedAnomaly.dueDate)}
                      </span>
                    )}
                  </div>

                  <div className="description-container">
                    <h3 className="description-title">Description:</h3>
                    <p className="description-text">{selectedAnomaly.description}</p>
                  </div>

                  <div className="metadata-grid">
                    <div className="metadata-box">
                      <p className="metadata-text">Créé par: <span className="metadata-value">{selectedAnomaly.createdBy?.name} {selectedAnomaly.createdBy?.lastname}</span></p>
                      <p className="metadata-text">Créé le: <span className="metadata-value">{formatDate(selectedAnomaly.createdAt)}</span></p>
                    </div>
                    <div className="metadata-box">
                      {selectedAnomaly.updatedAt && (
                        <p className="metadata-text">Mis à jour le: <span className="metadata-value">{formatDate(selectedAnomaly.updatedAt)}</span></p>
                      )}
                      {selectedAnomaly.checklist && (
                        <p className="metadata-text">Checklist: <span className="metadata-value">{selectedAnomaly.checklist.title}</span></p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Comments section */}
                <div className="comments-section">
                  <div className="comments-header">
                    <h3 className="comments-title">Commentaires ({comments.length})</h3>
                    <button
                      onClick={openCommentModal} // Utiliser la nouvelle fonction pour ouvrir le modal
                      className="comment-button"
                    >
                      <MessageCircle className="comment-icon" />
                      Ajouter un commentaire
                    </button>
                  </div>

                  {/* Comments list */}
                  <div className="comments-list">
                    {comments.length === 0 ? (
                      <div className="no-comments">
                        <MessageCircle className="no-comments-icon" />
                        <p>Aucun commentaire pour le moment</p>
                      </div>
                    ) : (
                      comments.map((comment) => (
                        <div key={comment._id} className="comment-item">
                          <div className="comment-header">
                            <div className="comment-author">
                              <div className="author-avatar">
                                {comment.createdBy?.name?.charAt(0) || 'U'}
                              </div>
                              {comment.createdBy?.name} {comment.createdBy?.lastname}
                            </div>
                            <div className="comment-date">
                              {formatDate(comment.createdAt)}
                            </div>
                          </div>
                          <p className="comment-text">{comment.comment}</p>
                          {comment.image && (
                            <div className="comment-image-container">
                              <img
                                src={comment.image}
                                alt="Pièce jointe"
                                className="comment-image"
                              />
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-details">
                <div className="empty-icon-container">
                  <AlertTriangle className="big-icon" />
                </div>
                <h3 className="empty-title">Aucune anomalie sélectionnée</h3>
                <p className="empty-message">Sélectionnez une anomalie dans la liste pour afficher ses détails</p>
                {filteredAnomalies.length === 0 && (
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      resetForm();
                      setShowForm(true);
                    }}
                    className="create-button"
                  >
                    <PlusCircle className="create-icon" />
                    Créer une anomalie
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Anomaly form modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2 className="modal-title">
                {isEditing ? 'Modifier l\'anomalie' : 'Nouvelle anomalie'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="close-button"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="close-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={isEditing ? handleUpdateAnomaly : handleCreateAnomaly} className="anomaly-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="title" className="form-label">
                    Titre
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="checklistId" className="form-label">
                    Checklist associée
                  </label>
                  <select
                    id="checklistId"
                    name="checklistId"
                    value={formData.checklistId}
                    onChange={handleInputChange}
                    className="form-select"
                    required
                  >
                    <option value="">Sélectionner une checklist</option>
                    {checklists.map((checklist) => (
 <option key={checklist._id} value={checklist._id}>{checklist.title}</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="priority" className="form-label">
                    Priorité
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="faible">Faible</option>
                    <option value="moyenne">Moyenne</option>
                    <option value="haute">Haute</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="status" className="form-label">
                    Statut
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="en attente">En attente</option>
                    <option value="en cours">En cours</option>
                    <option value="terminée">Terminée</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="dueDate" className="form-label">
                    Date d'échéance
                  </label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>
              </div>
              
              <div className="description-field">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  className="form-textarea"
                  required
                ></textarea>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="cancel-form-button"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="submit-form-button"
                >
                  {isEditing ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comment modal popup */}
      {showCommentModal && (
        <div className="modal-overlay">
          <div className="modal-container comment-modal">
            <div className="modal-header">
              <h2 className="modal-title">Ajouter un commentaire</h2>
              <button
                onClick={closeCommentModal}
                className="close-button"
              >
                <X className="close-icon" />
              </button>
            </div>
            
            <form onSubmit={handleAddComment} className="comment-form">
              <div className="comment-input-container">
                <label htmlFor="comment" className="form-label">Commentaire</label>
                <textarea
                  id="comment"
                  name="comment"
                  value={commentData.comment}
                  onChange={handleCommentInputChange}
                  rows="4"
                  className="comment-textarea"
                  placeholder="Rédigez votre commentaire ici..."
                  required
                ></textarea>
              </div>
              
              {!imagePreview ? (
                <div className="image-upload-container">
                  <label 
                    htmlFor="image" 
                    className="image-upload-label"
                  >
                    <Image className="upload-icon" />
                    <span className="upload-text">Ajouter une image</span>
                    <input 
                      type="file" 
                      id="image" 
                      name="image" 
                      accept="image/*" 
                      onChange={handleCommentInputChange} 
                      className="hidden-input" 
                    />
                  </label>
                </div>
              ) : (
                <div className="image-preview-container">
                  <div className="image-preview-wrapper">
                    <img 
                      src={imagePreview} 
                      alt="Aperçu" 
                      className="image-preview" 
                    />
                    <button 
                      type="button" 
                      onClick={handleCancelImage}
                      className="cancel-image-button"
                    >
                      <X className="cancel-icon" />
                    </button>
                  </div>
                </div>
              )}
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={closeCommentModal}
                  className="cancel-form-button"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="submit-form-button"
                >
                  <Send className="send-icon" />
                  Envoyer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomaliesPagee;