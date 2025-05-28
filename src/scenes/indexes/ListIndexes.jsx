// src/scenes/logs/components/ListIndexes.jsx
import { 
  Box, 
  Typography, 
  useTheme, 
  TextField, 
  InputAdornment,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../config/theme";
import SearchIcon from "@mui/icons-material/Search";
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import useIndexesList from "./hook/useIndexesList";

const ListIndexes = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  // Utiliser notre hook personnalisé pour gérer les index
  const {
    logs, // Les données des index (nom conservé pour compatibilité)
    loading,
    error,
    page,
    limit,
    totalItems,
    handlePageChange,
    handleLimitChange,
    handleSearch,
    refresh,
    deleteIndex // Fonction de suppression du hook
  } = useIndexesList();

  // État local pour la valeur de recherche
  const [searchValue, setSearchValue] = useState("");
  
  // Timer pour le debounce
  const [searchTimer, setSearchTimer] = useState(null);

  // États pour la suppression
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [indexToDelete, setIndexToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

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

  // Gestion de la suppression
  const handleDeleteClick = (indexData) => {
    setIndexToDelete(indexData);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (indexToDelete) {
      setDeleteLoading(true);
      try {
        const result = await deleteIndex(indexToDelete.id);
        
        if (result.success) {
          console.log("Index supprimé avec succès:", indexToDelete.id);
          // Fermer le modal
          setDeleteConfirmOpen(false);
          setIndexToDelete(null);
        } else {
          console.error("Erreur lors de la suppression:", result.error);
          // Vous pouvez ajouter une notification d'erreur ici
        }
      } catch (error) {
        console.error("Erreur lors de la suppression de l'index:", error);
        // Vous pouvez ajouter une notification d'erreur ici
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setIndexToDelete(null);
  };

  // Navigation vers le formulaire d'ajout
  const handleAddSite = () => {
    navigate('/SiteForm');
  };

  // Définir les colonnes avec la colonne d'actions
  const getColumns = () => {
    return [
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
      {
        field: "path",
        headerName: "Chemin",
        flex: 2,
        minWidth: 200,
      },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 0.5,
        minWidth: 100,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <Box display="flex" justifyContent="center">
            <IconButton 
              color="error" 
              aria-label="supprimer l'index"
              onClick={() => handleDeleteClick(params.row)}
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        )
      }
    ];
  };

  // Gérer le changement de page dans DataGrid
  const handlePageChangeDataGrid = (newPage) => {
    handlePageChange(newPage + 1); // +1 car DataGrid utilise l'indexation à partir de 0
  };

  return (
    <Box m="20px">
      {/* En-tête avec bouton d'ajout */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography
          variant="h4"
          color={colors.grey[100]}
          fontWeight="bold"
          sx={{ mb: "5px" }}
        >
          LISTE DES INDEX DE LOGS
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleAddSite}
        >
          Ajouter un site
        </Button>
      </Box>
      
      {/* Barre de recherche */}
      <Box mb={2} p={2} sx={{ backgroundColor: colors.primary[400], borderRadius: "4px" }}>
        <TextField
          fullWidth
          variant="outlined"
          label="Rechercher dans les index (site, type, chemin...)"
          value={searchValue}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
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

      {/* Affichage du nombre total d'éléments */}
      {!loading && !error && (
        <Typography
          variant="body2"
          sx={{ mb: 1 }}
        >
          {totalItems} index(es) trouvé(s)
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

      {/* Dialogue de confirmation pour la suppression */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleCancelDelete}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Êtes-vous sûr de vouloir supprimer cet index ?
            {indexToDelete && (
              <Box sx={{ mt: 2, p: 2, backgroundColor: colors.primary[700], borderRadius: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  Site: {indexToDelete.site}
                </Typography>
                <Typography variant="body2">
                  Type: {indexToDelete.type}
                </Typography>
                <Typography variant="body2">
                  Chemin: {indexToDelete.path}
                </Typography>
              </Box>
            )}
            <Typography variant="body2" sx={{ mt: 1, color: colors.redAccent[400] }}>
              Cette action est irréversible.
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary">
            Annuler
          </Button>
          <Button 
            onClick={handleConfirmDelete} 
            color="error" 
            variant="contained"
            disabled={deleteLoading}
            autoFocus
          >
            {deleteLoading ? 'Suppression...' : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ListIndexes;