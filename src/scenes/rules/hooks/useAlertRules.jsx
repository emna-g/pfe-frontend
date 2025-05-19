import { useState, useEffect, useCallback } from 'react';
import AlertRulesService from '../../../services/alertRulesService';

/**
 * Hook personnalisé pour la gestion des règles d'alerte
 * Fournit des fonctions pour récupérer, créer, mettre à jour et supprimer des règles d'alerte
 */
const useAlertRules = () => {
  // États
  const [rules, setRules] = useState([]);
  const [currentRule, setCurrentRule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charge toutes les règles d'alerte depuis l'API
   */
  const fetchRules = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await AlertRulesService.getAllRules();
      setRules(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des règles d\'alerte');
      console.error('Erreur lors du chargement des règles d\'alerte:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Charge une règle d'alerte spécifique par son ID
   * @param {string} ruleId - ID de la règle à charger
   */
  const fetchRuleById = useCallback(async (ruleId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await AlertRulesService.getRuleById(ruleId);
      setCurrentRule(data);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors du chargement de la règle ${ruleId}`);
      console.error(`Erreur lors du chargement de la règle ${ruleId}:`, err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crée une nouvelle règle d'alerte
   * @param {Object} ruleData - Données de la nouvelle règle
   * @returns {Object} - Données de la règle créée
   */
  const createRule = useCallback(async (ruleData) => {
    setLoading(true);
    setError(null);
    try {
      const newRule = await AlertRulesService.createRule(ruleData);
      setRules(prevRules => [...prevRules, newRule]);
      return newRule;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création de la règle d'alerte");
      console.error("Erreur lors de la création de la règle d'alerte:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Met à jour une règle d'alerte existante
   * @param {string} ruleId - ID de la règle à mettre à jour
   * @param {Object} ruleData - Nouvelles données de la règle
   * @returns {Object} - Données mises à jour de la règle
   */
  const updateRule = useCallback(async (ruleId, ruleData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedRule = await AlertRulesService.updateRule(ruleId, ruleData);
      
      // Mettre à jour la liste des règles
      setRules(prevRules => 
        prevRules.map(rule => 
          rule.id === ruleId ? updatedRule : rule
        )
      );
      
      // Mettre à jour la règle courante si c'est celle qui est modifiée
      if (currentRule && currentRule.id === ruleId) {
        setCurrentRule(updatedRule);
      }
      
      return updatedRule;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de la mise à jour de la règle ${ruleId}`);
      console.error(`Erreur lors de la mise à jour de la règle ${ruleId}:`, err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentRule]);

  /**
   * Active une règle d'alerte
   * @param {string} ruleId - ID de la règle à activer
   * @returns {boolean} - Indique si l'activation a réussi
   */
  const enableRule = useCallback(async (ruleId) => {
    setLoading(true);
    setError(null);
    try {
      const updatedRule = await AlertRulesService.enableRule(ruleId);
      
      // Mettre à jour la liste des règles
      setRules(prevRules => 
        prevRules.map(rule => 
          rule.id === ruleId ? { ...rule, isActive: true, ...updatedRule } : rule
        )
      );
      
      return true;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de l'activation de la règle ${ruleId}`);
      console.error(`Erreur lors de l'activation de la règle ${ruleId}:`, err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Désactive une règle d'alerte
   * @param {string} ruleId - ID de la règle à désactiver
   * @returns {boolean} - Indique si la désactivation a réussi
   */
  const disableRule = useCallback(async (ruleId) => {
    setLoading(true);
    setError(null);
    try {
      const updatedRule = await AlertRulesService.disableRule(ruleId);
      
      // Mettre à jour la liste des règles
      setRules(prevRules => 
        prevRules.map(rule => 
          rule.id === ruleId ? { ...rule, isActive: false, ...updatedRule } : rule
        )
      );
      
      return true;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de la désactivation de la règle ${ruleId}`);
      console.error(`Erreur lors de la désactivation de la règle ${ruleId}:`, err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Supprime une règle d'alerte par son ID
   * @param {string} ruleId - ID de la règle à supprimer
   * @returns {boolean} - Indique si la suppression a réussi
   */
  const deleteRule = useCallback(async (ruleId) => {
    setLoading(true);
    setError(null);
    try {
      await AlertRulesService.deleteRule(ruleId);
      
      // Supprimer la règle de la liste
      setRules(prevRules => prevRules.filter(rule => rule.id !== ruleId));
      
      // Réinitialiser la règle courante si elle vient d'être supprimée
      if (currentRule && currentRule.id === ruleId) {
        setCurrentRule(null);
      }
      
      return true;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de la suppression de la règle ${ruleId}`);
      console.error(`Erreur lors de la suppression de la règle ${ruleId}:`, err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [currentRule]);

  // Charger toutes les règles au montage du composant
  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  return {
    // États
    rules,
    currentRule,
    loading,
    error,
    
    // Actions
    fetchRules,
    fetchRuleById,
    createRule,
    updateRule,
    enableRule,
    disableRule,
    deleteRule,
  };
};

export default useAlertRules;