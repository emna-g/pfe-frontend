import axiosInstance from "./api/axiosInstance";

const LogService = {
  getFilteredLogs: async ({ logFile, timeFilterType, fromDate, toDate, lastValue, lastUnit, lineLimit }) => {
    try {
      // Préparation des paramètres de la requête
      let params = {
        logFile,
        lineLimit,
        timeFilterType
      };
  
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
      const response = await axiosInstance.get("/logs/filter", { params });
  
      // Retourne la réponse sous forme de JSON
      return response.data; // Assure-toi que response.data est un objet JSON
  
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
  }
  
};  

export default LogService;
