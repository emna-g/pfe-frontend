import axiosInstance from "./api/axiosInstance";

const AlertRulesService = {
  // Récupérer toutes les règles d'alerte
  getAllRules: async () => {
    try {
      const response = await axiosInstance.get("/alert-rules");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Récupérer une règle par son ID
  getRuleById: async (ruleId) => {
    try {
      const response = await axiosInstance.get(`/alert-rules/${ruleId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Créer une nouvelle règle d'alerte
  createRule: async (ruleData) => {
    try {
      const response = await axiosInstance.post("/alert-rules/add", ruleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Mettre à jour une règle d'alerte
  updateRule: async (ruleId, ruleData) => {
    try {
      const response = await axiosInstance.put(`/alert-rules/${ruleId}`, ruleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Activer une règle d'alerte
  enableRule: async (ruleId) => {
    try {
      const response = await axiosInstance.post(`/alert-rules/${ruleId}/enable`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Désactiver une règle d'alerte
  disableRule: async (ruleId) => {
    try {
      const response = await axiosInstance.post(`/alert-rules/${ruleId}/disable`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Supprimer une règle d'alerte
  deleteRule: async (ruleId) => {
    try {
      const response = await axiosInstance.delete(`/alert-rules/${ruleId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default AlertRulesService;