import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, Edit, Calendar, CheckSquare, User, Clock, List, MessageCircle, AlertTriangle } from 'lucide-react';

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
  const [comments, setComments] = useState([]); // Ajout de l'état pour les commentaires

  // Simuler le chargement des données
  useEffect(() => {
    // Simuler un appel API
    setTimeout(() => {
      const initialChecklists = [
        { _id: '1', title: 'Projet Alpha', description: 'Lancement du nouveau site', status: 'en cours', tasks: ['1', '2'], dueDate: '2025-04-15' },
        { _id: '2', title: 'Maintenance', description: 'Maintenance mensuelle des serveurs', status: 'active', tasks: ['3'], dueDate: '2025-03-20' }
      ];
      const initialTasks = [
        { _id: '1', title: 'Design UI', description: 'Créer les maquettes', status: 'terminée', priority: 'haute', checklist: '1', comments: ['1', '2'] },
        { _id: '2', title: 'Développement Backend', description: 'Implémenter les APIs', status: 'en cours', priority: 'haute', checklist: '1', comments: [] },
        { _id: '3', title: 'Mise à jour Packages', description: 'Mettre à jour les dépendances', status: 'en attente', priority: 'moyenne', checklist: '2', comments: ['3'] }
      ];
      const initialComments = [
        { _id: '1', taskId: '1', author: 'Utilisateur', date: new Date(), text: 'Avancement conforme au planning.' },
        { _id: '2', taskId: '1', author: 'Admin', date: new Date(), text: 'Intégration avec la nouvelle API réussie.' },
        { _id: '3', taskId: '3', author: 'Tech', date: new Date(), text: 'Mise à jour effectuée sans problème.' }
      ];

      setChecklists(initialChecklists);
      setTasks(initialTasks);
      setComments(initialComments); // Initialiser les commentaires
    }, 1000);
  }, []);

  const filteredChecklists = filterStatus === 'all'
    ? checklists
    : checklists.filter(checklist => checklist.status === filterStatus);

  const filteredTasks = selectedChecklist
    ? tasks.filter(task => task.checklist === selectedChecklist._id)
    : tasks;

    // Gestion de l'ajout de commentaires
  const handleAddComment = (taskId, newCommentText) => {
    const newComment = {
      _id: String(Date.now()), // Générer un ID unique
      taskId: taskId,
      author: 'Utilisateur', // Vous pouvez permettre à l'utilisateur de spécifier l'auteur
      date: new Date(),
      text: newCommentText,
    };

    setComments([...comments, newComment]); // Ajouter le nouveau commentaire à l'état local

    // Mettre à jour l'état local des tâches pour inclure le nouvel ID de commentaire
    setTasks(tasks.map(task =>
      task._id === taskId ? { ...task, comments: [...(task.comments || []), newComment._id] } : task
    ));

    setShowNewCommentForm(false); // Fermer le formulaire de commentaire
  };

  // Récupérer les commentaires associés à la tâche sélectionnée
  const selectedTaskComments = selectedTask ? comments.filter(comment => selectedTask.comments && selectedTask.comments.includes(comment._id)) : [];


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
          <>
            {activeTab === 'checklists' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredChecklists.map(checklist => (
                  <ChecklistCard
                    key={checklist._id}
                    checklist={checklist}
                    tasks={tasks}
                    onSelect={() => {
                      setSelectedChecklist(checklist);
                      setActiveTab('tasks');
                    }}
                  />
                ))}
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
                  {filteredTasks.map(task => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onSelect={() => setSelectedTask(task)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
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
          <ChecklistForm onCancel={() => setShowNewChecklistForm(false)} />
        </Modal>
      )}

      {showNewTaskForm && (
        <Modal title="Nouvelle Tâche" onClose={() => setShowNewTaskForm(false)}>
          <TaskForm onCancel={() => setShowNewTaskForm(false)} checklists={checklists} />
        </Modal>
      )}

      {showNewCommentForm && selectedTask && (
        <Modal title="Ajouter un commentaire" onClose={() => setShowNewCommentForm(false)}>
          <CommentForm
            taskId={selectedTask._id}
            onCancel={() => setShowNewCommentForm(false)}
            onAddComment={handleAddComment} // Passer la fonction handleAddComment
          />
        </Modal>
      )}
    </div>
  );
};

// Composant Card pour les Checklists
const ChecklistCard = ({ checklist, tasks, onSelect }) => {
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
            <button className="p-1 hover:text-red-600" onClick={e => { e.stopPropagation(); }}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant Card pour les Tâches
const TaskCard = ({ task, onSelect }) => {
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
              <button className="p-1 hover:text-red-600" onClick={e => { e.stopPropagation(); }}>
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
const ChecklistForm = ({ onCancel }) => {
  return (
    <form>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Titre</label>
        <input type="text" className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
        <textarea className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"></textarea>
      </div>
      <div className="flex justify-end">
        <button type="button" className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" onClick={onCancel}>Annuler</button>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Créer</button>
      </div>
    </form>
  );
};

// Formulaire pour créer une Tâche
const TaskForm = ({ onCancel, checklists }) => {
  return (
    <form>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Titre</label>
        <input type="text" className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Checklist</label>
        <select className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600">
          {checklists.map(checklist => (
            <option key={checklist._id} value={checklist._id}>{checklist.title}</option>
          ))}
        </select>
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
        <textarea className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"></textarea>
      </div>
      <div className="flex justify-end">
        <button type="button" className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" onClick={onCancel}>Annuler</button>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Créer</button>
      </div>
    </form>
  );
};

// Formulaire pour ajouter un commentaire
const CommentForm = ({ taskId, onCancel, onAddComment }) => {
  const [commentText, setCommentText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddComment(taskId, commentText); // Utiliser la fonction onAddComment pour ajouter le commentaire
    setCommentText(''); // Réinitialiser le champ de texte
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">Commentaire</label>
        <textarea
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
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
