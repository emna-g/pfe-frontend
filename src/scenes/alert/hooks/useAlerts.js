import { useState, useEffect, useCallback } from 'react';
import AlertService from '../../../services/alertService';
import AuthService from '../../../services/authService';

/**
 * Hook personnalisé pour la gestion des alertes
 * Fournit des fonctions pour récupérer et marquer les alertes comme lues
 */
const useAlerts = () => {
  // États
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charge toutes les alertes depuis l'API
   */
const fetchAlerts = useCallback(async () => {
  setLoading(true);
  setError(null);
  try {
    const response = await AlertService.getAlerts();
    console.log('Alertes récupéréesssss:', response.data.alerts);
    const alertsArray = response.data?.alerts?.map(alert => ({
      ...alert,
      alert_name: alert.alertName // Ajout du champ alias
    })) || [];

    setAlerts(alertsArray);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, []);

const markAlertAsRead = useCallback(async (alertId) => {
  try {
    await AlertService.markAsRead(alertId);
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
  } catch (err) {
    setError(err.message);
  }
}, []);

  // Charger toutes les alertes au montage du composant
  useEffect(() => {
    if (AuthService.isAuthenticated()) {
      fetchAlerts();
    }
  }, [fetchAlerts]);

  return {
    // États
    alerts,
    loading,
    error,
    
    // Actions
    fetchAlerts,
    markAlertAsRead,
  };
};

export default useAlerts;