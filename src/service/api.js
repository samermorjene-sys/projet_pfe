const API_BASE_URL = "http://localhost:3000/api"; // URL de base pour l'API

// Service pour les checklists
export const checklistService = {
  getAllChecklists: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists`, {
      headers: { Authorization: token },
    });
    return response.json();
  },

  getChecklistsByUser: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists/my-checklists`, {
      headers: { Authorization: token },
    });
    return response.json();
  },

  getChecklistById: async (id) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists/${id}`, {
      headers: { Authorization: token },
    });
    return response.json();
  },

  createChecklist: async (checklistData) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(checklistData),
    });
    return response.json();
  },

  updateChecklist: async (id, checklistData) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(checklistData),
    });
    return response.json();
  },

  deleteChecklist: async (id) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/checklists/${id}`, {
      method: "DELETE",
      headers: { Authorization: token },
    });
    return response.json();
  },
};

// Service pour les tâches
export const taskService = {
  getAllTasks: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      headers: { Authorization: token },
    });
    return response.json();
  },

  getTaskById: async (id) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      headers: { "Content-Type": "application/json",
        Authorization: token },
    });
    return response.json();
  },

  createTask: async (taskData) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(taskData),
    });
    return response.json();
  },

  updateTask: async (id, taskData) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(taskData),
    });
    return response.json();
  },

  deleteTask: async (id) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "DELETE",
      headers: { Authorization: token },
    });
    return response.json();
  },

  addCommentToTask: async (taskId, commentData) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(commentData),
    });
    return response.json();
  },
};

// Service pour les utilisateurs
export const userService = {
  getAllUsers: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`http://localhost:3000/api/liste/user`, {
      headers: { Authorization: token },
    });
    return response.json();
  },
};
