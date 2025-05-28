import axiosInstance from "./api/axiosInstance";

const AlertService = {
  // Récupérer toutes les alertes
  getAlerts: async () => {
    try {
      const response = await axiosInstance.get("/alerts");
      console.log("Alertes récupérées:", response.data.data.alerts);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Marquer une alerte comme lue
  markAsRead: async (alertId) => {
    try {
      const response = await axiosInstance.patch(`/alerts/${alertId}/mark-read`);
      console.log(`Alerte ${alertId} marquée comme lue`,response.data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};
  
export default AlertService;