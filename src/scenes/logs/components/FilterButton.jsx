// src/scenes/logs/components/FilterButton.jsx
import { Box, Button, CircularProgress, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import FilterListIcon from "@mui/icons-material/FilterList";

const FilterButton = ({ onClick, onReset, loading = false }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  return (
    <Box sx={{ display: "flex", gap: 2 }}>
      {onReset && (
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
          disabled={loading}
          sx={{
            borderColor: colors.grey[700],
            color: colors.grey[100],
            "&:hover": { borderColor: colors.grey[500] }
          }}
        >
          Réinitialiser
        </Button>
      )}
      
      <Button
        variant="contained"
        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FilterListIcon />}
        onClick={onClick}
        disabled={loading}
        sx={{
          backgroundColor: colors.blueAccent[700],
          color: colors.grey[100],
          fontWeight: "bold",
          "&:hover": { backgroundColor: colors.blueAccent[800] }
        }}
      >
        {loading ? "Chargement..." : "Appliquer les filtres"}
      </Button>
    </Box>
  );
};

export default FilterButton;