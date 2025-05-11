import { useState, useEffect, useCallback } from 'react';
import { User, UserCheck, UserX, RefreshCw } from 'lucide-react';

const UserCard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000'; // Ajustez selon votre configuration
  
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/allusers`, {
        headers: { Authorization: token },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      setUsers(data);
      setError(null);
    } catch (err) {
      setError(`Erreur lors du chargement des utilisateurs: ${err.message}`);
      console.error("Erreur:", err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);
  
  useEffect(() => {
    fetchUsers();
    
    // Optionnel: rafraîchir les données toutes les 30s
    const interval = setInterval(fetchUsers, 30000);
    return () => clearInterval(interval);
  }, [fetchUsers]);
  
  return (
    <div className="max-w-md mx-auto" style={{ marginTop: '20px', marginRight: '-10px' }}>
      <style>
        {`
          .custom-scrollbar::-webkit-scrollbar {
            width: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px;
            margin: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(59, 130, 246, 0.5); /* Bleu doux */
            border-radius: 4px;
            transition: background 0.3s ease;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(59, 130, 246, 0.8); /* Bleu plus vif au survol */
          }
          /* Pour Firefox */
          .custom-scrollbar {
            scrollbar-width: thin;
            scrollbar-color: rgba(59, 130, 246, 0.5) rgba(255, 255, 255, 0.1);
          }
        `}
      </style>
      <div className="bg-gradient-to-br from-blue-800 to-blue-800 rounded-xl shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <User className="mr-2" size={24} />
              Utilisateurs
            </h2>
            <button 
              onClick={fetchUsers}
              className="bg-blue-900 hover:bg-blue-800 text-white p-2 rounded-full transition-all"
              title="Rafraîchir"
            >
              <RefreshCw size={18} />
            </button>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
            </div>
          ) : error ? (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          ) : (
            <div
              className="bg-white bg-opacity-10 backdrop-filter backdrop-blur-sm rounded-lg custom-scrollbar"
              style={{ maxHeight: '300px', overflowY: 'auto' }}
            >
              <ul className="divide-y divide-blue-700">
                {users.map((user, index) => (
                  <li key={index} className="flex items-center justify-between p-4">
                    <div className="flex items-center">
                      <div
                        className="w-8 bg-blue-200 rounded-full flex items-center justify-center mr-3 text-blue-800"
                        style={{ height: '50px' }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                        {user.lastname.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-white font-medium">
                        {user.name} {user.lastname}
                      </span>
                    </div>
                    <div>
                      {user.isConnected ? (
                        <div className="flex items-center text-green-300">
                          <UserCheck size={18} className="mr-1" />
                          <span>Connecté</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-gray-300">
                          <UserX size={18} className="mr-1" />
                          <span>Déconnecté</span>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
                
                {users.length === 0 && (
                  <li className="p-4 text-center text-gray-300">
                    Aucun utilisateur trouvé
                  </li>
                )}
              </ul>
            </div>
          )}
          
          <div className="mt-4 flex justify-between text-blue-200 text-sm">
            <span>{users.filter(u => u.isConnected).length} connecté(s)</span>
            <span>{users.length} total</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCard;