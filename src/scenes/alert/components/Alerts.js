import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  useTheme, 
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
  Button
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckIcon from '@mui/icons-material/Check';
import RefreshIcon from '@mui/icons-material/Refresh';
import { tokens } from "../../../config/theme";
import useAlerts from '../hooks/useAlerts';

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

const AlertsDataGrid = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const { 
    alerts, 
    loading, 
    error, 
    fetchAlerts,
    markAlertAsRead
  } = useAlerts();
  
  const [userRole, setUserRole] = useState(null); 
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  
  const [filterModel, setFilterModel] = useState({
    items: [{ field: 'severity', operator: 'contains', value: '' }],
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
    console.log('🚀 Chargement des alertes...');
    fetchAlerts();
  }, [fetchAlerts]);
  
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

  }, [alerts, loading, error]);

  // Gestion de l'affichage des détails
const handleDetailsClick = (alertId) => {
  const alert = alerts.find(a => a.id === alertId); // Utilisez directement `alerts`
  if (alert) {
    setSelectedAlert({
      ...alert,
      alert_name: alert.alertName // Assurez la cohérence
    });
    setDetailsOpen(true);
  }
};

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedAlert(null);
  };

  // Gestion de la marque comme lu
  const handleMarkAsRead = async (alertId) => {
    await markAlertAsRead(alertId);
  };

  // Gestion du rafraîchissement
  const handleRefresh = () => {
    fetchAlerts();
  };

  // Fonction pour obtenir la couleur selon la sévérité
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'critique':
        return 'error';
      case 'high':
      case 'élevé':
      case 'elevé':
        return 'warning';
      case 'medium':
      case 'moyen':
        return 'info';
      case 'low':
      case 'faible':
        return 'success';
      default:
        return 'default';
    }
  };

  // Colonnes du DataGrid
  const columns = [
    { 
      field: 'timestamp', 
      headerName: 'Date/Heure', 
      flex: 1.2,
      minWidth: 180,
      valueFormatter: (params) => {
      if (!params) return 'N/A';
      
      try {
        const date = new Date(params);
        return date.toLocaleDateString('fr-FR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      } catch (e) {
        return 'Date invalide';
      }
    }
    },
    { 
      field: 'alertName', 
      headerName: 'Nom de l\'alerte', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'message', 
      headerName: 'Message', 
      flex: 2,
      minWidth: 300,
      renderCell: (params) => (
        <Box sx={{ 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap',
          maxWidth: '100%'
        }}>
          {params.value}
        </Box>
      )
    },
    { 
      field: 'severity', 
      headerName: 'Sévérité', 
      flex: 0.8,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getSeverityColor(params.value)}
          variant="outlined"
          size="small"
        />
      )
    },
    {
  field: 'actions',
  headerName: 'Actions',
  flex: 1,
  minWidth: 150,
  sortable: false,
  filterable: false,
  renderCell: (params) => {
    const isRead = params.row.isRead;
    return (
      <Box display="flex" justifyContent="space-between" gap={1}>
        <IconButton 
          color="primary" 
          aria-label="voir les détails"
          onClick={() => handleDetailsClick(params.row.id)}
          size="small"
        >
          <VisibilityIcon />
        </IconButton>
        {isRead ? (
          <Chip
            label="Vu"
            color="success"
            size="small"
            variant="outlined"
            sx={{ 
              cursor: 'default',
              '& .MuiChip-label': { fontSize: '0.75rem' }
            }}
          />
        ) : (
          <Chip
            label="Non vu"
            color="warning"
            size="small"
            variant="outlined"
            sx={{ 
              cursor: 'default',
              '& .MuiChip-label': { fontSize: '0.75rem' }
            }}
          />
        )}
      </Box>
    );
  }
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
  // Extraire les données des alertes
const alertsData = Array.isArray(alerts) ? alerts : [];

  if (!alertsData || alertsData.length === 0) {
    return (
      <Box height="75vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]} sx={{ mb: 2 }}>
          Aucune alerte à afficher.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          Actualiser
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
          ALERTES
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? 'Actualisation...' : 'Actualiser'}
        </Button>
      </Box>

      <Box display="flex" gap={2} mb={2}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filtrer par sévérité</InputLabel>
          <Select
            value={filterModel.items[0].value}
            onChange={(e) => setFilterModel({
              items: [{ ...filterModel.items[0], value: e.target.value }]
            })}
            label="Filtrer par sévérité"
          >
            <MenuItem value="">Toutes les sévérités</MenuItem>
            <MenuItem value="critical">Critique</MenuItem>
            <MenuItem value="high">Élevé</MenuItem>
            <MenuItem value="medium">Moyen</MenuItem>
            <MenuItem value="low">Faible</MenuItem>
          </Select>
        </FormControl>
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
          "& .critical": { borderLeft: `4px solid ${colors.redAccent[500]}` },
          "& .high": { borderLeft: `4px solid ${colors.yellowAccent[500]}` },
          "& .medium": { borderLeft: `4px solid ${colors.blueAccent[500]}` },
          "& .low": { borderLeft: `4px solid ${colors.greenAccent[500]}` }
        }}
      >
        <DataGrid
          rows={alertsData}
          columns={columns}
          components={{ 
            Toolbar: GridToolbar,
          }}
          loading={loading}
          filterModel={filterModel}
          onFilterModelChange={setFilterModel}
          getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
          getRowClassName={(params) => `row-${params.row.severity?.toLowerCase()}`}
          disableSelectionOnClick
          density="compact"
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: {
              pageSize: 10,
            },
            sorting: {
              sortModel: [{ field: 'timestamp', sort: 'desc' }],
            },
          }}
        />
      </Box>

      {/* Modal de détails */}
      <Dialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        aria-labelledby="details-dialog-title"
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="details-dialog-title">
          Détails de l'alerte
        </DialogTitle>
        <DialogContent>
          {selectedAlert && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedAlert.alert_name}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Date: {parseCustomDate(selectedAlert.timestamp)?.toLocaleString('fr-FR')}
              </Typography>
              <Box mb={2}>
                <Chip
                  label={selectedAlert.severity}
                  color={getSeverityColor(selectedAlert.severity)}
                  variant="outlined"
                />
              </Box>
              <Typography variant="body1">
                <strong>Message:</strong>
              </Typography>
              <Typography variant="body2" sx={{ 
                backgroundColor: colors.primary[700],
                padding: '10px',
                borderRadius: '4px',
                mt: 1
              }}>
                {selectedAlert.message}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails} color="primary">
            Fermer
          </Button>
          {selectedAlert && (
            <Button 
              onClick={() => {
                handleMarkAsRead(selectedAlert.id);
                handleCloseDetails();
              }} 
              color="success" 
              variant="contained"
              disabled={userRole !== 'admin' && userRole !== 'editor'}
              startIcon={<CheckIcon />}
            >
              Marquer comme lu
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlertsDataGrid;