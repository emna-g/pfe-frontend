import axiosInstance from "../api/axiosInstance";

const LogService = {
  // Récupération de tous les logs
  getAllLogs: async (params = {}) => {
    try {
      const response = await axiosInstance.get("/logs", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Récupération d'un log spécifique par ID
  getLogById: async (id) => {
    try {
      const response = await axiosInstance.get(`/logs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Recherche de logs
  searchLogs: async (searchTerm) => {
    try {
      const response = await axiosInstance.get(`/logs/search`, {
        params: { term: searchTerm }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Filtrage des logs par date
  filterLogsByDate: async (startDate, endDate) => {
    try {
      const response = await axiosInstance.get(`/logs/filter`, {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default LogService;