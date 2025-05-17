// Importation des hooks de React
import { useState, useEffect, useCallback } from 'react';
// Importation du service qui contient les fonctions pour récupérer les logs
import LogService from '../../../services/logService';

/**
 * Hook personnalisé pour gérer le filtrage des logs.
 * @param {Object} initialFilters - Filtres initiaux passés au hook, si présents.
 * @returns {Object} - Un objet contenant l'état et les fonctions nécessaires pour gérer le filtrage des logs.
 */
const useLogFilter = (initialFilters = {}) => {
  // Filtres par défaut
  const defaultFilters = {
    logFile: null, // Changé de "" à null pour mieux gérer la sélection initiale
    timeFilterType: "last",
    lastValue: 1,
    lastUnit: "day",
    fromDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    toDate: new Date(),
    lineLimit: 100
  };

  // États
  const [filters, setFilters] = useState({ ...defaultFilters, ...initialFilters });
  const [logs, setLogs] = useState([]);
  const [logFiles, setLogFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [columns, setColumns] = useState([]);
  const [selectedLogFile, setSelectedLogFile] = useState(null);

  // Générer dynamiquement les colonnes basées sur le premier log reçu
  const generateColumnsFromLogs = (logs) => {
    if (!logs || logs.length === 0) return [];
    
    // Prendre le premier log comme référence pour les colonnes
    const firstLog = logs[0];
    
    // Extraire toutes les clés uniques de tous les logs pour s'assurer de capturer toutes les colonnes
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
        })
      }));
    
    // Ajouter la colonne ID en premier
    return [
      { field: 'id', headerName: 'ID', width: 90 },
      ...generatedColumns
    ];
  };

  // Mise à jour du fichier de log sélectionné
  const updateSelectedLogFile = (logFile) => {
    setSelectedLogFile(logFile);
    setFilters(prev => ({ ...prev, logFile }));
    
    // Si le fichier de log a des colonnes définies, utiliser celles-ci
    if (logFile && Array.isArray(logFile.columns) && logFile.columns.length > 0) {
      const gridColumns = logFile.columns.map(column =>
        typeof column === "string"
          ? {
              field: column,
              headerName: column.charAt(0).toUpperCase() + column.slice(1).replace(/_/g, ' '),
              flex: 1
            }
          : {
              field: column.field,
              headerName: column.displayName || column.field,
              flex: 1,
              ...(column.type === 'level' && {
                cellClassName: (params) => {
                  const value = params.value ? params.value.toUpperCase() : '';
                  return value === "ERROR"
                    ? "name-column--error"
                    : value === "WARNING"
                      ? "name-column--warning"
                      : "name-column--success";
                }
              })
            }
      );
      setColumns(gridColumns);
    } else {
      // Sans colonnes prédéfinies, on réinitialise (elles seront générées lors de la réception des logs)
      setColumns([]);
    }
  };

  // Chargement des fichiers de logs
  useEffect(() => {
    const fetchLogFiles = async () => {
      setLoading(true);
      try {
        const files = await LogService.getLogFiles();
        setLogFiles(files);
        
        // Si un fichier est présent par défaut dans les filtres, le sélectionner
        if (filters.logFile) {
          const selectedFile = files.find(f => 
            (typeof filters.logFile === 'string' && f.name === filters.logFile) || 
            (filters.logFile && filters.logFile.name === f.name)
          );
          if (selectedFile) {
            updateSelectedLogFile(selectedFile);
          }
        }
        
        setLoading(false);
      } catch (err) {
        setError("Impossible de charger la liste des fichiers de logs");
        setLoading(false);
      }
    };

    fetchLogFiles();
  }, []);

  // Mise à jour d'un filtre spécifique
  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // Mise à jour de plusieurs filtres
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Application des filtres et récupération des logs
  const applyFilters = useCallback(async () => {
    if (!filters.logFile) {
      setError("Veuillez sélectionner un fichier de logs");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const data = await LogService.getFilteredLogs(filters);
      
      // Vérifier si les données sont reçues correctement
      if (Array.isArray(data) && data.length > 0) {
        setLogs(data);
        
        // Si aucune colonne n'est définie ou si elles sont vides, générer dynamiquement
        if (!columns.length) {
          const generatedColumns = generateColumnsFromLogs(data);
          setColumns(generatedColumns);
        }
      } else {
        setLogs([]);
        // Afficher un message si aucun log trouvé
        setError("Aucun log trouvé pour les critères sélectionnés");
      }
    } catch (err) {
      console.error("Erreur dans applyFilters:", err);
      setError(err.message || 'Erreur lors du filtrage des logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters, columns]);

  // Réinitialisation des filtres
  const resetFilters = useCallback(() => {
    setFilters({ ...defaultFilters, ...initialFilters });
    setSelectedLogFile(null);
  }, [initialFilters]);

  // Retour des états et fonctions
  return {
    filters,
    logs,
    loading,
    error,
    logFiles,
    updateFilter,
    updateFilters,
    applyFilters,
    resetFilters,
    updateSelectedLogFile,
    columns
  };
};

export default useLogFilter;