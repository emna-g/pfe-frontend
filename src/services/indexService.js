// src/services/indexService.js
import axiosInstance from "./api/axiosInstance";

const IndexService = {
  /**
   * Récupère tous les index avec pagination et recherche
   * @param {number} page - Numéro de page (commence à 1)
   * @param {number} limit - Nombre d'éléments par page
   * @param {string} search - Terme de recherche
   * @returns {Promise<Object>} - Résultat avec les index et métadonnées
   */
  async getAllIndexes(page = 1, limit = 10, search = '') {
    try {
      // Construire les paramètres de requête
      const params = {
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
      };

      // CORRECTION: Utiliser seulement le chemin relatif (baseURL contient déjà /api)
      const response = await axiosInstance.get('/indexes/allIndexes', { params });
      
      if (response.data.success) {
        // Transformer les données pour correspondre au format attendu par le hook
        const indexes = response.data.data.map((item, index) => ({
          id: item.id || item._id || `index-${index}`,
          site: item.site,
          type: item.type,
          path: item.path,
          created_at: item.created_at,
          _score: item._score,
          _ignored: item._ignored,
          _index: item._index,
          ...item // Inclure tous les autres champs
        }));

        return {
          logs: indexes, // Garder 'logs' pour compatibilité avec le hook existant
          totalItems: response.data.total || indexes.length,
          totalPages: Math.ceil((response.data.total || indexes.length) / limit),
          currentPage: page,
          limit
        };
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des index');
      }
    } catch (error) {
      console.error('Erreur dans getAllIndexes:', error);
      const message = error.response?.data?.message || error.message || 'Impossible de récupérer les index';
      throw new Error(message);
    }
  },

  /**
   * Récupère un index spécifique par ID
   * @param {string} id - Identifiant de l'index
   * @returns {Promise<Object>} - L'index demandé
   */
  async getIndexById(id) {
    try {
      // CORRECTION: Utiliser seulement le chemin relatif (baseURL contient déjà /api)
      const response = await axiosInstance.get(`/indexes/${id}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Index non trouvé');
      }
    } catch (error) {
      console.error('Erreur dans getIndexById:', error);
      const message = error.response?.data?.message || error.message || 'Impossible de récupérer l\'index';
      throw new Error(message);
    }
  },

  /**
   * Ajoute un nouvel index
   * @param {Object} indexData - Données du nouvel index
   * @returns {Promise<Object>} - L'index créé
   */
  async addIndex(indexData) {
    try {
      // CORRECTION: Utiliser seulement le chemin relatif (baseURL contient déjà /api)
      const response = await axiosInstance.post('/indexes/newindex', indexData);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création de l\'index');
      }
    } catch (error) {
      console.error('Erreur dans addIndex:', error);
      const message = error.response?.data?.message || error.message || 'Impossible de créer l\'index';
      throw new Error(message);
    }
  },

  

  /**
   * Supprime un index
   * @param {string} id - Identifiant de l'index à supprimer
   * @returns {Promise<boolean>} - True si suppression réussie
   */
  async deleteIndex(id) {
    try {
      // CORRECTION: Utiliser seulement le chemin relatif (baseURL contient déjà /api)
      const response = await axiosInstance.delete(`/indexes/${id}`);
      
      if (response.data.success) {
        return true;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la suppression de l\'index');
      }
    } catch (error) {
      console.error('Erreur dans deleteIndex:', error);
      const message = error.response?.data?.message || error.message || 'Impossible de supprimer l\'index';
      throw new Error(message);
    }
  },

  /**
   * Recherche des index avec des filtres avancés
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Object>} - Résultats de la recherche
   */
  async searchIndexes(filters) {
    try {
      // CORRECTION: Utiliser seulement le chemin relatif (baseURL contient déjà /api)
      const response = await axiosInstance.get('/indexes/allIndexes', { params: filters });
      
      if (response.data.success) {
        return {
          logs: response.data.data, // Garder 'logs' pour compatibilité
          totalItems: response.data.total || response.data.data.length
        };
      } else {
        throw new Error(response.data.message || 'Erreur lors de la recherche');
      }
    } catch (error) {
      console.error('Erreur dans searchIndexes:', error);
      const message = error.response?.data?.message || error.message || 'Impossible d\'effectuer la recherche';
      throw new Error(message);
    }
  }
};

export default IndexService;