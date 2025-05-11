import React, { useState, useEffect } from 'react';
import { Bell,  AlertTriangle, MessageSquare, MapPin, FileCheck, Users } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const NotificationCard = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: { Authorization: token },
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des notifications');
      }
      
      const data = await response.json();
      setNotifications(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 
          Authorization: token,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors du marquage de la notification');
      }
      
      setNotifications(notifications.map(notif => 
        notif._id === id ? { ...notif, isRead: true } : notif
      ));
    } catch (err) {
      setError(err.message);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'site':
        return <MapPin className="h-5 w-5 text-white" />;
      case 'checklist':
        return <FileCheck className="h-5 w-5 text-white" />;
      case 'anomaly':
        return <AlertTriangle className="h-5 w-5 text-white" />;
      case 'comment':
        return <MessageSquare className="h-5 w-5 text-white" />;
      case 'chat':
        return <MessageSquare className="h-5 w-5 text-white" />;
      case 'invitation':
        return <Users className="h-5 w-5 text-white" />;
      default:
        return <Bell className="h-5 w-5 text-white" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const cardStyle = {
    marginLeft: '780px',
    marginTop: '-390px',
    };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 max-w-md w-full" style={cardStyle}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Notifications</h2>
          <div className="h-5 w-5 rounded-full bg-blue-800 flex items-center justify-center">
            <Bell className="h-3 w-3 text-white" />
          </div>
        </div>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-start space-x-3">
              <div className="h-8 w-8 rounded-full bg-blue-100"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-blue-100 rounded w-3/4"></div>
                <div className="h-3 bg-blue-100 rounded w-full"></div>
                <div className="h-3 bg-blue-100 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 max-w-md w-full" style={cardStyle}>
        <div className="text-red-500">
          <p>Erreur: {error}</p>
          <button 
            onClick={fetchNotifications}
            className="mt-2 px-3 py-1 bg-blue-800 text-white rounded-md hover:bg-blue-900 transition"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden max-w-md w-full" style={cardStyle}>
      <div className="bg-blue-800 text-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Notifications</h2>
          {unreadCount > 0 && (
            <div className="bg-white text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">
              {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>
      
      <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto" style={{ height: '270px' }}>
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            Aucune notification
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif._id} 
              className={`p-4 hover:bg-gray-50 transition ${!notif.isRead ? 'bg-blue-50' : ''}`}
              onClick={() => !notif.isRead && markAsRead(notif._id)}
            >
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-blue-800 flex items-center justify-center flex-shrink-0">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <h3 className="font-medium text-gray-900">{notif.title}</h3>
                    {!notif.isRead && (
                      <span className="h-2 w-2 bg-blue-800 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                  <p className="text-xs text-gray-500 mt-2">{formatDate(notif.createdAt)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="bg-gray-50 p-3 text-center">
        <button 
          className="text-sm text-blue-800 font-medium hover:text-blue-900 transition"
          onClick={() => notifications.filter(n => !n.isRead).forEach(n => markAsRead(n._id))}
          disabled={unreadCount === 0}
        >
          Marquer tout comme lu
        </button>
      </div>
    </div>
  );
};

export default NotificationCard;