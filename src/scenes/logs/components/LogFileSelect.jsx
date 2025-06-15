import { 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  useTheme,
  TextField,
  Box,
  InputAdornment
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { useState, useMemo } from "react";
import { tokens } from "../../../config/theme";

const LogFileSelect = ({ logFile, setLogFile, logFiles = [], updateSelectedLogFile }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);

  // Filtrer les fichiers en fonction du terme de recherche
  const filteredLogFiles = useMemo(() => {
    if (!searchTerm) return logFiles;
    return logFiles.filter(file => 
      file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [logFiles, searchTerm]);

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

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    // Optionnel : réinitialiser la recherche quand on ferme
    // setSearchTerm("");
  };

  return (
    <FormControl fullWidth variant="filled" sx={{ minWidth: 200 }}>
      <InputLabel>Fichier Log</InputLabel>
      <Select
        value={logFile?.name || ""}
        onChange={handleChange}
        onOpen={handleOpen}
        onClose={handleClose}
        open={open}
        sx={{
          backgroundColor: 'transparent',
          "& .MuiSelect-select": { color: colors.grey[100] },
          minWidth: 200,
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              maxHeight: 300,
              "& .MuiMenuItem-root": {
                color: colors.grey[100],
              }
            }
          }
        }}
      > 
        {/* Champ de recherche en haut de la liste */}
        <Box sx={{ px: 2, py: 1, position: 'sticky', top: 0, backgroundColor: theme.palette.background.paper, zIndex: 1 }}>
          <TextField
            size="small"
            placeholder="Rechercher un fichier..."
            value={searchTerm}
            onChange={handleSearchChange}
            variant="outlined"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: colors.grey[300] }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: colors.grey[100],
                "& fieldset": {
                  borderColor: colors.grey[400],
                },
                "&:hover fieldset": {
                  borderColor: colors.grey[300],
                },
                "&.Mui-focused fieldset": {
                  borderColor: colors.primary[500],
                },
              },
              "& .MuiInputBase-input::placeholder": {
                color: colors.grey[400],
              }
            }}
            // Empêcher la fermeture du menu quand on clique dans le champ de recherche
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          />
        </Box>

        <MenuItem value="">Tous les fichiers</MenuItem>
        
        {filteredLogFiles.length > 0 ? (
          filteredLogFiles.map((file) => (
            <MenuItem key={file.name} value={file.name}>
              {file.name}
            </MenuItem>
          ))
        ) : (
          searchTerm && (
            <MenuItem disabled>
              <em>Aucun fichier trouvé</em>
            </MenuItem>
          )
        )}
      </Select>
    </FormControl>
  );
};

export default LogFileSelect;