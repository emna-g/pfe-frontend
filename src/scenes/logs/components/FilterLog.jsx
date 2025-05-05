import { Box, Grid, useTheme, Typography, Divider } from "@mui/material";
import { tokens } from "../../../config/theme";
import LogFileSelect from "./LogFileSelect";
import LineLimit from "./LineLimit";
import TimeFilterTabs from "./TimeFilterTabs";
import LastTimeFilter from "./LastTimeFilter";
import DateRangeFilter from "./DateRangeFilter";
import FilterButton from "./FilterButton";
import useLogFilter from "../hooks/useLogsData";

// Ajoute updateSelectedLogFile dans les props
const LogFilterPanel = ({
  filters,
  loading,
  logFiles,
  updateFilter,
  applyFilters,
  resetFilters,
  updateSelectedLogFile // <-- Ajout ici
}) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Utilisation du hook pour gérer les filtres
  const {
    logFile,
    timeFilterType,
    lastValue,
    lastUnit,
    fromDate,
    toDate,
    lineLimit
  } = filters;

  // Gérer le changement de type de filtre temporel
  const handleTimeFilterTypeChange = (event, newValue) => {
    updateFilter("timeFilterType", newValue);
  };

  // Fonction pour appliquer les filtres
  const handleApplyFilters = () => {
    applyFilters();
  };

  return (
    <Box sx={{ 
      width: "100%",
      background: `${colors.primary[400]} !important`,
      mb: 2,
      borderRadius: "4px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    }}>
      {/* Contenu des filtres en ligne */}
      <Box sx={{ 
        display: "flex", 
        flexWrap: "wrap",
        alignItems: "center", 
        gap: 2,
        p: 1.5
      }}>
        {/* Section: Source et limites */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ minWidth: "150px" }}>
            <Typography sx={{ fontSize: "13px", mb: 0.5 }}>
              Fichier log
            </Typography>
            <LogFileSelect 
              logFile={logFile} 
              setLogFile={(value) => updateFilter("logFile", value)} 
              logFiles={logFiles}
              updateSelectedLogFile={updateSelectedLogFile}            />
          </Box>
          
          <Box sx={{ minWidth: "120px" }}>
            <Typography sx={{ fontSize: "13px", mb: 0.5 }}>
              Nombre de lignes
            </Typography>
            <LineLimit 
              lineLimit={lineLimit} 
              setLineLimit={(value) => updateFilter("lineLimit", value)} 
            />
          </Box>
        </Box>
        
        <Divider orientation="vertical" flexItem sx={{ height: "36px", my: "auto" }} />
        
        {/* Section: Filtres temporels */}
        <Box sx={{ 
          alignItems: "center",
          flex: 1,
          gap: 2 
        }}>
          <TimeFilterTabs 
            timeFilterType={timeFilterType} 
            handleTimeFilterTypeChange={handleTimeFilterTypeChange}
            sx={{
              minHeight: "36px",
              '& .MuiTab-root': {
                minHeight: "32px",
                padding: "6px 12px",
                fontSize: "13px"
              },
              '& .MuiTab-root.Mui-selected': {
                color: '#818cf8',
              },
              '& .MuiTabs-indicator': {
                background: `${colors.primary[400]} !important`,
              }
            }}
          />
          
          <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
            {timeFilterType === "last" ? (
              <LastTimeFilter 
                lastValue={lastValue} 
                setLastValue={(value) => updateFilter("lastValue", value)} 
                lastUnit={lastUnit} 
                setLastUnit={(value) => updateFilter("lastUnit", value)} 
              />
            ) : (
              <DateRangeFilter 
                fromDate={fromDate} 
                setFromDate={(value) => updateFilter("fromDate", value)} 
                toDate={toDate} 
                setToDate={(value) => updateFilter("toDate", value)} 
              />
            )}
          </Box>
        </Box>

        {/* Bouton d'application */}
        <FilterButton 
          onClick={handleApplyFilters} 
          loading={loading}
          onReset={resetFilters}
        />
      </Box>
    </Box>
  );
};

export default LogFilterPanel;