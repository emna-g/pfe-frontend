import { Box, Typography, useTheme, IconButton, TextField, InputAdornment } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../../config/theme";
import SearchIcon from "@mui/icons-material/Search";
import { useState, useEffect } from "react";
import useLogList from "../hooks/useLogsList";

const ListLog = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Utiliser notre hook personnalisé pour gérer les logs
  const {
    logs,
    loading,
    error,
    page,
    limit,
    totalItems,
    columns: dynamicColumns,
    handlePageChange,
    handleLimitChange,
    handleSearch,
    refresh
  } = useLogList();

 
  

  // État local pour la valeur de recherche
  const [searchValue, setSearchValue] = useState("");
  
  // Timer pour le debounce
  const [searchTimer, setSearchTimer] = useState(null);

  // Gérer le changement de la valeur de recherche avec debounce
  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchValue(value);
    
    // Nettoyer le timer existant
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
    
    // Configurer un nouveau timer (300ms de délai)
    const timer = setTimeout(() => {
      handleSearch(value);
    }, 300);
    
    setSearchTimer(timer);
  };

  // Nettoyer le timer à la destruction du composant
  useEffect(() => {
    return () => {
      if (searchTimer) {
        clearTimeout(searchTimer);
      }
    };
  }, [searchTimer]);

  // Fonction pour supprimer un log (ajuster selon votre API)
  const handleDelete = async (id) => {
    try {
      // Implémenter la fonction de suppression selon votre API
      // await LogService.deleteLog(id);
      console.log("Suppression du log:", id);
      
      // Rafraîchir la liste après suppression
      refresh();
    } catch (error) {
      console.error("Erreur lors de la suppression du log:", error);
    }
  };

  // Formater une date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Définir les colonnes en utilisant celles générées dynamiquement si disponibles
  const getColumns = () => {
    // Si nous avons des colonnes dynamiques, les utiliser
    if (dynamicColumns && dynamicColumns.length > 0) {
      // Transformer les colonnes dynamiques pour qu'elles correspondent au format DataGrid
      const formattedColumns = dynamicColumns.map(col => {
       
       
        return col;
      });

      
    }

    // Colonnes par défaut si les dynamiques ne sont pas disponibles
    return [
      { field: "id", headerName: "ID", width: 70 },
      {
        field: "site",
        headerName: "Site",
        flex: 1,
        cellClassName: "name-column--cell",
      },
      {
        field: "type",
        headerName: "Type",
        flex: 1,
      },
      
      
    ];
  };

  // Gérer le changement de page dans DataGrid
  const handlePageChangeDataGrid = (newPage) => {
    handlePageChange(newPage + 1); // +1 car DataGrid utilise l'indexation à partir de 0
  };

  return (
    <Box m="20px">
      
      {/* Barre de recherche */}
      <Box mb={2} p={2} sx={{ backgroundColor: colors.primary[400], borderRadius: "4px" }}>
        <TextField
          fullWidth
          variant="outlined"
          label="Rechercher dans les logs"
          value={searchValue}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: colors.greenAccent[400],
              },
              "&:hover fieldset": {
                borderColor: colors.greenAccent[300],
              },
              "&.Mui-focused fieldset": {
                borderColor: colors.greenAccent[200],
              },
            },
            "& .MuiInputLabel-root": {
              color: colors.grey[100],
            },
            "& .MuiInputBase-input": {
              color: colors.grey[100],
            },
          }}
        />
      </Box>

      {/* Affichage d'erreur */}
      {error && (
        <Typography
          variant="body1"
          color="error"
          sx={{ mb: 2, p: 1, backgroundColor: colors.redAccent[900], borderRadius: "4px" }}
        >
          {error}
        </Typography>
      )}

      <Box
        m="40px 0 0 0"
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
         
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
          },
          "& .MuiCheckbox-root": {
            color: `${colors.greenAccent[200]} !important`,
          },
          "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
            color: `${colors.grey[100]} !important`,
          },
        }}
      >
        <DataGrid
          loading={loading}
          rows={logs}
          columns={getColumns()}
          components={{ Toolbar: GridToolbar }}
          checkboxSelection
          getRowId={(row) => row.id || row._id}
          pagination
          pageSize={limit}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          rowCount={totalItems}
          paginationMode="server"
          onPageChange={handlePageChangeDataGrid}
          onPageSizeChange={handleLimitChange}
          page={page - 1} // -1 car DataGrid utilise l'indexation à partir de 0
          disableSelectionOnClick
        />
      </Box>
    </Box>
  );
};

export default ListLog;