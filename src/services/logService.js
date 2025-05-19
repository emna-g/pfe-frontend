import axiosInstance from "./api/axiosInstance";

const LogService = {
  getFilteredLogs: async ({ logFile, timeFilterType, fromDate, toDate, lastValue, lastUnit, lineLimit }) => {
    try {
      // Préparation des paramètres de la requête
      let params = {
        lineLimit,
        timeFilterType
      };
      
      // Si logFile est un objet avec une propriété name, on envoie seulement le nom
      if (logFile && typeof logFile === 'object' && logFile.name) {
        params.name = logFile.name;
      } else if (typeof logFile === 'string') {
        params.name = logFile;
      }
  
      if (timeFilterType === 'last') {
        params = { ...params, lastValue, lastUnit };
      } else if (timeFilterType === 'range') {
        params = {
          ...params,
          fromDate: fromDate instanceof Date ? fromDate.toISOString() : fromDate,
          toDate: toDate instanceof Date ? toDate.toISOString() : toDate
        };
      }
  
      // Envoi de la requête GET avec les paramètres
      const response = await axiosInstance.get("/logs/filtredlogs", { params });
      console.log("Réponse de l'API:", response.data.data.logs);
      // Retourne la réponse sous forme de JSON
      return response.data.data.logs; 
  
    } catch (error) {
      console.error("Erreur lors du filtrage des logs:", error);
      throw error;
    }
  },
  
  getLogFiles: async () => {
    try {
      const response = await axiosInstance.get("/indexes/allIndexes");
      const logs = response.data.data;
      
      // On transforme le format de retour pour inclure à la fois le nom et les colonnes
      return logs.map(log => ({
        name: "monitoring-" + log.site + "-" + log.type,
        site: log.site,
        type: log.type,
        columns: log.columns || [] 
      }));
    } catch (error) {
      console.error("Erreur lors de la récupération des fichiers de logs:", error);
      throw error;
    }
  },
  
  // Nouvelle fonction pour récupérer tous les logs
  getAllLogs: async (page = 1, limit = 10, search = '') => {
    try {
      const params = {
        page,
        limit,
        search
      };
      
      const response = await axiosInstance.get("/logs/alllogs", { params });
      console.log("Récupération de tous les logs:", response.data);
      
      // Retourne les logs et les métadonnées de pagination
      return {
        logs: response.data.data.logs || [],
        totalItems: response.data.data.totalItems || 0,
        totalPages: response.data.data.totalPages || 1,
        currentPage: response.data.data.currentPage || 1
      };
    } catch (error) {
      console.error("Erreur lors de la récupération de tous les logs:", error);
      throw error;
    }
  }
};  

export default LogService;