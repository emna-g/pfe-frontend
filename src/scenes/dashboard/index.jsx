import React, { useState } from 'react';
import { Maximize2, Minimize2, RefreshCw, ExternalLink } from 'lucide-react';

const Dashboard = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
 
  const dashboardUrl = "http://192.168.1.99:5601/app/dashboards#/view/bb76ab23-fa89-4e5e-9767-e3abfd91cef1?embed=true&_g=(refreshInterval%3A(pause%3A!t%2Cvalue%3A60000)%2Ctime%3A(from%3Anow-1y%2Cto%3Anow))&show-top-menu=true&show-time-filter=true";
 
  const handleRefresh = () => {
    setIsLoading(true);
    const iframe = document.getElementById('dashboard-iframe');
    if (iframe) {
      iframe.src = iframe.src;
    }
  };
 
  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
 
  const openInNewTab = () => {
    window.open(dashboardUrl, '_blank');
  };
 
  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  return (
    <div className="w-full h-full bg-gray-50 p-4">
      <div className={`bg-white rounded-lg shadow-lg ${isFullscreen ? 'fixed inset-4 z-50' : 'max-w-6xl mx-auto'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <h2 className="text-lg font-semibold text-gray-800">Dashboard Analytics</h2>
          </div>
         
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRefresh}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-md transition-colors"
              title="Actualiser"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
           
            <button
              onClick={openInNewTab}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-md transition-colors"
              title="Ouvrir dans un nouvel onglet"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
           
            <button
              onClick={handleFullscreen}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-md transition-colors"
              title={isFullscreen ? "Réduire" : "Plein écran"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
       
        {/* Dashboard Content */}
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
              <div className="flex flex-col items-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="text-sm text-gray-600">Chargement du dashboard...</p>
              </div>
            </div>
          )}
         
          <iframe
            id="dashboard-iframe"
            src={dashboardUrl}
            className={`w-full border-0 rounded-b-lg ${
              isFullscreen ? 'h-[calc(100vh-120px)]' : 'h-[600px]'
            }`}
            title="Kibana Dashboard"
            onLoad={handleIframeLoad}
            style={{
              background: 'white'
            }}
          />
        </div>
       
        {/* Footer info */}
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Données en temps réel • Actualisation automatique: 60s</span>
            <span>Kibana Dashboard</span>
          </div>
        </div>
      </div>
     
      {/* Fullscreen overlay backdrop */}
      {isFullscreen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={handleFullscreen}
        />
      )}
    </div>
  );
};

export default Dashboard;