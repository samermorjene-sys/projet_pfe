import React, { useState, useEffect } from 'react';
import { Download, FileText, List, Loader } from 'lucide-react';
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 

// Service pour les requêtes API
export const checklistService = {
  getChecklists: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch("http://localhost:3000/api/checklists", {
      headers: { Authorization: token },
    });
    return response.json();
  },
  
  generateChecklistReport: async (checklistId) => {
    const token = sessionStorage.getItem("token");
    const response = await fetch(`http://localhost:3000/api/reports/anomalies/checklist/${checklistId}`, {
      headers: { Authorization: token },
    });
    return response.json();
  },
  
  generateAllReports: async () => {
    const token = sessionStorage.getItem("token");
    const response = await fetch("http://localhost:3000/api/reports/anomalies/all", {
      headers: { Authorization: token },
    });
    return response.json();
  },
  
  downloadReport: async (fileName) => {
    //const token = sessionStorage.getItem("token");
    window.open(`http://localhost:3000/api/reports/download/${fileName}`, '_blank');
  }
};

const ReportGenerator = () => {
  const [checklists, setChecklists] = useState([]);
  const [selectedChecklist, setSelectedChecklist] = useState('');
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    // Charger les checklists au chargement du composant
    const fetchChecklists = async () => {
      try {
        const data = await checklistService.getChecklists();
        setChecklists(data);
      } catch (error) {
        setMessage({ type: 'error', text: 'Erreur lors du chargement des checklists' });
      }
    };

    fetchChecklists();
  }, []);

  const handleGenerateReport = async () => {
    if (!selectedChecklist) {
      setMessage({ type: 'warning', text: 'Veuillez sélectionner une checklist' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await checklistService.generateChecklistReport(selectedChecklist);
      
      // Ajouter le nouveau rapport à la liste
      setRecentReports(prev => [response, ...prev.slice(0, 4)]);
      setMessage({ type: 'success', text: 'Rapport généré avec succès' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la génération du rapport' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAllReports = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await checklistService.generateAllReports();
      
      // Ajouter le nouveau rapport à la liste
      setRecentReports(prev => [response, ...prev.slice(0, 4)]);
      setMessage({ type: 'success', text: 'Rapport global généré avec succès' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la génération du rapport global' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = (fileName) => {
    checklistService.downloadReport(fileName);
  };

  return (
    <div
    className="min-h-screen bg-gray-50"
    style={{ marginTop: '60px', marginLeft: '250px' }}
  >
                    <Navbaracc />
                    <Sidebarsite />
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* En-tête */}
          <div className="bg-blue-800 px-6 py-4">
            <h1 className="text-2xl font-bold text-white flex items-center">
              <FileText className="mr-2" />
              Générateur de Rapports
            </h1>
            <p className="text-blue-100 mt-1">
              Générez et téléchargez des rapports PDF pour vos checklists et anomalies
            </p>
          </div>

          {/* Message d'alerte */}
          {message && (
            <div className={`px-6 py-3 border ${
              message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' :
              message.type === 'warning' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
              'bg-red-50 border-red-200 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 p-6">
            {/* Section génération de rapport */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">Générer un Rapport</h2>
              
              <div className="mb-6">
                <label htmlFor="checklist" className="block text-sm font-medium text-blue-700 mb-1">
                  Sélectionner une Checklist
                </label>
                <select
                  id="checklist"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedChecklist}
                  onChange={(e) => setSelectedChecklist(e.target.value)}
                >
                  <option value="">-- Sélectionner une checklist --</option>
                  {checklists.map((checklist) => (
                    <option key={checklist._id} value={checklist._id}>
                      {checklist.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleGenerateReport}
                  disabled={loading}
                  className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  {loading ? <Loader className="animate-spin mr-2" size={18} /> : <FileText className="mr-2" size={18} />}
                  Générer pour cette Checklist
                </button>

                <button
                  onClick={handleGenerateAllReports}
                  disabled={loading}
                  className="flex items-center justify-center px-4 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  {loading ? <Loader className="animate-spin mr-2" size={18} /> : <List className="mr-2" size={18} />}
                  Générer Rapport Global
                </button>
              </div>
            </div>

            {/* Section rapports récents */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">Rapports Récents</h2>
              
              {recentReports.length > 0 ? (
                <div className="space-y-4">
                  {recentReports.map((report, index) => (
                    <div key={index} className="border border-gray-200 rounded-md p-4 hover:bg-blue-50 transition duration-150">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-blue-800 truncate">{report.fileName}</p>
                          <p className="text-sm text-gray-500">Généré le {new Date().toLocaleDateString('fr-FR')}</p>
                        </div>
                        <button
                          onClick={() => handleDownloadReport(report.fileName)}
                          className="flex items-center justify-center p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full"
                        >
                          <Download size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-gray-400 space-y-2">
                  <FileText size={40} />
                  <p>Aucun rapport récent</p>
                  <p className="text-sm">Générez un rapport pour le voir ici</p>
                </div>
              )}
            </div>
          </div>

        
        </div>
      </div>
    </div>
  );
};

export default ReportGenerator;