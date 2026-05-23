import React from 'react';
import { Home, ArrowLeft, AlertCircle } from 'lucide-react';

const NotFound = () => {
  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-sky-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon et numéro 404 */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-32 h-32 bg-blue-100 rounded-full mb-6">
            <AlertCircle className="w-16 h-16 text-blue-500" />
          </div>
          <h1 className="text-8xl font-bold text-blue-600 mb-4">404</h1>
        </div>

        {/* Message principal */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-blue-800 mb-4">
            Oops! Page non trouvée
          </h2>
          <p className="text-lg text-blue-600 mb-2">
            La page que vous recherchez n'existe pas ou a été déplacée.
          </p>
          <p className="text-blue-500">
            Vérifiez l'URL ou utilisez les boutons ci-dessous pour naviguer.
          </p>
        </div>

        {/* Illustration décorative */}

        {/* Boutons d'action */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={handleGoHome}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <Home className="w-5 h-5 mr-2" />
            Retour à l'accueil
          </button>
          
          <button
            onClick={handleGoBack}
            className="inline-flex items-center px-6 py-3 bg-white text-blue-600 font-medium rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Page précédente
          </button>
        </div>

         {/* Footer */}
        <div className="mt-8 text-blue-400 text-sm">
          <p>Si le problème persiste, contactez l'assistance technique.</p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;