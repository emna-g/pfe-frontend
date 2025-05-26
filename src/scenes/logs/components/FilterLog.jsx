// src/pages/logs/components/FilterLog.jsx
import { useState } from "react";
import { Box, Button, TextField, MenuItem, FormControl, InputLabel, Select, Grid, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import fr from "date-fns/locale/fr";

const LogFilterPanel = ({ 
  filters, 
  loading, 
  logFiles, 
  updateFilter, 
  applyFilters, 
  resetFilters,
  updateSelectedLogFile
}) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isExpanded, setIsExpanded] = useState(true);

  const handleLogFileChange = (e) => {
    const selectedLogFileName = e.target.value;
    const selectedLogFile = logFiles.find(file => file.name === selectedLogFileName);
    
    if (selectedLogFile) {
      updateSelectedLogFile(selectedLogFile);
    } else {
      updateFilter("logFile", null);
    }
  };

  const handleTimeFilterTypeChange = (e) => {
    updateFilter("timeFilterType", e.target.value);
  };

  const handleLastValueChange = (e) => {
    updateFilter("lastValue", Number(e.target.value));
  };

  const handleLastUnitChange = (e) => {
    updateFilter("lastUnit", e.target.value);
  };

  const handleFromDateChange = (date) => {
    updateFilter("fromDate", date);
  };

  const handleToDateChange = (date) => {
    updateFilter("toDate", date);
  };

  const handleLineLimitChange = (e) => {
    updateFilter("lineLimit", Number(e.target.value));
  };

  const handleApplyFilters = async () => {
    await applyFilters();
  };

  const handleResetFilters = () => {
    resetFilters();
  };

  return (
    <Box 
      sx={{
        p: 2,
        mb: 2,
        backgroundColor: theme.palette.mode === 'dark' ? colors.primary[400] : '#fff',
        borderRadius: "4px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <Grid container spacing={2}>
        {/* Sélection du fichier de logs */}
        <Grid item xs={12} md={4} sx={{ minWidth: 250 }}>
  <FormControl fullWidth variant="outlined" sx={{ minWidth: 250 }}>
    <InputLabel shrink id="log-file-label">Fichier de logs</InputLabel>
    <Select
      labelId="log-file-label"
      id="log-file"
      value={filters.logFile ? (typeof filters.logFile === 'object' ? filters.logFile.name : filters.logFile) : ''}
      onChange={handleLogFileChange}
      label="Fichier de logs"
      displayEmpty
      disabled={loading}
      sx={{
        minWidth: 250,
        "& .MuiSelect-select": {
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          color: filters.logFile ? "inherit" : "#aaa"
        }
      }}
    >
      <MenuItem disabled value="">
        <em>Sélectionner un fichier</em>
      </MenuItem>
      {logFiles.map((file) => (
        <MenuItem key={file.name} value={file.name}>
          {file.name}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Grid>



        
        {/* Type de filtre temporel */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel id="time-filter-type-label">Type de filtre</InputLabel>
            <Select
              labelId="time-filter-type-label"
              id="time-filter-type"
              value={filters.timeFilterType}
              label="Type de filtre"
              onChange={handleTimeFilterTypeChange}
              disabled={loading}
            >
              <MenuItem value="last">Dernière période</MenuItem>
              <MenuItem value="range">Plage de dates</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        {/* Filtres conditionnels selon le type de filtre temporel */}
        {filters.timeFilterType === "last" ? (
          <>
            <Grid item xs={6} md={2}>
              <TextField
                fullWidth
                label="Valeur"
                type="number"
                value={filters.lastValue}
                onChange={handleLastValueChange}
                disabled={loading}
                InputProps={{ inputProps: { min: 1 } }}
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth>
                <InputLabel id="last-unit-label">Unité</InputLabel>
                <Select
                  labelId="last-unit-label"
                  id="last-unit"
                  value={filters.lastUnit}
                  label="Unité"
                  onChange={handleLastUnitChange}
                  disabled={loading}
                >
                  <MenuItem value="minute">Minute(s)</MenuItem>
                  <MenuItem value="hour">Heure(s)</MenuItem>
                  <MenuItem value="day">Jour(s)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </>
        ) : (
          <>
            <Grid item xs={6} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
                <DatePicker
                  label="Du"
                  value={filters.fromDate}
                  onChange={handleFromDateChange}
                  disabled={loading}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={6} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
                <DatePicker
                  label="Au"
                  value={filters.toDate}
                  onChange={handleToDateChange}
                  disabled={loading}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
          </>
        )}
        
        {/* Limite de lignes */}
        <Grid item xs={6} md={2}>
          <TextField
            fullWidth
            label="Limite de lignes"
            type="number"
            value={filters.lineLimit}
            onChange={handleLineLimitChange}
            disabled={loading}
            InputProps={{ inputProps: { min: 10, max: 1000 } }}
          />
        </Grid>
        
        {/* Boutons d'action */}
        <Grid item xs={3} md={1}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={handleApplyFilters}
            disabled={loading || !filters.logFile}
            sx={{ height: '100%' }}
          >
            Filtrer
          </Button>
        </Grid>
        <Grid item xs={3} md={1}>
          <Button
            fullWidth
            variant="outlined"
            color="red"
            onClick={handleResetFilters}
            disabled={loading}
            sx={{ height: '100%' }}
          >
            Réinitialiser
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LogFilterPanel;