import React, { useState, useEffect } from 'react';
import { User } from 'lucide-react';
import './tadmin.css';


const DashboardWelcome = () => {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = sessionStorage.getItem('token');
        const response = await fetch('http://localhost:3000/api/dashboard/profile', {
          method: 'GET',
          headers: {
            'Authorization': token,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Erreur lors de la récupération du profil');
        }

        const data = await response.json();
        setUserData(data);
      } catch (error) {
        console.error('Erreur lors du chargement du profil', error);
        setError(error.message);
      }
    };

    fetchUserProfile();
  }, []);

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="dashboard-container">
     
      <div className="dashboard-card">
        <div className="dashboard-header">
          {/* Conteneur flex pour aligner les éléments sur la même ligne */}
          <div className="flex items-center justify-center gap-4">
            <User className="dashboard-icon" />
            <div className="flex items-center gap-2">
              <h2 className="welcome-heading">Bienvenue,</h2>
              <p className="welcome-name">
                {userData?.message.split('Bienvenue ')[1]?.split(',')[0]}
              </p>
            </div>
          </div>
        </div>
        {/* Le reste du contenu peut rester dans dashboard-content si besoin */}
        <div className="dashboard-content">
          {/* Autre contenu ici si nécessaire */}
        </div>
      </div>
    </div>
  );
};

export default DashboardWelcome;