import { useEffect, useState } from "react";
import Navbaracc from "../components/Navbaracc";
import { Link } from "react-router-dom";
import "./profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    lastname: "",
    matricule: "",
    site: "",
  });
  const [sites, setSites] = useState([]); // State pour stocker les sites disponibles

  // Récupérer le profil de l'utilisateur et les sites disponibles
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("http://localhost:3000/users/profile", {
          headers: {
            Authorization: token,
          },
        });

        const data = await response.json();
        setUser(data);
        setFormData({
          name: data.name || "",
          lastname: data.lastname || "",
          matricule: data.matricule || "",
          site: data.site || "",
        });
      } catch (error) {
        console.error("Erreur lors du chargement du profil:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchSites = async () => {
      try {
        
        const response = await fetch("http://localhost:3000/api/sites"); // Endpoint pour récupérer les sites
        const data = await response.json();
        setSites(data); // Mise à jour des sites disponibles
      } catch (error) {
        console.error("Erreur lors du chargement des sites:", error);
      }
    };

    fetchProfile();
    fetchSites();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("http://localhost:3000/users/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(formData), // On envoie les données modifiées
      });

      const data = await response.json();
      if (response.ok) {
        setUser(data.user); // Mettre à jour l'affichage avec les nouvelles données
        setIsEditing(false); // Désactiver le mode édition
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil:", error);
    }
  };

  if (loading) {
    return <p>Chargement...</p>;
  }

  if (!user) {
    return <p>Impossible de charger le profil.</p>;
  }

  return (
    <div className="flex-container">
      <div className="main-content">
        <Navbaracc />
        <div className="profile-container">
          <div className="profile-wrapper">
            <div className="profile-card">
              <div className="profile-header">
                <div className="profile-avatar-container">
                  <div className="profile-avatar">
                    {user.name?.charAt(0)}
                    {user.lastname?.charAt(0)}
                  </div>
                  <div>
                    <h1 className="profile-name">
                      {user.name} {user.lastname}
                    </h1>
                    <p className="profile-email">{user.email}</p>
                  </div>
                </div>
              </div>

              <div className="profile-body">
                <h2 className="profile-title">Mon Profil</h2>
                <div className="profile-info-grid">
                  <div className="profile-info-card">
                    <h3 className="profile-info-title">Informations Personnelles</h3>
                    <div className="profile-info-list">
                      <div className="profile-info-item">
                        <div className="profile-info-label">Nom:</div>
                        {isEditing ? (
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                          />
                        ) : (
                          <div className="profile-info-value">{user.name}</div>
                        )}
                      </div>
                      <div className="profile-info-item">
                        <div className="profile-info-label">Prénom:</div>
                        {isEditing ? (
                          <input
                            type="text"
                            name="lastname"
                            value={formData.lastname}
                            onChange={handleChange}
                          />
                        ) : (
                          <div className="profile-info-value">{user.lastname}</div>
                        )}
                      </div>
                      <div className="profile-info-item">
                        <div className="profile-info-label">Email:</div>
                        <div className="profile-info-value">{user.email}</div>
                      </div>
                    </div>
                  </div>

                  <div className="profile-info-card">
                    <h3 className="profile-info-title">Informations Professionnelles</h3>
                    <div className="profile-info-list">
                      <div className="profile-info-item">
                        <div className="profile-info-label">Matricule:</div>
                        {isEditing ? (
                          <input
                            type="text"
                            name="matricule"
                            value={formData.matricule}
                            onChange={handleChange}
                          />
                        ) : (
                          <div className="profile-info-value">{user.matricule}</div>
                        )}
                      </div>
                      <div className="profile-info-item">
                        <div className="profile-info-label">Site:</div>
                        {isEditing ? (
                          <select name="site" value={formData.site} onChange={handleChange}>
                            <option value="">Sélectionnez un site</option>
                            {sites.map((site) => (
                              <option key={site._id} value={site._id}>
                                {site.name} ({site.code})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="profile-info-value">{user.siteName}</div>
                        )}
                      </div>
                      <div className="profile-info-item">
                        <div className="profile-info-label">Rôle:</div>
                        <div className="profile-info-value">
                          <span className="role-badgee">{user.role}</span>
                        </div>
                      </div>
                      <div className="profile-info-item">
                        <div className="profile-info-label">Statut:</div>
                        <div className="profile-info-value">
                          <span
                            className={`status-badgee ${
                              user.status === "actif"
                                ? "status-activee"
                                : user.status === "inactif"
                                ? "status-inactivee"
                                : "status-pendingg"
                            }`}
                          >
                            {user.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="profile-actions">
                  {isEditing ? (
                    <>
                      <button className="btn-primary" onClick={handleUpdateProfile}>
                        Enregistrer
                      </button>
                      <button className="btn-outline" onClick={() => setIsEditing(false)}>
                        Annuler
                      </button>
                    </>
                  ) : (
                    <button className="btn-outline" onClick={() => setIsEditing(true)}>
                      Modifier le profil
                    </button>
                  )}
                  <button className="btn-primary">
                    <Link to="/forgotpassword">Changer le mot de passe</Link>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
