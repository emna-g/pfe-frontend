// src/scenes/logs/hooks/useIndexesList.jsx
import { useState, useEffect, useCallback } from 'react';
import IndexService from '../../../services/indexService';

/**
 * Hook personnalisé pour gérer la liste de tous les index avec pagination et recherche.
 * @param {Object} options - Options pour configurer le comportement du hook
 * @returns {Object} - Un objet contenant l'état et les fonctions nécessaires pour gérer la liste des index
 */
const useIndexesList = (options = {}) => {
  // Options par défaut
  const defaultOptions = {
    initialPage: 1,
    initialLimit: 10,
    initialSearch: '',
    ...options
  };

  // États
  const [logs, setLogs] = useState([]); // Garder 'logs' pour compatibilité avec le composant
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(defaultOptions.initialPage);
  const [limit, setLimit] = useState(defaultOptions.initialLimit);
  const [search, setSearch] = useState(defaultOptions.initialSearch);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [columns, setColumns] = useState([]);

  // Générer dynamiquement les colonnes basées sur le premier index reçu
  const generateColumnsFromIndexes = useCallback((indexes) => {
    if (!indexes || indexes.length === 0) return [];
    
    // Prendre le premier index comme référence pour les colonnes
    const firstIndex = indexes[0];
    
    // Extraire toutes les clés uniques de tous les index
    const allKeys = new Set();
    indexes.forEach(index => {
      Object.keys(index).forEach(key => {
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
        // Style spécial pour les types
        ...(key === 'type' && {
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
        ...(key.includes('created_at') && {
          valueFormatter: (params) => {
            if (!params.value) return '';
            return new Date(params.value).toLocaleString('fr-FR');
          }
        }),
        // Formatter pour les chemins (plus court)
        ...(key === 'path' && {
          minWidth: 200,
          valueFormatter: (params) => {
            if (!params.value) return '';
            // Afficher seulement les 50 derniers caractères si trop long
            if (params.value.length > 50) {
              return '...' + params.value.slice(-47);
            }
            return params.value;
          }
        }),
        // Formatter spécial pour les colonnes (afficher sous forme de liste)
        ...(key === 'columns' && {
          minWidth: 200,
          valueFormatter: (params) => {
            if (!params.value) return '';
            if (Array.isArray(params.value)) {
              return params.value.join(', ');
            }
            return params.value;
          }
        })
      }));
    
    // Ajouter la colonne ID en premier si elle existe
    if (firstIndex.hasOwnProperty('id')) {
      return [
        { field: 'id', headerName: 'ID', width: 90 },
        ...generatedColumns
      ];
    }
    
    return generatedColumns;
  }, []);

  // Fonction pour récupérer les index
  const fetchIndexes = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await IndexService.getAllIndexes(page, limit, search);
      
      if (data && Array.isArray(data.logs)) {
        setLogs(data.logs);
        setTotalItems(data.totalItems);
        setTotalPages(data.totalPages);
        
        // Générer les colonnes seulement si elles ne sont pas déjà définies
        if (!columns.length && data.logs.length > 0) {
          const generatedColumns = generateColumnsFromIndexes(data.logs);
          setColumns(generatedColumns);
        }
      } else {
        setLogs([]);
        setError("Aucun index trouvé");
      }
    } catch (err) {
      console.error("Erreur lors de la récupération des index:", err);
      setError(err.message || "Erreur lors de la récupération des index");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, columns.length, generateColumnsFromIndexes]);

  // Récupérer les index au chargement et quand les filtres changent
  useEffect(() => {
    fetchIndexes();
  }, [fetchIndexes]);

  // Fonction pour créer un nouveau site/index
  const createSite = useCallback(async (siteData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Validation côté client pour les colonnes
      if (!siteData.columns || !Array.isArray(siteData.columns) || siteData.columns.length === 0) {
        throw new Error("Au moins une colonne est requise");
      }

      // Nettoyer les colonnes (supprimer les espaces et les colonnes vides)
      const cleanedColumns = siteData.columns
        .map(col => col.trim())
        .filter(col => col.length > 0);

      if (cleanedColumns.length === 0) {
        throw new Error("Au moins une colonne valide est requise");
      }

      // Préparer les données avec les colonnes nettoyées
      const cleanedSiteData = {
        ...siteData,
        columns: cleanedColumns
      };
      
      const newSite = await IndexService.addIndex(cleanedSiteData);
      
      // Rafraîchir la liste après création
      await fetchIndexes();
      
      return { success: true, data: newSite };
    } catch (err) {
      console.error("Erreur lors de la création du site:", err);
      setError(err.message || "Erreur lors de la création du site");
      throw err; // Re-lancer l'erreur pour que le composant puisse la gérer
    } finally {
      setLoading(false);
    }
  }, [fetchIndexes]);

  // Fonction pour supprimer un index
  const deleteIndex = useCallback(async (id) => {
    try {
      setLoading(true);
      await IndexService.deleteIndex(id);
      
      // Rafraîchir la liste après suppression
      await fetchIndexes();
      
      return { success: true };
    } catch (err) {
      console.error("Erreur lors de la suppression de l'index:", err);
      setError(err.message || "Erreur lors de la suppression de l'index");
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchIndexes]);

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
    fetchIndexes();
  };

  return {
    logs, // Garder 'logs' pour compatibilité avec le composant existant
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
    refresh,
    deleteIndex, // Fonction pour supprimer un index
    createSite // Nouvelle fonction pour créer un site/index
  };
};

export default useIndexesList;