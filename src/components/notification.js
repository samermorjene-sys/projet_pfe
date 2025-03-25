import React, { useState } from 'react';
import { Bell, X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

// Types de notifications avec des styles personnalisés
const NotificationTypes = {
  SUCCESS: {
    type: 'success',
    icon: CheckCircle,
    colors: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      iconBg: 'bg-emerald-100'
    }
  },
  ERROR: {
    type: 'error',
    icon: AlertCircle,
    colors: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      iconBg: 'bg-red-100'
    }
  },
  WARNING: {
    type: 'warning',
    icon: AlertTriangle,
    colors: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      iconBg: 'bg-amber-100'
    }
  },
  INFO: {
    type: 'info',
    icon: Info,
    colors: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      iconBg: 'bg-blue-100'
    }
  }
};

const NotificationCard = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Mise à jour disponible',
      message: 'Une nouvelle version de l\'application est prête à être installée.',
      type: NotificationTypes.INFO,
      timestamp: '2 min'
    },
    {
      id: 2,
      title: 'Tâche terminée',
      message: 'Votre rapport a été généré avec succès.',
      type: NotificationTypes.SUCCESS,
      timestamp: '10 min'
    },
    {
      id: 3,
      title: 'Abonnement',
      message: 'Votre abonnement arrive à expiration dans 7 jours.',
      type: NotificationTypes.WARNING,
      timestamp: '1 heure'
    }
  ]);

  // Supprimer une notification
  const removeNotification = (id) => {
    setNotifications(notifications.filter(notif => notif.id !== id));
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* En-tête */}
      <div className="bg-blue-600 text-white p-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Bell className="w-6 h-6" />
          <h2 className="text-xl font-semibold">Notifications</h2>
        </div>
        <span className="bg-blue-500 text-white rounded-full px-3 py-1 text-sm font-medium">
          {notifications.length}
        </span>
      </div>

      {/* Liste des notifications */}
      <div className="divide-y divide-gray-100">
        {notifications.map((notification) => {
          const NotifType = notification.type;
          const IconComponent = NotifType.icon;

          return (
            <div 
              key={notification.id}
              className={`
                p-4 flex items-start space-x-4 
                ${NotifType.colors.bg} 
                ${NotifType.colors.border}
                border-l-4 
                hover:bg-opacity-75 
                transition-all duration-300
              `}
            >
              {/* Icône */}
              <div className={`
                p-2 rounded-full 
                ${NotifType.colors.iconBg} 
                ${NotifType.colors.text}
              `}>
                <IconComponent className="w-5 h-5" />
              </div>

              {/* Contenu */}
              <div className="flex-grow">
                <div className={`font-semibold ${NotifType.colors.text}`}>
                  {notification.title}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {notification.message}
                </p>
                <div className="text-xs text-gray-500 mt-2">
                  {notification.timestamp}
                </div>
              </div>

              {/* Bouton de fermeture */}
              <button 
                onClick={() => removeNotification(notification.id)}
                className="
                  text-gray-400 hover:text-gray-600 
                  focus:outline-none transition-colors
                "
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          );
        })}

        {/* Message si pas de notifications */}
        {notifications.length === 0 && (
          <div className="p-6 text-center text-gray-500 bg-gray-50">
            <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Aucune notification pour le moment</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCard;