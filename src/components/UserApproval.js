import { useEffect, useState } from "react";
import axios from "axios";
import './ValidationComptes.css';

const UserApproval = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:3000/admin/users/pending")
      .then(response => setUsers(response.data))
      .catch(error => console.error("Erreur:", error));
  }, []);

  const handleStatusUpdate = (id, status) => {
    axios.put(`http://localhost:3000/admin/update-status/${id}`, { status })
      .then(() => {
        setUsers(users.filter(user => user._id !== id));
      })
      .catch(error => console.error("Erreur:", error));
  };

  return (
    <div className="fondvalidation">
    <div className="validation-comptes-container">
      <h2 className="ttitle">Validation des Comptes</h2>
      {users.length === 0 ? (
        <p className="no-users">Aucun utilisateur en attente.</p>
      ) : (
        <ul className="user-list">
          {users.map((user) => (
            <li key={user._id} className="user-item">
              <div>
                <p className="user-name">{user.name} {user.lastname}</p>
                <p className="user-details">{user.email} - {user.role}</p>
              </div>
              <div className="action-buttons">
                <button
                  onClick={() => handleStatusUpdate(user._id, "accepté")}
                  className="accept-button"
                >
                  Accepter
                </button>
                <button
                  onClick={() => handleStatusUpdate(user._id, "refusé")}
                  className="reject-button"
                >
                  Refuser
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
    </div>
  );
};

export default UserApproval;
