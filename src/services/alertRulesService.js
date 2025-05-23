import axiosInstance from "./api/axiosInstance";

const AlertRulesService = {
  // Récupérer toutes les règles d'alerte
  getAllRules: async () => {
    try {
      const response = await axiosInstance.get("/alert-rules");
      console.log("AlertRulesService.getAllRules", response.data.data);
      // Ajoute un champ id pour compatibilité DataGrid
      return response.data.data.rules.map((rule) => ({
        ...rule,
        id: rule.id || rule._id,
      }));
    } catch (error) {
      throw error;
    }
  },

  // Récupérer une règle par son ID
  getRuleById: async (ruleId) => {
    try {
      const response = await axiosInstance.get(`/alert-rules${ruleId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Créer une nouvelle règle d'alerte
  createRule: async (ruleData) => {
    try {
      console.log("Envoi de données pour création:", ruleData);
      const response = await axiosInstance.post("/alert-rules/add", ruleData);

      // Vérification de l'état de la réponse
      if (!response.data.success) {
        throw new Error(response.data.message || "Échec de la création de la règle");
      }

      return {
        ...response.data,
        data: response.data.data || {},
        id: response.data.data?.rule?.id || generateId(),
      };
    } catch (error) {
      console.error("Erreur lors de la création:", error.response?.data || error);
      // Transformer l'erreur pour l'affichage utilisateur
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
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
  },
};

// Helper functions
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

function translateKibanaError(message) {
  const translations = {
    "no such connector": "Connecteur non configuré",
    // ... autres traductions
  };
  return translations[message.toLowerCase()] || message;
}

export default AlertRulesService;