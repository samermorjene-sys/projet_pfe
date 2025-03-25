import React, { useEffect, useState } from "react";
import { Users, BarChart, Wallet, AlertTriangle, ListChecks } from "lucide-react";

const styles = {
  screen: {
    minHeight: '30vh',
    backgroundColor: '#f9fafb',
    padding: '5px',
    marginTop: '-330px', 
    marginRight: '350px', 
    
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '50px',
       
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.3s ease-in-out',
    marginTop: '-27px', // Added margin-top to cards
    
  },
  cardHover: {
    transform: 'translateY(-0.5rem)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
  },
  accentLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '4px',
    backgroundColor: '#1e40af', // blue-800
  },
  cardContent: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
  },
  iconWrapper: {
    marginRight: '1.5rem',
    marginTop: '0.5rem', // Added margin-top to icon wrapper
    backgroundColor: '#dbeafe', // blue-50
    padding: '0.75rem',
    borderRadius: '9999px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  icon: {
    color: '#2563eb', // blue-600
    width: '24px',
    height: '24px',
  },
  label: {
    fontSize: '0.875rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#6b7280', // gray-500
    marginBottom: '0.25rem',
    marginTop: '0.5rem', // Added margin-top to label
    marginRight: '0.5rem', // Added margin-right to label
  },
  value: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1e40af', // blue-800
    marginTop: '0.25rem', // Added margin-top to value
    marginRight: '0.5rem', // Added margin-right to value
  },

};

const icons = {
  users: <Users style={styles.icon} />, 
  technicians: <BarChart style={styles.icon} />, 
  admins: <Wallet style={styles.icon} />, 
  sites: <ListChecks style={styles.icon} />, 
  anomalies: <AlertTriangle style={styles.icon} />, 
  tasks: <ListChecks style={styles.icon} />, 
  checklists: <ListChecks style={styles.icon} />,
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const token = sessionStorage.getItem("token");
      const response = await fetch("http://localhost:3000/api/dashboard/stats", {
        headers: { Authorization: token },
      });
      const data = await response.json();
      setStats(data);
    };
    fetchStats();
  }, []);

  if (!stats) return (
    <div style={styles.loading}>
      Chargement...
    </div>
  );

  const cards = [
    { label: "Utilisateurs", value: stats.totalUsers, icon: icons.users },
    { label: "Techniciens", value: stats.totalTechnicians, icon: icons.technicians },
    { label: "Admins", value: stats.totalAdmins, icon: icons.admins },
    { label: "Sites", value: stats.totalSites, icon: icons.sites },
    { label: "Anomalies", value: stats.totalAnomalies, icon: icons.anomalies },
    { label: "Tâches", value: stats.totalTasks, icon: icons.tasks },
    { label: "Checklists", value: stats.totalChecklists, icon: icons.checklists },
  ];

  return (
    <div style={styles.screen}>
      <div style={styles.grid}>
        {cards.map((card, index) => (
          <div 
            key={index} 
            style={{
              ...styles.card,
              ':hover': styles.cardHover
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = styles.cardHover.transform;
              e.currentTarget.style.boxShadow = styles.cardHover.boxShadow;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = styles.card.boxShadow;
            }}
          >
            {/* Accent line */}
            <div style={styles.accentLine}></div>
            
            <div style={styles.cardContent}>
              <div style={styles.iconWrapper}>
                {card.icon}
              </div>
              <div style={{flexGrow: 1}}>
                <h2 style={styles.label}>
                  {card.label}
                </h2>
                <p style={styles.value}>
                  {card.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Adding a global style for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;