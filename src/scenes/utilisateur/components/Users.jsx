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
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Grid
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { tokens } from "../../../config/theme";
import useUsers from '../hooks/useUsers';

// Fonction utilitaire pour parser les dates
const parseCustomDate = (dateString) => {
  if (!dateString) return null;
  
  try {
    // Format: "Apr 18, 2025 @ 16:11:51.421"
    if (typeof dateString === 'string' && dateString.includes('@')) {
      // Séparer la date et l'heure
      const [datePart, timePart] = dateString.split(' @ ');
      // Reconstruire au format standard
      const standardFormat = `${datePart} ${timePart}`;
      return new Date(standardFormat);
    }
    
    // Essayer de parser normalement
    return new Date(dateString);
  } catch (error) {
    console.error('Erreur parsing date:', error);
    return null;
  }
};

const UsersDataGrid = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  const { 
    users, 
    loading, 
    error, 
    deleteUser,
    updateUser,
    fetchUsers
  } = useUsers();
  
  const [userRole, setUserRole] = useState(null); 
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  
  // États pour le modal d'édition
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [editFormData, setEditFormData] = useState({
    username: '',
    email: '',
    role: ''
  });
  
  const [filterModel, setFilterModel] = useState({
    items: [{ field: 'role', operator: 'contains', value: '' }],
  });

  const decodeJWT = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Erreur lors du décodage du JWT:', error);
      return null;
    }
  };

  useEffect(() => {
    console.log('🚀 Chargement des utilisateurs...');
    fetchUsers();
  }, [fetchUsers]);
  
  useEffect(() => {
    const token = localStorage.getItem("token");
    
    if (token) {
      const decoded = decodeJWT(token);
      
      if (decoded) {
        if (decoded.role) {
          console.log('Role trouvé:', decoded.role);
          setUserRole(decoded.role);
        }
      } else {
        console.log('Aucune donnée trouvée dans le JWT:', decoded);
      }
    }
  }, []);

  useEffect(() => {
    console.log('📊 Users state:', users);
    console.log('⏳ Loading state:', loading);
    console.log('❌ Error state:', error);
  }, [users, loading, error]);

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

  // Gestion de l'édition avec modal
  const handleEditClick = (userId) => {
    const usersData = users?.data || [];
    const user = usersData.find(u => u.id === userId);
    console.log('🔍 User trouvé:', user);
    console.log('🔍 Tous les utilisateurs:', usersData);
    console.log('🔍 User ID utilisé:', userId);
    console.log('🔍 Structure complète:', JSON.stringify(user, null, 2));
    if (user) {
      setUserToEdit(user);
      setEditFormData({
        username: user.username || '',
        email: user.email || '',
        role: user.role || ''
      });
      setEditModalOpen(true);
    }
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConfirmEdit = async () => {
    if (userToEdit) {
      const success = await updateUser(userToEdit.id, editFormData); // ou updateUserWithRefresh
      if (success) {
        setEditModalOpen(false);
        setUserToEdit(null);
        setEditFormData({ username: '', email: '', role: '' });
        // La liste sera automatiquement mise à jour
      }
    }
  };

  const handleCancelEdit = () => {
    setEditModalOpen(false);
    setUserToEdit(null);
    setEditFormData({ username: '', email: '', role: '' });
  };

  // Gestion de la création
  const handleCreateClick = () => {
    navigate('/userform');
  };

  // Colonnes du DataGrid
  const columns = [
    { 
      field: 'username', 
      headerName: 'Nom d\'utilisateur', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'email', 
      headerName: 'Email', 
      flex: 2,
      minWidth: 250 
    },
    { 
      field: 'role', 
      headerName: 'Rôle', 
      flex: 0.8,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'admin' ? 'success' :
            params.value === 'agent' ? 'warning' : 'info'
          }
          variant="outlined"
        />
      )
    },
    { 
      field: 'createdAt', 
      headerName: 'Date de création', 
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => {
        try {
          const date = parseCustomDate(params);
          
          if (!date || isNaN(date.getTime())) {
            console.warn('Date invalide:', params.value);
            return 'Date invalide';
          }
          
          return date.toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        } catch (error) {
          console.error('Erreur format date:', error, params.value);
          return 'Erreur date';
        }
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
            aria-label="modifier l'utilisateur"
            onClick={() => handleEditClick(params.row.id)}
            disabled={userRole !== 'admin'}
          >
            <EditIcon />
          </IconButton>
          <IconButton 
            color="error" 
            aria-label="supprimer l'utilisateur"
            onClick={() => handleDeleteClick(params.row.id)}
            disabled={userRole !== 'admin'}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      )
    }
  ];

  if (error) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.redAccent[500]}>
           {error}
        </Typography>
      </Box>
    );
  }

  // Extraire les données utilisateurs
  const usersData = users?.data || [];

  if (!usersData || usersData.length === 0) {
    return (
      <Box height="75vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]} sx={{ mb: 2 }}>
          Aucun utilisateur à afficher.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleCreateClick}
          disabled={userRole !== 'admin'}
        >
          Créer un utilisateur
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="15px">
        {/* Container pour le filtre à gauche */}
        <Box display="flex" gap={2} alignItems="center">
          <Typography
            variant="h2"
            color={colors.grey[100]}
            fontWeight="bold"
          >
            
          </Typography>
          
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Filtrer par rôle</InputLabel>
            <Select
              value={filterModel.items[0].value}
              onChange={(e) => setFilterModel({
                items: [{ ...filterModel.items[0], value: e.target.value }]
              })}
              label="Filtrer par rôle"
            >
              <MenuItem value="">Tous les rôles</MenuItem>
              <MenuItem value="admin">Administrateur</MenuItem>
              <MenuItem value="agent">Agent de surveillance</MenuItem>
            </Select>
          </FormControl>
        </Box>
        
        {/* Bouton à droite */}
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleCreateClick}
          disabled={userRole !== 'admin'}
        >
          Créer un utilisateur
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
          "& .admin": { borderLeft: `4px solid ${colors.greenAccent[500]}` },
          "& .moderator": { borderLeft: `4px solid ${colors.yellowAccent[500]}` },
          "& .user": { borderLeft: `4px solid ${colors.blueAccent[500]}` }
        }}
      >
        <DataGrid
          rows={usersData}
          columns={columns}
          components={{ 
            Toolbar: GridToolbar,
            DetailPanelExpandIcon: ExpandMoreIcon,
          }}
          loading={loading}
          filterModel={filterModel}
          onFilterModelChange={setFilterModel}
          getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
          getRowClassName={(params) => `row-${params.row.role}`}
          getDetailPanelContent={({ row }) => (
            <Box sx={{ p: 3 }}>
              <Typography variant="h6">Détails de l'utilisateur</Typography>
              <pre style={{ 
                backgroundColor: colors.primary[700],
                padding: '10px',
                borderRadius: '4px'
              }}>
                {JSON.stringify(row, null, 2)}
              </pre>
            </Box>
          )}
          getDetailPanelHeight={() => 'auto'}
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

      {/* Modal d'édition */}
      <Dialog
        open={editModalOpen}
        onClose={handleCancelEdit}
        aria-labelledby="edit-dialog-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="edit-dialog-title">
          Modifier l'utilisateur
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom d'utilisateur"
                value={editFormData.username}
                onChange={(e) => handleEditFormChange('username', e.target.value)}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={editFormData.email}
                onChange={(e) => handleEditFormChange('email', e.target.value)}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Rôle</InputLabel>
                <Select
                  value={editFormData.role}
                  onChange={(e) => handleEditFormChange('role', e.target.value)}
                  label="Rôle"
                >
                  <MenuItem value="admin">Administrateur</MenuItem>
                  <MenuItem value="agent">Agent de surveillance</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelEdit} color="primary">
            Annuler
          </Button>
          <Button 
            onClick={handleConfirmEdit} 
            color="secondary" 
            variant="contained"
            disabled={loading}
          >
            {loading ? 'Modification...' : 'Modifier'}
          </Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  );
};

export default UsersDataGrid;