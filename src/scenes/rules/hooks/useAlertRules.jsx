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
      setError(err.message);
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
      setError(err.message);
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
      const response = await AlertRulesService.createRule(ruleData);
      setRules(prev => [...prev, response]);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur création règle");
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
      const response = await AlertRulesService.updateRule(ruleId, ruleData);
      setRules(prev => prev.map(rule => rule.id === ruleId ? response : rule));
      if (currentRule && currentRule.id === ruleId) setCurrentRule(response);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur mise à jour règle");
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
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: true, ...updatedRule } : rule // CHANGÉ: enabled au lieu de isActive
    ));
    return true;
  } catch (err) {
    setError(err.message);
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
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: false, ...updatedRule } : rule // CHANGÉ: enabled au lieu de isActive
    ));
    return true;
  } catch (err) {
    setError(err.message);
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
      setRules(prev => prev.filter(rule => rule.id !== ruleId));
      if (currentRule && currentRule.id === ruleId) setCurrentRule(null);
      return true;
    } catch (err) {
      setError(err.message);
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