// src/scenes/logs/index.jsx
import { Box, useTheme } from "@mui/material";
import Header from "../../components/layout/Header";
import LogsDataGrid from "./components/LogsDataGrid";
import LogFilterPanel from "./components/FilterLog";
import useLogFilter from "./hooks/useLogsData";
import { tokens } from "../../config/theme";

const LogsPage = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Une seule instance du hook utilisée dans toute l'application
  const {
    logs,
    loading,
    error,
    filters,
    updateFilter,
    applyFilters,
    resetFilters,
    logFiles,
    columns, 
    updateSelectedLogFile
  } = useLogFilter();

  // Ajout d'un log pour déboguer les colonnes au niveau du composant parent

  return (
    <Box m="20px" sx={{ display: "flex", flexDirection: "column", height: "calc(100vh - 60px)" }}>
      <Header
        title="Logs"
        subtitle="Historique des événements système"
        sx={{ mb: 2 }}
      />
      
      {/* Panneau de filtres - passage de toutes les props nécessaires */}
      <LogFilterPanel 
        filters={filters}
        loading={loading}
        logFiles={logFiles}
        updateFilter={updateFilter}
        applyFilters={applyFilters}
        resetFilters={resetFilters}
        updateSelectedLogFile={updateSelectedLogFile}
      />
      
      {/* Grille d'affichage des logs */}
      <Box sx={{ 
        flexGrow: 1, 
        overflow: "auto", 
        background: `${theme.palette.mode === 'dark' ? colors.primary[400] : '#fff'} !important`,
        borderRadius: "4px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}>
        <LogsDataGrid logs={logs} loading={loading} columns={columns}/>
        
        {/* Affichage des erreurs s'il y en a */}
        {error && (
          <Box sx={{ p: 2, color: colors.redAccent[500] }}>
            {error}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default LogsPage;