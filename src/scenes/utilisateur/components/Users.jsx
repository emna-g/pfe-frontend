import { useState } from 'react';
import { 
  Box, 
  Typography, 
  useTheme, 
  Button, 
  IconButton, 
  Dialog, 
  DialogActions, 
  DialogContent, 
  DialogContentText, 
  DialogTitle 
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { tokens } from "../../../config/theme";
import useUsers from '../hooks/useUsers';

const UsersDataGrid = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Hook personnalisé pour gérer les utilisateurs
  const { 
    users, 
    loading, 
    error, 
    deleteUser 
  } = useUsers();

  // État pour la confirmation de suppression
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Gestion de la suppression
  const handleDeleteClick = (id) => {
    setUserToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (userToDelete) {
      await deleteUser(userToDelete);
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setUserToDelete(null);
  };

  // Définition des colonnes pour le DataGrid
  const columns = [
    { 
      field: 'id', 
      headerName: 'ID', 
      flex: 0.5,
      minWidth: 100
    },
    { 
      field: 'username', 
      headerName: 'Nom d\'utilisateur', 
      flex: 1,
      minWidth: 150 
    },
    { 
      field: 'email', 
      headerName: 'Email', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'role', 
      headerName: 'Rôle', 
      flex: 0.7,
      minWidth: 120,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            color: 
              params.value === 'admin' 
                ? colors.greenAccent[400]
                : params.value === 'moderator'
                ? colors.blueAccent[400]
                : undefined
          }}
        >
          {params.value}
        </Typography>
      )
    },
    { 
      field: 'createdAt', 
      headerName: 'Date de création', 
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => {
        const date = new Date(params.value);
        return date.toLocaleString();
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.7,
      minWidth: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" justifyContent="space-between">
          <IconButton 
            color="primary" 
            aria-label="modifier l'utilisateur"
            onClick={() => {
              // Redirection vers la page d'édition
              // Peut être implémenté avec React Router
              console.log(`Modifier l'utilisateur ${params.row.id}`);
              // history.push(`/users/edit/${params.row.id}`); 
            }}
          >
            <EditIcon />
          </IconButton>
          <IconButton 
            color="error" 
            aria-label="supprimer l'utilisateur"
            onClick={() => handleDeleteClick(params.row.id)}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      )
    }
  ];

  // Affichage des messages d'erreur ou d'absence de données
  if (error) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.redAccent[500]}>
          Erreur lors du chargement des utilisateurs: {error}
        </Typography>
      </Box>
    );
  }

  if (!users || users.length === 0) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]}>
          Aucun utilisateur à afficher.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .name-column--success": {
            color: colors.greenAccent[300],
          },
          "& .name-column--warning": {
            color: colors.orangeAccent ? colors.orangeAccent[300] : "orange",
          },
          "& .name-column--error": {
            color: colors.redAccent[300],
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
          rows={users}
          columns={columns}
          components={{ Toolbar: GridToolbar }}
          loading={loading}
          getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
          disableSelectionOnClick
          density="compact"
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: {
              pageSize: 10,
            },
            sorting: {
              sortModel: [{ field: 'createdAt', sort: 'desc' }],
            },
          }}
        />
      </Box>

      {/* Dialogue de confirmation pour la suppression */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary">
            Annuler
          </Button>
          <Button onClick={handleConfirmDelete} color="error" autoFocus>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default UsersDataGrid;