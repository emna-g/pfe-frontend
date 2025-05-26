// src/scenes/logs/components/LogFileSelect.jsx
import { FormControl, InputLabel, Select, MenuItem, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";

const LogFileSelect = ({ logFile, setLogFile, logFiles = [], updateSelectedLogFile }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const handleChange = (e) => {
    const selectedValue = e.target.value;
    // On recherche l'objet log complet avec ses colonnes
    const selectedLog = logFiles.find(log => log.name === selectedValue) || "";
    
    // On met à jour le filtre logFile via setLogFile
    setLogFile(selectedLog);
    
    // On appelle updateSelectedLogFile pour mettre à jour les colonnes
    if (updateSelectedLogFile && selectedLog) {
      console.log("updateSelectedLogFile appelé avec:", selectedLog);
      updateSelectedLogFile(selectedLog);
    }
  };

  return (
    <FormControl fullWidth variant="filled" sx={{ minWidth: 200 }}>
      <InputLabel>Fichier Log</InputLabel>
      <Select
        value={logFile?.name || ""}
        onChange={handleChange}
        sx={{
          backgroundColor: 'transparent',
          "& .MuiSelect-select": { color: colors.grey[100] },
          minWidth: 200,
        }}
        
      > 
        <MenuItem value="">Tous les fichiers</MenuItem>
        {logFiles.map((file) => (
          <MenuItem key={file.name} value={file.name}>
            {file.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default LogFileSelect;