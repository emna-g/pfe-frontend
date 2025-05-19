import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  DialogTitle,
  Switch,
  Chip
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { tokens } from "../../../config/theme";
import useAlertRules from '../hooks/useAlertRules';

const AlertRulesDataGrid = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  // Hook personnalisé pour gérer les règles d'alerte
  const { 
    rules, 
    loading, 
    error, 
    deleteRule,
    enableRule,
    disableRule
  } = useAlertRules();

  // État pour la confirmation de suppression
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState(null);

  // État pour l'utilisateur actuel (pour vérifier les permissions)
  const [currentUserRole, setCurrentUserRole] = useState('user');

  useEffect(() => {
    // Récupérer le rôle de l'utilisateur depuis le localStorage ou une API
    const userRole = localStorage.getItem('userRole') || 'user';
    setCurrentUserRole(userRole);
  }, []);

  // Gestion de la suppression
  const handleDeleteClick = (id) => {
    setRuleToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (ruleToDelete) {
      await deleteRule(ruleToDelete);
      setDeleteConfirmOpen(false);
      setRuleToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setRuleToDelete(null);
  };

  // Gestion de l'activation/désactivation
  const handleToggleActive = async (ruleId, isActive) => {
    if (isActive) {
      await disableRule(ruleId);
    } else {
      await enableRule(ruleId);
    }
  };

  // Gestion de l'édition
  const handleEditClick = (ruleId) => {
    navigate(`/alert-rules/edit/${ruleId}`);
  };

  // Gestion de la création
  const handleCreateClick = () => {
    navigate('/alert-rules/add');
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
      field: 'name', 
      headerName: 'Nom de la règle', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'description', 
      headerName: 'Description', 
      flex: 2,
      minWidth: 250 
    },
    { 
      field: 'severity', 
      headerName: 'Sévérité', 
      flex: 0.7,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'critical' ? 'error' :
            params.value === 'warning' ? 'warning' :
            params.value === 'info' ? 'info' : 'default'
          }
          size="small"
        />
      )
    },
    { 
      field: 'isActive', 
      headerName: 'État', 
      flex: 0.7,
      minWidth: 120,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Switch
            checked={params.value}
            onChange={() => handleToggleActive(params.row.id, params.value)}
            disabled={currentUserRole !== 'admin' || loading}
            color="primary"
          />
          <Typography 
            variant="body2" 
            sx={{ ml: 1 }}
            color={params.value ? colors.greenAccent[400] : colors.grey[500]}
          >
            {params.value ? 'Actif' : 'Inactif'}
          </Typography>
        </Box>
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
      flex: 0.8,
      minWidth: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" justifyContent="space-between">
          <IconButton 
            color="primary" 
            aria-label="modifier la règle"
            onClick={() => handleEditClick(params.row.id)}
            disabled={currentUserRole !== 'admin'}
          >
            <EditIcon />
          </IconButton>
          <IconButton 
            color="error" 
            aria-label="supprimer la règle"
            onClick={() => handleDeleteClick(params.row.id)}
            disabled={currentUserRole !== 'admin'}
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
          Erreur lors du chargement des règles d'alerte: {error}
        </Typography>
      </Box>
    );
  }

  if (!rules || rules.length === 0) {
    return (
      <Box height="75vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]} sx={{ mb: 2 }}>
          Aucune règle d'alerte à afficher.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleCreateClick}
        >
          Créer une règle d'alerte
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="15px">
        <Typography
          variant="h2"
          color={colors.grey[100]}
          fontWeight="bold"
        >
          RÈGLES D'ALERTE
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleCreateClick}
        >
          Créer une règle
        </Button>
      </Box>

      <Box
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
          rows={rules}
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
            Êtes-vous sûr de vouloir supprimer cette règle d'alerte ? Cette action est irréversible.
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
    </Box>
  );
};

export default AlertRulesDataGrid;