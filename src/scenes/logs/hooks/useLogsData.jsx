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
    logFile: "",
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




  // Mise à jour du fichier de log sélectionné
  const updateSelectedLogFile = (logFile) => {
    setSelectedLogFile(logFile);
    if (logFile && Array.isArray(logFile.columns)) {
      const gridColumns = logFile.columns.map(column =>
        typeof column === "string"
          ? {
              field: column,
              headerName: column,
              flex: 1
            }
          : {
              field: column.field,
              headerName: column.displayName || column.field,
              flex: 1,
              ...(column.type === 'level' && {
                cellClassName: (params) => {
                  return params.value === "ERROR"
                    ? "name-column--error"
                    : params.value === "WARNING"
                      ? "name-column--warning"
                      : "name-column--success";
                }
              })
            }
      );
      setColumns(gridColumns);
      console.log("gridColumns", gridColumns);
    } else {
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
    setLoading(true);
    setError(null);

    try {
      const data = await LogService.getFilteredLogs(filters);
      setLogs(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du filtrage des logs');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Réinitialisation des filtres
  const resetFilters = useCallback(() => {
    setFilters({ ...defaultFilters, ...initialFilters });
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
