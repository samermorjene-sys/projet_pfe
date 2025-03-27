import React, { useState, useEffect, useRef, useCallback } from "react";
import "./chat.css";
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar2"; 

const ChatPagee = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesContainerRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  // Fetch liste des utilisateurs
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("http://localhost:3000/api/chat/users", {
          headers: {
            Authorization: token,
          },
        });
        if (!response.ok) throw new Error("Erreur de chargement des utilisateurs");
        const data = await response.json();
        setUsers(data.users);
      } catch (error) {
        console.error("Erreur:", error);
      }
    };

    fetchUsers();
  }, []);

  // Utiliser useCallback pour définir fetchMessages
  const fetchMessages = useCallback(async (userId, isPolling = false) => {
    try {
      if (!isPolling) {
        setSelectedUser(userId);
      }
      
      const token = sessionStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/chat/messages/${userId}`, {
        headers: {
          Authorization: token,
        },
      });
      
      if (!response.ok) throw new Error("Erreur de chargement des messages");
      
      const data = await response.json();
      
      // Vérifier si les messages sont différents pour éviter de rafraîchir inutilement
      if (JSON.stringify(data.messages) !== JSON.stringify(messages)) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  }, [messages]); // messages comme dépendance

  // Configurer le polling des messages
  useEffect(() => {
    // Nettoyer l'intervalle précédent si existant
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // Si un utilisateur est sélectionné, démarrer le polling
    if (selectedUser) {
      // Charger les messages immédiatement
      fetchMessages(selectedUser);
      
      // Puis configurer un intervalle pour rafraîchir périodiquement
      pollingIntervalRef.current = setInterval(() => {
        fetchMessages(selectedUser, true);
      }, 2000); // Vérifier toutes les 2 secondes
    }

    // Nettoyer l'intervalle à la déconnexion
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [selectedUser, fetchMessages]); // Ajout de fetchMessages comme dépendance

  // Défiler vers le bas lorsque de nouveaux messages sont ajoutés
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Envoyer un message
  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("http://localhost:3000/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({
          receiverId: selectedUser,
          content: newMessage,
        }),
      });

      if (!response.ok) throw new Error("Erreur lors de l'envoi du message");
      
      // Récupérer les messages mis à jour immédiatement après l'envoi
      fetchMessages(selectedUser, true);
      setNewMessage("");
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  // Gestion des touches pour envoyer avec Enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Obtenir l'utilisateur sélectionné
  const getSelectedUserName = () => {
    if (!selectedUser) return "";
    const user = users.find(u => u._id === selectedUser);
    return user ? `${user.name} ${user.lastname}` : "";
  };

  // Obtenir les initiales de l'utilisateur
  const getUserInitials = (name, lastname) => {
    return `${name.charAt(0)}${lastname.charAt(0)}`;
  };

  return (
    <div className="chat-container">
      <Navbaracc />
      <Sidebarsite />
         
      {/* Fenêtre de chat */}
      <div className="chat-window">
        {selectedUser ? (
          <>
            {/* En-tête du chat */}
            <div className="chat-header">
              <div className="user-avatar">
                {getSelectedUserName().split(" ")[0]?.charAt(0)}
                {getSelectedUserName().split(" ")[1]?.charAt(0)}
              </div>
              <div className="selected-user-name">
                {getSelectedUserName()}
              </div>
            </div>

            {/* Zone de messages */}
            <div className="messages-container" ref={messagesContainerRef}>
              {messages.length === 0 ? (
                <div className="no-messages">
                  Aucun message. Commencez la conversation !
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={msg._id || index}
                    className={`message-wrapper ${msg.sender === selectedUser ? 'received' : 'sent'}`}
                  >
                    <div className={`message ${msg.sender === selectedUser ? 'received' : 'sent'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Zone de texte */}
            <div className="message-input-container">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Écrire un message..."
                className="message-input"
              />
              <button 
                onClick={sendMessage} 
                className="send-button"
                disabled={!newMessage.trim()}
              >
                Envoyer
              </button>
            </div>
          </>
        ) : (
          <div className="empty-chat">
            <div className="empty-chat-icon">💬</div>
            <h2>Sélectionnez une conversation</h2>
            <p>Choisissez un utilisateur dans la liste pour commencer à discuter</p>
          </div>
        )}
      </div> 
      
      <div className="users-sidebar">
        <div className="sidebar-header">
          Conversations
        </div>
        
        {users.length === 0 ? (
          <div className="users-loading">
            Chargement...
          </div>
        ) : (
          <div className="users-list">
            {users.map((user) => (
              <div
                key={user._id}
                className={`user-item ${selectedUser === user._id ? 'selected' : ''}`}
                onClick={() => fetchMessages(user._id)}
              >
                <div className="user-avatar">
                  {getUserInitials(user.name, user.lastname)}
                </div>
                <div className="user-info">
                  <div className="user-name">{user.name} {user.lastname}</div>
                  <div className="user-role">{user.role}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPagee;