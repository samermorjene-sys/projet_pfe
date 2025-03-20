import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit2, Trash2, ArrowUp, ArrowDown, Clock } from 'lucide-react';

// Composant principal
const AnomaliesPage = () => {
  const [anomalies, setAnomalies] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentAnomaly, setCurrentAnomaly] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'en attente',
    priority: 'moyenne',
    dueDate: '',
  });

  // Simuler le chargement des tâches
  useEffect(() => {
    // Remplacer par un vrai appel API
    setTasks([
      { _id: '1', name: 'Développement Frontend' },
      { _id: '2', name: 'Configuration API' },
      { _id: '3', name: 'Tests d\'intégration' }
    ]);
  }, []);

  // Charger les anomalies quand une tâche est sélectionnée
  useEffect(() => {
    if (selectedTaskId) {
      fetchAnomalies(selectedTaskId);
    }
  }, [selectedTaskId]);

  // Fonction pour récupérer les anomalies d'une tâche
  const fetchAnomalies = async (taskId) => {
    try {
      // Remplacer par un vrai appel API
      // const response = await fetch(`/api/anomalies/${taskId}`);
      // const data = await response.json();
      
      // Données simulées
      const mockData = [
        {
          _id: '101',
          title: 'Erreur d\'affichage sur mobile',
          description: 'Le tableau ne s\'affiche pas correctement sur les appareils mobiles',
          status: 'en cours',
          priority: 'haute',
          dueDate: '2025-03-25',
          createdAt: '2025-03-15',
          createdBy: { Email: 'dev@example.com' }
        },
        {
          _id: '102',
          title: 'Problème de performance',
          description: 'Temps de chargement trop long sur la page principale',
          status: 'en attente',
          priority: 'moyenne',
          dueDate: '2025-03-28',
          createdAt: '2025-03-18',
          createdBy: { Email: 'tester@example.com' }
        }
      ];
      
      setAnomalies(mockData);
    } catch (error) {
      console.error('Erreur lors de la récupération des anomalies:', error);
    }
  };

  // Gérer la soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentAnomaly) {
        // Mise à jour d'une anomalie existante
        // await fetch(`/api/anomalies/${currentAnomaly._id}`, {
        //   method: 'PUT',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(formData)
        // });
        
        // Mise à jour simulée
        setAnomalies(anomalies.map(a => 
          a._id === currentAnomaly._id ? {...a, ...formData} : a
        ));
      } else {
        // Création d'une nouvelle anomalie
        // const response = await fetch(`/api/anomalies/${selectedTaskId}`, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({
        //     ...formData,
        //     createdBy: 'user_id_actuel' // À remplacer par l'ID de l'utilisateur connecté
        //   })
        // });
        // const newAnomaly = await response.json();
        
        // Création simulée
        const newAnomaly = {
          _id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString(),
          createdBy: { Email: 'current@example.com' }
        };
        setAnomalies([...anomalies, newAnomaly]);
      }
      
      resetForm();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  // Supprimer une anomalie
  const deleteAnomaly = async () => {
    if (!currentAnomaly) return;
    
    try {
      // await fetch(`/api/anomalies/${currentAnomaly._id}`, {
      //   method: 'DELETE'
      // });
      
      // Suppression simulée
      setAnomalies(anomalies.filter(a => a._id !== currentAnomaly._id));
      setIsDeleteModalOpen(false);
      setCurrentAnomaly(null);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  // Ouvrir le modal pour éditer une anomalie
  const editAnomaly = (anomaly) => {
    setCurrentAnomaly(anomaly);
    setFormData({
      title: anomaly.title,
      description: anomaly.description,
      status: anomaly.status,
      priority: anomaly.priority,
      dueDate: anomaly.dueDate ? anomaly.dueDate.split('T')[0] : '',
    });
    setIsModalOpen(true);
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'en attente',
      priority: 'moyenne',
      dueDate: '',
    });
    setCurrentAnomaly(null);
  };

  // Obtenir la classe de couleur pour la priorité
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'haute': return 'bg-red-600';
      case 'moyenne': return 'bg-yellow-500';
      case 'faible': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // Obtenir la classe de couleur pour le statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'en attente': return 'bg-gray-500';
      case 'en cours': return 'bg-blue-500';
      case 'terminée': return 'bg-green-600';
      default: return 'bg-gray-500';
    }
  };

  // Formater la date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Afficher le modal pour confirmer la suppression
  const confirmDelete = (anomaly) => {
    setCurrentAnomaly(anomaly);
    setIsDeleteModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <header className="bg-blue-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold">Gestion des Anomalies</h1>
          <div className="flex items-center space-x-4">
            <select 
              className="bg-blue-700 text-white border border-blue-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
            >
              <option value="">Sélectionner une tâche</option>
              {tasks.map(task => (
                <option key={task._id} value={task._id}>{task.name}</option>
              ))}
            </select>
            <button 
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center space-x-2 transition"
              onClick={() => {
                resetForm();
                setIsModalOpen(true);
              }}
              disabled={!selectedTaskId}
            >
              <PlusCircle size={18} />
              <span>Nouvelle Anomalie</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!selectedTaskId ? (
          <div className="text-center py-12">
            <h2 className="text-xl text-gray-600">Veuillez sélectionner une tâche pour afficher ses anomalies</h2>
          </div>
        ) : anomalies.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl text-gray-600">Aucune anomalie pour cette tâche</h2>
            <button 
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center space-x-2 mx-auto"
              onClick={() => {
                resetForm();
                setIsModalOpen(true);
              }}
            >
              <PlusCircle size={18} />
              <span>Ajouter une anomalie</span>
            </button>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Titre</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priorité</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date limite</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Créé par</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {anomalies.map((anomaly) => (
                  <tr key={anomaly._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{anomaly.title}</div>
                      <div className="text-sm text-gray-500">{anomaly.description.substring(0, 50)}...</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${getStatusColor(anomaly.status)}`}>
                        {anomaly.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {anomaly.priority === 'haute' && <ArrowUp className="text-red-600 mr-1" size={16} />}
                        {anomaly.priority === 'faible' && <ArrowDown className="text-green-600 mr-1" size={16} />}
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${getPriorityColor(anomaly.priority)}`}>
                          {anomaly.priority}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {anomaly.dueDate ? (
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock size={16} className="mr-1" />
                          {formatDate(anomaly.dueDate)}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Non définie</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {anomaly.createdBy?.Email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => editAnomaly(anomaly)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => confirmDelete(anomaly)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal pour ajouter/éditer une anomalie */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-blue-800 text-white py-4 px-6 rounded-t-lg flex justify-between items-center">
              <h3 className="text-lg font-medium">
                {currentAnomaly ? 'Modifier l\'anomalie' : 'Nouvelle anomalie'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-white">
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Titre
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    Statut
                  </label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="en attente">En attente</option>
                    <option value="en cours">En cours</option>
                    <option value="terminée">Terminée</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                    Priorité
                  </label>
                  <select
                    id="priority"
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="faible">Faible</option>
                    <option value="moyenne">Moyenne</option>
                    <option value="haute">Haute</option>
                  </select>
                </div>
              </div>
              <div className="mb-6">
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Date limite
                </label>
                <input
                  type="date"
                  id="dueDate"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {currentAnomaly ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-red-600 text-white py-4 px-6 rounded-t-lg">
              <h3 className="text-lg font-medium">Confirmer la suppression</h3>
            </div>
            <div className="p-6">
              <p className="mb-6">
                Êtes-vous sûr de vouloir supprimer l'anomalie "{currentAnomaly?.title}" ? Cette action est irréversible.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={deleteAnomaly}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomaliesPage;