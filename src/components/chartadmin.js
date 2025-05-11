import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Constantes pour les couleurs
const COLORS_SITE = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088fe"];
const COLORS_STATUS = {
  enAttente: "#ffc658",
  enCours: "#0088fe",
  terminee: "#82ca9d",
};
const COLORS_PRIORITY = {
  faible: "#82ca9d",
  moyenne: "#ffc658",
  haute: "#ff8042",
};

export default function StatisticsDashboard() {
  const [anomaliesBySite, setAnomaliesBySite] = useState([]);
  const [anomaliesByStatus, setAnomaliesByStatus] = useState([]);
  const [anomaliesByPriority, setAnomaliesByPriority] = useState([]);
  const [totalAnomalies, setTotalAnomalies] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("site");

  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const token = sessionStorage.getItem("token");
        
        if (!token) {
          throw new Error("Aucun token d'authentification trouvé");
        }

        const headers = { Authorization: token };

        // Récupérer les anomalies par site
        const siteResponse = await fetch(`${API_BASE_URL}/statistics/anomalies-by-site`, {
          headers,
        });
        
        if (!siteResponse.ok) {
          throw new Error("Erreur lors de la récupération des anomalies par site");
        }
        
        const siteData = await siteResponse.json();
        setAnomaliesBySite(siteData.data.sites);
        setTotalAnomalies(siteData.data.total);

        // Récupérer les anomalies par statut
        const statusResponse = await fetch(`${API_BASE_URL}/statistics/anomalies-by-status`, {
          headers,
        });
        
        if (!statusResponse.ok) {
          throw new Error("Erreur lors de la récupération des anomalies par statut");
        }
        
        const statusData = await statusResponse.json();
        setAnomaliesByStatus(statusData.data);

        // Récupérer les anomalies par priorité
        const priorityResponse = await fetch(`${API_BASE_URL}/statistics/anomalies-by-priority`, {
          headers,
        });
        
        if (!priorityResponse.ok) {
          throw new Error("Erreur lors de la récupération des anomalies par priorité");
        }
        
        const priorityData = await priorityResponse.json();
        setAnomaliesByPriority(priorityData.data);

      } catch (err) {
        console.error("Erreur: ", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [API_BASE_URL]);

  // Préparation des données pour le graphique en camembert du total
  const prepareAnomaliesBySiteForPie = () => {
    return anomaliesBySite.map((site) => ({
      name: site.siteName,
      value: site.anomalyCount,
    }));
  };

  // Obtenir les données pour le graphique des statuts (vue globale)
  const prepareStatusDataGlobal = () => {
    if (anomaliesByStatus.length === 0) return [];
    
    const statusTotals = {
      enAttente: 0,
      enCours: 0,
      terminee: 0,
    };
    
    anomaliesByStatus.forEach(site => {
      statusTotals.enAttente += site.statusCounts.enAttente;
      statusTotals.enCours += site.statusCounts.enCours;
      statusTotals.terminee += site.statusCounts.terminee;
    });
    
    return [
      { name: "En attente", value: statusTotals.enAttente, color: COLORS_STATUS.enAttente },
      { name: "En cours", value: statusTotals.enCours, color: COLORS_STATUS.enCours },
      { name: "Terminée", value: statusTotals.terminee, color: COLORS_STATUS.terminee },
    ];
  };

  // Obtenir les données pour le graphique des priorités (vue globale)
  const preparePriorityDataGlobal = () => {
    if (anomaliesByPriority.length === 0) return [];
    
    const priorityTotals = {
      faible: 0,
      moyenne: 0,
      haute: 0,
    };
    
    anomaliesByPriority.forEach(site => {
      priorityTotals.faible += site.priorityCounts.faible;
      priorityTotals.moyenne += site.priorityCounts.moyenne;
      priorityTotals.haute += site.priorityCounts.haute;
    });
    
    return [
      { name: "Faible", value: priorityTotals.faible, color: COLORS_PRIORITY.faible },
      { name: "Moyenne", value: priorityTotals.moyenne, color: COLORS_PRIORITY.moyenne },
      { name: "Haute", value: priorityTotals.haute, color: COLORS_PRIORITY.haute },
    ];
  };

  // Préparer les données pour le graphique en barres des statuts par site
  const prepareStatusData = () => {
    return anomaliesByStatus.map(site => ({
      name: site.siteName,
      enAttente: site.statusCounts.enAttente,
      enCours: site.statusCounts.enCours,
      terminee: site.statusCounts.terminee,
    }));
  };

  // Préparer les données pour le graphique en barres des priorités par site
  const preparePriorityData = () => {
    return anomaliesByPriority.map(site => ({
      name: site.siteName,
      faible: site.priorityCounts.faible,
      moyenne: site.priorityCounts.moyenne,
      haute: site.priorityCounts.haute,
    }));
  };

  // Rendu du contenu en fonction de l'état de chargement
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-4 my-4">
        <p className="font-bold">Erreur</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-16" style={{ marginTop: '50px' }}>
      {/* En-tête du tableau de bord */}
      <div className="bg-blue-50 shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <h1 
        className="text-3xl font-bold" 
        style={{ color: '#1E3A8A' }}
      >
        Tableau de bord des anomalies
      </h1>
          <p className="mt-2 text-gray-800">
            Total d'anomalies: <span className="font-semibold">{totalAnomalies}</span>
          </p>
        </div>
      </div>

      {/* Boutons pour naviguer entre les différentes visualisations */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex justify-center mb-6 mt-5">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              onClick={() => setActiveTab("site")}
              className={`${
                activeTab === "site"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-white text-gray-700 hover:bg-gray-100"
              } px-6 py-3 text-base font-medium rounded-l-lg border border-gray-200 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors duration-200`}
            >
              Anomalies par site
            </button>
            <button
              onClick={() => setActiveTab("status")}
              className={`${
                activeTab === "status"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-white text-gray-700 hover:bg-gray-100"
              } px-6 py-3 text-base font-medium border-t border-b border-r border-gray-200 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors duration-200`}
            >
              Par statut
            </button>
            <button
              onClick={() => setActiveTab("priority")}
              className={`${
                activeTab === "priority"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-white text-gray-700 hover:bg-gray-100"
              } px-6 py-3 text-base font-medium rounded-r-lg border-t border-b border-r border-gray-200 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors duration-200`}
            >
              Par priorité
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal - change en fonction de l'onglet actif */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {activeTab === "site" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique à barres des anomalies par site */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Anomalies par site</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={anomaliesBySite}
                    margin={{ top: 5, right: 30, left: 20, bottom: 70 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="siteName" 
                      angle={-45} 
                      textAnchor="end" 
                      height={70}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="anomalyCount" 
                      name="Nombre d'anomalies" 
                      fill="#8884d8" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique en camembert de la répartition des anomalies */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Répartition des anomalies par site</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={prepareAnomaliesBySiteForPie()}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {prepareAnomaliesBySiteForPie().map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS_SITE[index % COLORS_SITE.length]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} anomalies`, "Quantité"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === "status" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique à barres des statuts par site */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Statuts d'anomalies par site</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={prepareStatusData()}
                    margin={{ top: 5, right: 30, left: 20, bottom: 70 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={70} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="enAttente" 
                      name="En attente" 
                      stackId="a" 
                      fill={COLORS_STATUS.enAttente} 
                    />
                    <Bar 
                      dataKey="enCours" 
                      name="En cours" 
                      stackId="a" 
                      fill={COLORS_STATUS.enCours} 
                    />
                    <Bar 
                      dataKey="terminee" 
                      name="Terminée" 
                      stackId="a" 
                      fill={COLORS_STATUS.terminee} 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique en camembert des statuts (vue globale) */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Répartition globale par statut</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={prepareStatusDataGlobal()}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {prepareStatusDataGlobal().map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color} 
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} anomalies`, "Quantité"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === "priority" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique à barres des priorités par site */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Priorités d'anomalies par site</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={preparePriorityData()}
                    margin={{ top: 5, right: 30, left: 20, bottom: 70 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={70} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="faible" 
                      name="Faible" 
                      stackId="a" 
                      fill={COLORS_PRIORITY.faible} 
                    />
                    <Bar 
                      dataKey="moyenne" 
                      name="Moyenne" 
                      stackId="a" 
                      fill={COLORS_PRIORITY.moyenne} 
                    />
                    <Bar 
                      dataKey="haute" 
                      name="Haute" 
                      stackId="a" 
                      fill={COLORS_PRIORITY.haute} 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Graphique en camembert des priorités (vue globale) */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Répartition globale par priorité</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={preparePriorityDataGlobal()}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {preparePriorityDataGlobal().map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color} 
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} anomalies`, "Quantité"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Tableau récapitulatif */}
        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Résumé par site</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Site
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    En attente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    En cours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Terminée
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priorité haute
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {anomaliesBySite.map((site, index) => {
                  const statusData = anomaliesByStatus.find(s => s.siteId === site.siteId);
                  const priorityData = anomaliesByPriority.find(p => p.siteId === site.siteId);
                  
                  return (
                    <tr key={site.siteId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {site.siteName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {site.siteCode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {site.anomalyCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {statusData ? statusData.statusCounts.enAttente : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {statusData ? statusData.statusCounts.enCours : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {statusData ? statusData.statusCounts.terminee : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {priorityData ? priorityData.priorityCounts.haute : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}