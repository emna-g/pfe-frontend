// Importation des hooks de React
import { useState, useEffect, useCallback } from 'react';
// Importation du service qui contient les fonctions pour récupérer les logs
import LogService from '../../../services/logService';

/**
 * Hook personnalisé pour gérer la liste de tous les logs avec pagination et recherche.
 * @param {Object} options - Options pour configurer le comportement du hook
 * @returns {Object} - Un objet contenant l'état et les fonctions nécessaires pour gérer la liste des logs
 */
const useLogList = (options = {}) => {
  // Options par défaut
  const defaultOptions = {
    initialPage: 1,
    initialLimit: 10,
    initialSearch: '',
    ...options
  };

  // États
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(defaultOptions.initialPage);
  const [limit, setLimit] = useState(defaultOptions.initialLimit);
  const [search, setSearch] = useState(defaultOptions.initialSearch);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [columns, setColumns] = useState([]);

  // Générer dynamiquement les colonnes basées sur le premier log reçu
  const generateColumnsFromLogs = useCallback((logs) => {
    if (!logs || logs.length === 0) return [];
    
    // Prendre le premier log comme référence pour les colonnes
    const firstLog = logs[0];
    
    // Extraire toutes les clés uniques de tous les logs
    const allKeys = new Set();
    logs.forEach(log => {
      Object.keys(log).forEach(key => {
        allKeys.add(key);
      });
    });
    
    // Créer les définitions de colonnes
    const generatedColumns = Array.from(allKeys)
      .filter(key => key !== 'id') // Exclure la colonne ID qui est utilisée pour l'identifiant unique
      .map(key => ({
        field: key,
        headerName: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '), // Formater le nom d'en-tête
        flex: 1,
        // Style spécial pour les niveaux (info, warning, error)
        ...(key === 'level' && {
          cellClassName: (params) => {
            const value = params.value ? params.value.toUpperCase() : '';
            return value === "ERROR"
              ? "name-column--error"
              : value === "WARNING"
                ? "name-column--warning"
                : "name-column--success";
          }
        }),
        // Formatter pour les dates
        ...(key.includes('date') && {
          valueFormatter: (params) => {
            if (!params.value) return '';
            return new Date(params.value).toLocaleString();
          }
        })
      }));
    
    // Ajouter la colonne ID en premier si elle existe
    if (firstLog.hasOwnProperty('id')) {
      return [
        { field: 'id', headerName: 'ID', width: 90 },
        ...generatedColumns
      ];
    }
    
    return generatedColumns;
  }, []);

  // Fonction pour récupérer les logs
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await LogService.getAllLogs(page, limit, search);
      
      if (data && Array.isArray(data.logs)) {
        setLogs(data.logs);
        setTotalItems(data.totalItems);
        setTotalPages(data.totalPages);
        
        // Générer les colonnes seulement si elles ne sont pas déjà définies
        if (!columns.length && data.logs.length > 0) {
          const generatedColumns = generateColumnsFromLogs(data.logs);
          setColumns(generatedColumns);
        }
      } else {
        setLogs([]);
        setError("Aucun log trouvé");
      }
    } catch (err) {
      console.error("Erreur lors de la récupération des logs:", err);
      setError(err.message || "Erreur lors de la récupération des logs");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, columns.length, generateColumnsFromLogs]);

  // Récupérer les logs au chargement et quand les filtres changent
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Fonction pour changer de page
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // Fonction pour changer le nombre d'éléments par page
  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1); // Revenir à la première page lors du changement de limite
  };

  // Fonction pour rechercher
  const handleSearch = (searchTerm) => {
    setSearch(searchTerm);
    setPage(1); // Revenir à la première page lors d'une nouvelle recherche
  };

  // Fonction pour rafraîchir manuellement les données
  const refresh = () => {
    fetchLogs();
  };

  return {
    logs,
    loading,
    error,
    page,
    limit,
    search,
    totalItems,
    totalPages,
    columns,
    handlePageChange,
    handleLimitChange,
    handleSearch,
    refresh
  };
};

export default useLogList;