import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, Edit, Calendar, CheckSquare, User, Clock, List, MessageCircle, AlertTriangle } from 'lucide-react';
import { checklistService, taskService } from '../service/api';

// Composant principal App
const Checkliste = () => {
  const [activeTab, setActiveTab] = useState('checklists');
  const [checklists, setChecklists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showNewChecklistForm, setShowNewChecklistForm] = useState(false);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [showNewCommentForm, setShowNewCommentForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Charger les données au montage du composant
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Charger les checklists
        const checklistsData = await checklistService.getAllChecklists();
        setChecklists(checklistsData);
        
        // Charger les tâches
        const tasksData = await taskService.getAllTasks();
        setTasks(tasksData);
        
        // Récupérer les commentaires à partir des tâches
        const allComments = tasksData.reduce((acc, task) => {
          if (task.comments && task.comments.length > 0) {
            // Si les commentaires sont des objets complets
            const taskComments = Array.isArray(task.comments) ? 
              task.comments.map(comment => {
                if (typeof comment === 'object') {
                  return { ...comment, taskId: task._id };
                } else {
                  // Si les commentaires sont juste des IDs, on crée un objet fictif
                  return { _id: comment, taskId: task._id, text: '', author: '', date: new Date() };
                }
              }) : [];
            return [...acc, ...taskComments];
          }
          return acc;
        }, []);
        
        setComments(allComments);
        setError(null);
      } catch (err) {
        console.error("Erreur lors du chargement des données :", err);
        setError("Erreur lors du chargement des données. Veuillez réessayer plus tard.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Gestion des nouvelles checklists
  const handleCreateChecklist = async (checklistData) => {
    try {
      const newChecklist = await checklistService.createChecklist({
        title: checklistData.title,
        description: checklistData.description,
        status: checklistData.status || 'active',
        dueDate: checklistData.dueDate || new Date().toISOString().split('T')[0],

      });
      
      setChecklists([...checklists, newChecklist]);
      setShowNewChecklistForm(false);
    } catch (err) {
      console.error("Erreur lors de la création de la checklist :", err);
      setError("Erreur lors de la création de la checklist. Veuillez réessayer plus tard.");
    }
  };

  // Gestion des nouvelles tâches
  const handleCreateTask = async (taskData) => {
    try {
      const newTask = await taskService.createTask({
        title: taskData.title,
        description: taskData.description,
        status: taskData.status || 'en attente',
        priority: taskData.priority || 'moyenne',
        checklistId: taskData.checklistId
      });
      
      setTasks([...tasks, newTask]);
      
      // Mise à jour de la checklist pour y ajouter la référence à la tâche
      if (newTask.checklist) {
        const updatedChecklists = checklists.map(checklist => 
          checklist._id === newTask.checklist 
            ? { ...checklist, tasks: [...(checklist.tasks || []), newTask._id] }
            : checklist
        );
        setChecklists(updatedChecklists);
      }
      
      setShowNewTaskForm(false);
    } catch (err) {
      console.error("Erreur lors de la création de la tâche :", err);
      setError("Erreur lors de la création de la tâche. Veuillez réessayer plus tard.");
    }
  };

  // Gestion de l'ajout de commentaires
  const handleAddComment = async (taskId, newCommentText) => {
    try {
      const result = await taskService.addCommentToTask(taskId, {
        comment: newCommentText
      });
      
      const newComment = {
        _id: result.comment._id,
        taskId: taskId,
        author: result.comment.createdBy.name || 'Utilisateur',
        date: result.comment.createdAt,
        text: result.comment.comment,
      };

      setComments([...comments, newComment]);

      // Mettre à jour l'état local des tâches pour inclure le nouvel ID de commentaire
      setTasks(tasks.map(task =>
        task._id === taskId ? { ...task, comments: [...(task.comments || []), newComment._id] } : task
      ));

      setShowNewCommentForm(false);
    } catch (err) {
      console.error("Erreur lors de l'ajout du commentaire :", err);
      setError("Erreur lors de l'ajout du commentaire. Veuillez réessayer plus tard.");
    }
  };

  // Gestion de la suppression de checklist
  const handleDeleteChecklist = async (checklistId, e) => {
    e.stopPropagation();
    
    try {
      await checklistService.deleteChecklist(checklistId);
      
      // Filtrer les tâches associées à la checklist
      const checklistTaskIds = checklists.find(cl => cl._id === checklistId)?.tasks || [];
      
      // Supprimer les commentaires associés aux tâches
      const updatedComments = comments.filter(comment => {
        const task = tasks.find(t => t._id === comment.taskId);
        return !checklistTaskIds.includes(task?._id);
      });
      
      // Supprimer les tâches associées
      const updatedTasks = tasks.filter(task => task.checklist !== checklistId);
      
      // Supprimer la checklist
      const updatedChecklists = checklists.filter(checklist => checklist._id !== checklistId);
      
      setComments(updatedComments);
      setTasks(updatedTasks);
      setChecklists(updatedChecklists);
    } catch (err) {
      console.error("Erreur lors de la suppression de la checklist :", err);
      setError("Erreur lors de la suppression de la checklist. Veuillez réessayer plus tard.");
    }
  };

  // Gestion de la suppression de tâche
  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    
    try {
      await taskService.deleteTask(taskId);
      
      // Récupérer la tâche
      const taskToDelete = tasks.find(task => task._id === taskId);
      
      // Supprimer les commentaires associés à la tâche
      const updatedComments = comments.filter(comment => comment.taskId !== taskId);
      
      // Mettre à jour la checklist pour retirer la référence à la tâche
      const updatedChecklists = checklists.map(checklist => 
        checklist._id === taskToDelete?.checklist
          ? { ...checklist, tasks: checklist.tasks.filter(id => id !== taskId) }
          : checklist
      );
      
      // Supprimer la tâche
      const updatedTasks = tasks.filter(task => task._id !== taskId);
      
      setComments(updatedComments);
      setChecklists(updatedChecklists);
      setTasks(updatedTasks);
      
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(null);
      }
    } catch (err) {
      console.error("Erreur lors de la suppression de la tâche :", err);
      setError("Erreur lors de la suppression de la tâche. Veuillez réessayer plus tard.");
    }
  };

  const filteredChecklists = filterStatus === 'all'
    ? checklists
    : checklists.filter(checklist => checklist.status === filterStatus);

  const filteredTasks = selectedChecklist
    ? tasks.filter(task => task.checklist === selectedChecklist._id)
    : tasks;

  // Récupérer les commentaires associés à la tâche sélectionnée
  const selectedTaskComments = selectedTask 
    ? comments.filter(comment => comment.taskId === selectedTask._id)
    : [];

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>;
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-2 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="bg-white shadow-md p-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-4">
              <button
                className={`p-2 rounded ${activeTab === 'checklists' ? 'bg-blue-600 text-white' : 'hover:bg-blue-100 text-blue-800'}`}
                onClick={() => setActiveTab('checklists')}
              >
                <List size={18} className="mr-2 inline" /> Checklists
              </button>
              <button
                className={`p-2 rounded ${activeTab === 'tasks' ? 'bg-blue-600 text-white' : 'hover:bg-blue-100 text-blue-800'}`}
                onClick={() => setActiveTab('tasks')}
              >
                <CheckSquare size={18} className="mr-2 inline" /> Tâches
              </button>
            </div>
            <div className="flex items-center">
              <div className="mr-4">
                <select
                  className="bg-white border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Active</option>
                  <option value="en cours">En cours</option>
                  <option value="terminée">Terminée</option>
                </select>
              </div>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center"
                onClick={() => activeTab === 'checklists' ? setShowNewChecklistForm(true) : setShowNewTaskForm(true)}
              >
                <PlusCircle size={18} className="mr-1" />
                {activeTab === 'checklists' ? 'Nouvelle Checklist' : 'Nouvelle Tâche'}
              </button>
            </div>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4">
          {activeTab === 'checklists' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredChecklists.length > 0 ? (
                filteredChecklists.map(checklist => (
                  <ChecklistCard
                    key={checklist._id}
                    checklist={checklist}
                    tasks={tasks}
                    onSelect={() => {
                      setSelectedChecklist(checklist);
                      setActiveTab('tasks');
                    }}
                    onDelete={(e) => handleDeleteChecklist(checklist._id, e)}
                  />
                ))
              ) : (
                <div className="col-span-3 text-center py-8">
                  <p className="text-gray-500">Aucune checklist disponible. Cliquez sur "Nouvelle Checklist" pour commencer.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tasks' && (
            <div>
              {selectedChecklist && (
                <div className="mb-4 p-4 bg-white rounded shadow">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-blue-800">{selectedChecklist.title}</h3>
                    <button
                      className="text-blue-600 hover:text-blue-800"
                      onClick={() => setSelectedChecklist(null)}
                    >
                      Voir toutes les tâches
                    </button>
                  </div>
                  <p className="text-gray-600">{selectedChecklist.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                {filteredTasks.length > 0 ? (
                  filteredTasks.map(task => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onSelect={() => setSelectedTask(task)}
                      onDelete={(e) => handleDeleteTask(task._id, e)}
                    />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">
                      {selectedChecklist 
                        ? "Aucune tâche dans cette checklist. Cliquez sur \"Nouvelle Tâche\" pour en ajouter."
                        : "Aucune tâche disponible. Sélectionnez une checklist ou créez une nouvelle tâche."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Task Details Sidebar - Shown when a task is selected */}
      {selectedTask && (
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold">Détails de la Tâche</h3>
            <button onClick={() => setSelectedTask(null)} className="text-gray-500 hover:text-gray-700">
              &times;
            </button>
          </div>
          <div className="p-4">
            <h4 className="text-lg font-semibold text-blue-800">{selectedTask.title}</h4>
            <div className="mt-2 p-2 bg-gray-50 rounded text-gray-700">{selectedTask.description}</div>

            <div className="mt-4">
              <div className="flex items-center text-sm mb-2">
                <Clock size={16} className="mr-2 text-gray-500" />
                <span className={`px-2 py-1 rounded text-xs ${selectedTask.status === 'terminée' ? 'bg-green-100 text-green-800' :
                  selectedTask.status === 'en cours' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                  {selectedTask.status}
                </span>
              </div>

              <div className="flex items-center text-sm mb-2">
                <AlertTriangle size={16} className="mr-2 text-gray-500" />
                <span className={`px-2 py-1 rounded text-xs ${selectedTask.priority === 'haute' ? 'bg-red-100 text-red-800' :
                  selectedTask.priority === 'moyenne' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                  Priorité: {selectedTask.priority}
                </span>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <h5 className="font-semibold">Commentaires</h5>
                <button
                  className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                  onClick={() => setShowNewCommentForm(true)}
                >
                  <PlusCircle size={14} className="mr-1" /> Ajouter
                </button>
              </div>

              {selectedTaskComments && selectedTaskComments.length > 0 ? (
                <div className="space-y-3">
                  {selectedTaskComments.map(comment => (
                    <div key={comment._id} className="p-3 bg-gray-50 rounded">
                      <div className="flex items-center mb-1">
                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center mr-2">
                          <User size={12} className="text-white" />
                        </div>
                        <span className="text-sm font-medium">{comment.author}</span>
                        <span className="text-xs text-gray-500 ml-2">{new Date(comment.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm">{comment.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">Aucun commentaire pour cette tâche.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Forms modals */}
      {showNewChecklistForm && (
        <Modal title="Nouvelle Checklist" onClose={() => setShowNewChecklistForm(false)}>
          <ChecklistForm onCancel={() => setShowNewChecklistForm(false)} onSubmit={handleCreateChecklist} />
        </Modal>
      )}

      {showNewTaskForm && (
        <Modal title="Nouvelle Tâche" onClose={() => setShowNewTaskForm(false)}>
          <TaskForm 
            onCancel={() => setShowNewTaskForm(false)} 
            onSubmit={handleCreateTask}
            checklists={checklists} 
            selectedChecklistId={selectedChecklist?._id}
          />
        </Modal>
      )}

      {showNewCommentForm && selectedTask && (
        <Modal title="Ajouter un commentaire" onClose={() => setShowNewCommentForm(false)}>
          <CommentForm
            taskId={selectedTask._id}
            onCancel={() => setShowNewCommentForm(false)}
            onAddComment={handleAddComment}
          />
        </Modal>
      )}
    </div>
  );
};

// Composant Card pour les Checklists
const ChecklistCard = ({ checklist, tasks, onSelect, onDelete }) => {
  const checklistTasks = tasks.filter(task => task.checklist === checklist._id);
  const completedTasks = checklistTasks.filter(task => task.status === 'terminée').length;
  const progress = checklistTasks.length > 0 ? (completedTasks / checklistTasks.length) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <div className={`h-2 ${checklist.status === 'terminée' ? 'bg-green-500' : checklist.status === 'en cours' ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg text-blue-900">{checklist.title}</h3>
          <span className={`text-xs px-2 py-1 rounded ${checklist.status === 'terminée' ? 'bg-green-100 text-green-800' :
            checklist.status === 'en cours' ? 'bg-yellow-100 text-yellow-800' :
              'bg-blue-100 text-blue-800'
            }`}>
            {checklist.status}
          </span>
        </div>
        <p className="text-gray-600 text-sm mt-1 line-clamp-2">{checklist.description}</p>

        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span>Progression</span>
            <span>{completedTasks}/{checklistTasks.length} tâches</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>{new Date(checklist.dueDate).toLocaleDateString()}</span>
          </div>
          <div className="flex space-x-2">
            <button className="p-1 hover:text-blue-700" onClick={e => { e.stopPropagation(); }}>
              <Edit size={16} />
            </button>
            <button className="p-1 hover:text-red-600" onClick={onDelete}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant Card pour les Tâches
const TaskCard = ({ task, onSelect, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <div className="flex">
        <div className={`w-2 ${task.priority === 'haute' ? 'bg-red-500' :
          task.priority === 'moyenne' ? 'bg-yellow-500' :
            'bg-blue-500'
          }`}></div>
        <div className="p-4 flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-blue-900">{task.title}</h3>
            <span className={`text-xs px-2 py-1 rounded ${task.status === 'terminée' ? 'bg-green-100 text-green-800' :
              task.status === 'en cours' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
              {task.status}
            </span>
          </div>

          <p className="text-gray-600 text-sm mt-1">{task.description}</p>

          <div className="mt-3 flex justify-between items-center text-sm text-gray-500">
            <div className="flex items-center">
              <MessageCircle size={14} className="mr-1" />
              <span>{task.comments?.length || 0} commentaires</span>
            </div>
            <div className="flex space-x-2">
              <button className="p-1 hover:text-blue-700" onClick={e => { e.stopPropagation(); }}>
                <Edit size={16} />
              </button>
              <button className="p-1 hover:text-red-600" onClick={onDelete}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant Modal
const Modal = ({ title, children, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-semibold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            &times;
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

// Formulaire pour créer une Checklist
const ChecklistForm = ({ onCancel, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'active',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Titre</label>
        <input 
          type="text" 
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          required
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
        <textarea 
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Statut</label>
        <select 
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="active">Active</option>
          <option value="en cours">En cours</option>
          <option value="terminée">Terminée</option>
        </select>
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Date d'échéance</label>
        <input 
          type="date" 
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>
      <div className="flex justify-end">
        <button type="button" className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" onClick={onCancel}>Annuler</button>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Créer</button>
      </div>
    </form>
  );
};

// Formulaire pour créer une Tâche
const TaskForm = ({ onCancel, onSubmit, checklists, selectedChecklistId }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'en attente',
    priority: 'moyenne',
    checklistId: selectedChecklistId || (checklists.length > 0 ? checklists[0]._id : '')
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Titre</label>
        <input 
          type="text" 
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          required
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Checklist</label>
        <select 
          name="checklistId"
          value={formData.checklistId}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          required
        >
          {checklists.length === 0 ? (
            <option value="" disabled>Aucune checklist disponible</option>
          ) : (
            checklists.map(checklist => (
              <option key={checklist._id} value={checklist._id}>{checklist.title}</option>
            ))
          )}
        </select>
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
        <textarea 
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Statut</label>
        <select 
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="en attente">En attente</option>
          <option value="en cours">En cours</option>
          <option value="terminée">Terminée</option>
        </select>
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Priorité</label>
        <select 
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="basse">Basse</option>
          <option value="moyenne">Moyenne</option>
          <option value="haute">Haute</option>
        </select>
      </div>
      <div className="flex justify-end">
        <button type="button" className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" onClick={onCancel}>Annuler</button>
        <button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          disabled={checklists.length === 0}
        >
          Créer
        </button>
      </div>
    </form>
  );
};

// Formulaire pour ajouter un commentaire
const CommentForm = ({ taskId, onCancel, onAddComment }) => {
  const [commentText, setCommentText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      onAddComment(taskId, commentText);
      setCommentText('');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Commentaire</label>
        <textarea
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          required
        />
      </div>
      <div className="flex justify-end">
        <button type="button" className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" onClick={onCancel}>Annuler</button>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Ajouter</button>
      </div>
    </form>
  );
};

export default Checkliste;