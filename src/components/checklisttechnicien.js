import React, { useState, useEffect ,useMemo} from 'react';
import { PlusCircle, Trash2, Edit, Calendar, CheckSquare, Clock, List, AlertTriangle, Save, X } from 'lucide-react';
import { checklistService, taskService, userService } from '../service/api';
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar2"; 

const Checklistetech = () => {
  const [activeTab, setActiveTab] = useState('checklists');
  const [checklists, setChecklists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showNewChecklistForm, setShowNewChecklistForm] = useState(false);
  const [showEditChecklistForm, setShowEditChecklistForm] = useState(false);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]); // Add users state
  const [editingTask, setEditingTask] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const checklistsData = await checklistService.getChecklistsByUser();
        setChecklists(checklistsData);
        
        const tasksData = await taskService.getAllTasks();
        setTasks(tasksData);
        
        // Fetch users if user service is available
        const usersData = await userService.getAllUsers(); // Assuming you have a userService
        setUsers(usersData);
        
        setError(null);
      } catch (err) {
        console.error("Erreur lors du chargement des données :", err);
        setError("Erreur lors du chargement des données. Veuillez réessayer plus tard.");
      }
    };

    fetchData();
  }, []);
  
  const handleCreateChecklist = async (checklistData) => {
    try {
      const newChecklist = await checklistService.createChecklist({
        title: checklistData.title,
        description: checklistData.description,
        status: checklistData.status || 'active',
        dueDate: checklistData.dueDate || new Date().toISOString().split('T')[0],
        assignedTo: checklistData.assignedTo
      });
      
      setChecklists([...checklists, newChecklist]);
      setShowNewChecklistForm(false);
    } catch (err) {
      console.error("Erreur lors de la création de la checklist :", err);
      setError("Erreur lors de la création de la checklist. Veuillez réessayer plus tard.");
    }
  };

  const handleUpdateChecklist = async (checklistData) => {
    try {
      const updatedChecklist = await checklistService.updateChecklist(selectedChecklist._id, {
        title: checklistData.title,
        description: checklistData.description,
        status: checklistData.status,
        dueDate: checklistData.dueDate,
        assignedTo: checklistData.assignedTo
      });
      
      const updatedChecklists = checklists.map(cl => 
        cl._id === updatedChecklist._id ? updatedChecklist : cl
      );
      
      setChecklists(updatedChecklists);
      setShowEditChecklistForm(false);
      setSelectedChecklist(updatedChecklist);
    } catch (err) {
      console.error("Erreur lors de la mise à jour de la checklist :", err);
      setError("Erreur lors de la mise à jour de la checklist. Veuillez réessayer plus tard.");
    }
  };
  const handleEditChecklistClick = (checklist, e) => {
    e.stopPropagation();
    setSelectedChecklist(checklist);
    setShowEditChecklistForm(true);
  };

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
  const handleUpdateTask = async (taskData) => {
    try {
      const updatedTask = await taskService.updateTask(editingTask._id, {
        title: taskData.title,
        description: taskData.description,
        status: taskData.status,
        priority: taskData.priority,
        checklistId: taskData.checklistId
      });
      
      // Update tasks list
      const updatedTasks = tasks.map(task => 
        task._id === updatedTask._id ? updatedTask : task
      );
      
      setTasks(updatedTasks);
      
      // Update checklist if necessary
      if (updatedTask.checklist !== editingTask.checklist) {
        const updatedChecklists = checklists.map(checklist => {
          if (checklist._id === editingTask.checklist) {
            return {
              ...checklist, 
              tasks: checklist.tasks.filter(id => id !== editingTask._id)
            };
          }
          if (checklist._id === updatedTask.checklist) {
            return {
              ...checklist, 
              tasks: [...(checklist.tasks || []), updatedTask._id]
            };
          }
          return checklist;
        });
        
        setChecklists(updatedChecklists);
      }
      
      setEditingTask(null);
      setSelectedTask(updatedTask);
    } catch (err) {
      console.error("Erreur lors de la mise à jour de la tâche :", err);
      setError("Erreur lors de la mise à jour de la tâche. Veuillez réessayer plus tard.");
    }
  };
  

  const handleDeleteChecklist = async (checklistId, e) => {
    e.stopPropagation();
    
    try {
      await checklistService.deleteChecklist(checklistId);
      
      // Remove this unused variable
      // const checklistTaskIds = checklists.find(cl => cl._id === checklistId)?.tasks || [];
      
      const updatedTasks = tasks.filter(task => task.checklist !== checklistId);
      
      const updatedChecklists = checklists.filter(checklist => checklist._id !== checklistId);
      
      setTasks(updatedTasks);
      setChecklists(updatedChecklists);
    } catch (err) {
      console.error("Erreur lors de la suppression de la checklist :", err);
      setError("Erreur lors de la suppression de la checklist. Veuillez réessayer plus tard.");
    }
  };

  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    
    try {
      await taskService.deleteTask(taskId);
      
      const taskToDelete = tasks.find(task => task._id === taskId);
      
      const updatedChecklists = checklists.map(checklist => 
        checklist._id === taskToDelete?.checklist
          ? { ...checklist, tasks: checklist.tasks.filter(id => id !== taskId) }
          : checklist
      );
      
      const updatedTasks = tasks.filter(task => task._id !== taskId);
      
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
<div className="flex h-screen bg-gray-100 text-gray-800 mt-[90px] w-[calc(100%-260px)] ml-auto">
         <Navbaracc />
         <Sidebarsite />
  <div className="flex-1 flex flex-col overflow-hidden">
    <header className="bg-white shadow-md p-4">
      <div className="flex justify-between items-center">
        <div className="flex space-x-4">
          <button
            className={`p-2 rounded 
              ${activeTab === 'checklists' 
                ? 'bg-gradient-to-r from-[#1d4ed8] to-[#1e3a8a] text-white' 
                : 'hover:bg-blue-100 text-blue-800'}`}
            onClick={() => setActiveTab('checklists')}
          >
            <List size={18} className="mr-2 inline" /> Checklists
          </button>
          <button
            className={`p-2 rounded 
              ${activeTab === 'tasks' 
                ? 'bg-gradient-to-r from-[#1d4ed8] to-[#1e3a8a] text-white' 
                : 'hover:bg-blue-100 text-blue-800'}`}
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
            className="bg-gradient-to-r from-[#1d4ed8] to-[#1e3a8a] hover:from-[#1e3a8a] hover:to-[#1d4ed8] text-white px-4 py-2 rounded flex items-center"
            onClick={() => activeTab === 'checklists' ? setShowNewChecklistForm(true) : setShowNewTaskForm(true)}
          >
            <PlusCircle size={18} className="mr-1" />
            {activeTab === 'checklists' ? 'Nouvelle Checklist' : 'Nouvelle Tâche'}
          </button>
        </div>
      </div>
    </header>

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
                    onEdit={(e) => handleEditChecklistClick(checklist, e)} // New edit handler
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
                    onEdit={(task) => {
                      setSelectedTask(task);
                      setEditingTask(task);
                    }}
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

      {selectedTask && (
    <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto">
      {editingTask ? (
        <TaskDetailEditForm 
          task={editingTask} 
          checklists={checklists}
          onCancel={() => {
            setEditingTask(null);
          }}
          onSubmit={handleUpdateTask}
        />
      ) : (
        <div>
          <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-800">
            <h3 className="font-semibold text-white">Détails de la Tâche</h3>
            <button 
              onClick={() => setSelectedTask(null)} 
              className="text-white hover:text-gray-200"
            >
              &times;
            </button>
          </div>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xl font-bold text-blue-900">{selectedTask.title}</h4>
              <button 
                onClick={() => setEditingTask(selectedTask)}
                className="text-blue-600 hover:text-blue-800"
              >
                <Edit size={20} />
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-gray-700">{selectedTask.description || 'Aucune description'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex items-center mb-1">
                  <Clock size={16} className="mr-2 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Statut</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  selectedTask.status === 'terminée' ? 'bg-green-100 text-green-800' :
                  selectedTask.status === 'en cours' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {selectedTask.status}
                </span>
              </div>

              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex items-center mb-1">
                  <AlertTriangle size={16} className="mr-2 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Priorité</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  selectedTask.priority === 'haute' ? 'bg-red-100 text-red-800' :
                  selectedTask.priority === 'moyenne' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {selectedTask.priority}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )}


      {showNewChecklistForm && (
        <Modal title="Nouvelle Checklist" onClose={() => setShowNewChecklistForm(false)}>
          <ChecklistForm onCancel={() => setShowNewChecklistForm(false)} onSubmit={handleCreateChecklist} users={users} />
        </Modal>
      )}
       {showEditChecklistForm && (
        <Modal title="Modifier la Checklist" onClose={() => setShowEditChecklistForm(false)}>
          <ChecklistForm 
            onCancel={() => setShowEditChecklistForm(false)} 
            onSubmit={handleUpdateChecklist}
            users={users}
            initialData={selectedChecklist}
          />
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
    </div>
  );
};

const ChecklistCard = ({ 
  checklist, 
  tasks, 
  onSelect, 
  onDelete, 
  onEdit // New prop for edit handler
}) => {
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
            <button 
              className="p-1 hover:text-blue-700" 
              onClick={(e) => {
                e.stopPropagation();
                onEdit(e);
              }}
            >
              <Edit size={16} />
            </button>
            <button 
              className="p-1 hover:text-red-600" 
              onClick={onDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TaskCard = ({ task, onSelect, onDelete, onEdit }) => {
  return (
    <div 
      className="bg-white rounded-lg shadow overflow-hidden cursor-pointer hover:shadow-md transition-shadow" 
      onClick={onSelect}
    >
      <div className="flex">
        <div className={`w-2 ${
          task.priority === 'haute' ? 'bg-red-500' :
          task.priority === 'moyenne' ? 'bg-yellow-500' :
          'bg-blue-500'
        }`}></div>
        <div className="p-4 flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-blue-900">{task.title}</h3>
            <span className={`text-xs px-2 py-1 rounded ${
              task.status === 'terminée' ? 'bg-green-100 text-green-800' :
              task.status === 'en cours' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {task.status}
            </span>
          </div>

          <p className="text-gray-600 text-sm mt-1">{task.description}</p>

          <div className="mt-3 flex justify-between items-center text-sm text-gray-500">
            <div className="flex space-x-2">
              <button 
                className="p-1 hover:text-blue-700" 
                onClick={e => { 
                  e.stopPropagation(); 
                  onEdit(task);
                }}
              >
                <Edit size={16} />
              </button>
              <button 
                className="p-1 hover:text-red-600" 
                onClick={onDelete}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TaskDetailEditForm = ({ task, checklists, onCancel, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    checklistId: task.checklist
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
    <div className="p-6">
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-2">Titre</label>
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
          <label className="block text-gray-700 text-sm font-medium mb-2">Checklist</label>
          <select 
            name="checklistId"
            value={formData.checklistId}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            required
          >
            {checklists.map(checklist => (
              <option key={checklist._id} value={checklist._id}>
                {checklist.title}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-2">Description</label>
          <textarea 
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            rows="4"
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-2">Statut</label>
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
          <label className="block text-gray-700 text-sm font-medium mb-2">Priorité</label>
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

        <div className="flex justify-end space-x-2">
          <button 
            type="button" 
            onClick={onCancel}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded flex items-center"
          >
            <X size={16} className="mr-2" /> Annuler
          </button>
          <button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center"
          >
            <Save size={16} className="mr-2" /> Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
};

const Modal = ({ title, children, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white bg-opacity-90 rounded-lg shadow-lg w-full max-w-md">
        <div 
          className="flex justify-between items-center p-4 border-b border-gray-200"
          style={{
            background: 'linear-gradient(to right, #1d4ed8, #1e3a8a)',
            backgroundClip: 'border-box'
          }}
        >
          <h3 className="font-semibold text-lg text-white">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-white hover:text-gray-200"
          >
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


const ChecklistForm = ({ 
  onCancel, 
  onSubmit, 
  users = [], 
  initialData = null 
}) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    status: initialData?.status || 'active',
    dueDate: initialData?.dueDate 
      ? new Date(initialData.dueDate).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0],
    assignedTo: initialData?.assignedTo || []
  });

  const [searchTerm, setSearchTerm] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleUserSelection = (userId) => {
    setFormData(prevData => {
      const currentAssignedTo = Array.isArray(prevData.assignedTo) 
        ? prevData.assignedTo 
        : (prevData.assignedTo ? [prevData.assignedTo] : []);
      
      const updatedAssignedTo = currentAssignedTo.includes(userId)
        ? currentAssignedTo.filter(id => id !== userId)
        : [...currentAssignedTo, userId];
      
      return {
        ...prevData,
        assignedTo: updatedAssignedTo
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  // Filtrer les utilisateurs en fonction du terme de recherche
  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return users.filter(user => 
      user.name.toLowerCase().includes(lowerSearchTerm) ||
      user.siteName.toLowerCase().includes(lowerSearchTerm)
    );
  }, [users, searchTerm]);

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
        <label className="block text-gray-700 text-sm font-medium mb-1">Assigné à (plusieurs choix possibles)</label>
        <div className="mb-2">
          <input 
            type="text" 
            placeholder="Rechercher des utilisateurs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="border border-gray-300 rounded px-3 py-2 max-h-24 overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <div className="text-gray-500 text-center py-2">
              Aucun utilisateur trouvé
            </div>
          ) : (
            filteredUsers.map(user => (
              <div key={user._id} className="flex items-center mb-2">
                <input 
                  type="checkbox" 
                  id={`user-${user._id}`}
                  checked={Array.isArray(formData.assignedTo) && formData.assignedTo.includes(user._id)}
                  onChange={() => handleUserSelection(user._id)}
                  className="mr-2"
                />
                <label htmlFor={`user-${user._id}`} className="text-gray-700 flex-grow">
                  {user.name} ({user.siteName})
                </label>
              </div>
            ))
          )}
        </div>
        {formData.assignedTo.length > 0 && (
          <div className="mt-2 text-sm text-gray-600">
            {formData.assignedTo.length} utilisateur(s) sélectionné(s)
          </div>
        )}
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
        <button 
          type="button" 
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded mr-2" 
          onClick={onCancel}
        >
          Annuler
        </button>
        <button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          {initialData ? 'Mettre à jour' : 'Créer'}
        </button>
      </div>
    </form>
  );
};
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

export default Checklistetech;