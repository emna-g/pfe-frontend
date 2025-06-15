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
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { tokens } from "../../../config/theme";
import useAlertRules from '../hooks/useAlertRules';

const AlertRulesDataGrid = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  const { 
    rules, 
    loading, 
    error, 
    deleteRule,
    enableRule,
    disableRule
  } = useAlertRules();

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState('user');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [filterModel, setFilterModel] = useState({
    items: [{ field: 'alertTypeId', operator: 'contains', value: '' }],
  });

  useEffect(() => {
    const userRole = localStorage.getItem('userRole') || 'admin';
    setCurrentUserRole(userRole);
  }, []);

  const handleSwitchTest = (event, ruleId, currentValue) => {
    event.stopPropagation();
    const executeToggle = async () => {
      try {
        if (currentValue) {
          await disableRule(ruleId);
          setSnackbar({ open: true, message: `Règle ${ruleId} désactivée avec succès` });
        } else {
          await enableRule(ruleId);
          setSnackbar({ open: true, message: `Règle ${ruleId} activée avec succès` });
        }
      } catch (error) {
        setSnackbar({ open: true, message: `Erreur : ${error.message}` });
      }
    };
    executeToggle();
  };

  const handleDeleteClick = (id) => {
    setRuleToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (ruleToDelete) {
      await deleteRule(ruleToDelete);
      setSnackbar({ open: true, message: `Règle ${ruleToDelete} supprimée avec succès` });
      setDeleteConfirmOpen(false);
      setRuleToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setRuleToDelete(null);
  };

  const handleCreateClick = () => {
    navigate('/alert-rules/add');
  };

  const columns = [
    { 
      field: 'name', 
      headerName: 'Nom', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'alertTypeId', 
      headerName: 'Type', 
      flex: 1,
      renderCell: (params) => {
        const typeMap = {
          '.es-query': 'Recherche dans les logs',
          '.index-threshold': 'Seuil sur les métriques',
          'logs.alert.document.count': 'Seuil sur les logs',
          'ml.anomaly_detection': 'Détection d\'anomalies'
        };
        return typeMap[params.value] || params.value;
      }
    },
    { 
      field: 'params', 
      headerName: 'Condition', 
      flex: 2,
      renderCell: (params) => {
        const config = params.value?.criteria?.[0] || {};
        switch(params.row.alertTypeId) {
          case '.index-threshold':
            return `${config.metric} ${config.comparator} ${config.threshold}`;
          case 'logs.alert.document.count':
            return `Nombre : ${config.count} | Requête : ${config.query}`;
          default:
            return JSON.stringify(config);
        }
      }
    },
    { 
      field: 'severity', 
      headerName: 'Niveau d\'importance', 
      flex: 0.7,
      renderCell: (params) => (
        <Chip
          label={params.value === 'critical' ? 'Critique' : params.value === 'warning' ? 'Avertissement' : 'Information'}
          color={params.value === 'critical' ? 'error' : params.value === 'warning' ? 'warning' : 'info'}
          variant="outlined"
        />
      )
    },
    {
      field: 'enabled',
      headerName: 'État', 
      flex: 1,
      minWidth: 150,
      sortable: false,
      renderCell: (params) => {
        const isDisabled = currentUserRole !== 'admin' || loading;
        const currentValue = Boolean(params.value);
        return (
          <Box display="flex" alignItems="center">
            <Switch
              checked={currentValue}
              onChange={(event) => handleSwitchTest(event, params.row.id, currentValue)}
              onClick={(event) => event.stopPropagation()}
              disabled={isDisabled}
              color="primary"
              size="medium"
            />
            <Typography 
              variant="body2" 
              sx={{ ml: 1, fontSize: '0.9rem', userSelect: 'none' }}
              color={currentValue ? colors.greenAccent[400] : colors.grey[500]}
            >
              {currentValue ? 'Actif' : 'Inactif'}
            </Typography>
          </Box>
        );
      }
    },
    { 
      field: 'createdAt', 
      headerName: 'Date de création', 
      flex: 1,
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
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" justifyContent="flex-end">
          <IconButton 
            color="error" 
            aria-label="supprimer la règle"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteClick(params.row.id);
            }}
            disabled={currentUserRole !== 'admin'}
            size="medium"
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      )
    }
  ];

  if (error) {
    return (
      <Box m="20px" height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Alert severity="error">Erreur lors du chargement des règles : {error}</Alert>
      </Box>
    );
  }

  if (!rules || rules.length === 0) {
    return (
      <Box m="20px" height="75vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]} sx={{ mb: 2 }}>
          Aucune règle d'alerte à afficher. Créez une nouvelle règle pour commencer.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddIcon />}
          onClick={handleCreateClick}
          sx={{ borderRadius: '8px', padding: '10px 20px' }}
        >
          Créer une règle
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">
          Règles d'alerte
        </Typography>
        <Box display="flex" alignItems="center" gap={2}>
          <Typography variant="body2" color={colors.grey[300]}>
            Pour modifier une règle, supprimez-la et créez-en une nouvelle.{' '}
            <a href="#/help" onClick={() => navigate('/alert-rules/help')}>
              Consultez le guide
            </a>.
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={handleCreateClick}
            sx={{ borderRadius: '8px', padding: '10px 20px' }}
          >
            Créer une règle
          </Button>
        </Box>
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filtrer par type</InputLabel>
          <Select
            value={filterModel.items[0].value}
            onChange={(e) => setFilterModel({
              items: [{ ...filterModel.items[0], value: e.target.value }]
            })}
            label="Filtrer par type"
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="">Tous les types</MenuItem>
            <MenuItem value=".es-query">Recherche dans les logs</MenuItem>
            <MenuItem value=".index-threshold">Seuil sur les métriques</MenuItem>
            <MenuItem value="logs.alert.document.count">Seuil sur les logs</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": { border: "none", borderRadius: '8px' },
          "& .MuiDataGrid-cell": { borderBottom: "none" },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
            borderRadius: '8px 8px 0 0'
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400]
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
            borderRadius: '0 0 8px 8px'
          },
          "& .MuiCheckbox-root": {
            color: `${colors.greenAccent[200]} !important`
          },
          "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
            color: `${colors.grey[100]} !important`
          },
          "& .metric": { borderLeft: `4px solid ${colors.greenAccent[500]}` },
          "& .log": { borderLeft: `4px solid ${colors.blueAccent[500]}` },
          "& .uptime": { borderLeft: `4px solid ${colors.yellowAccent[500]}` },
          "& .anomaly": { borderLeft: `4px solid ${colors.redAccent[500]}` }
        }}
      >
        <DataGrid
          rows={rules}
          columns={columns}
          components={{ Toolbar: GridToolbar, DetailPanelExpandIcon: ExpandMoreIcon }}
          loading={loading}
          filterModel={filterModel}
          onFilterModelChange={setFilterModel}
          getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
          getRowClassName={(params) => {
            const type = params.row.alertTypeId;
            if (type?.startsWith('.es-query')) return 'metric';
            if (type?.startsWith('logs')) return 'log';
            if (type?.startsWith('uptime')) return 'uptime';
            return '';
          }}
          getDetailPanelContent={({ row }) => (
            <Box sx={{ p: 3, backgroundColor: colors.primary[700], borderRadius: '8px' }}>
              <Typography variant="h6">Détails de la règle</Typography>
              <pre style={{ padding: '10px', borderRadius: '4px' }}>
                {JSON.stringify(row, null, 2)}
              </pre>
            </Box>
          )}
          getDetailPanelHeight={() => 'auto'}
          disableSelectionOnClick
          density="comfortable"
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: { pageSize: 10 },
            sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] }
          }}
        />
      </Box>

      <Dialog
        open={deleteConfirmOpen}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Confirmer la suppression</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Êtes-vous sûr de vouloir supprimer cette règle ? Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary" sx={{ borderRadius: '8px' }}>
            Annuler
          </Button>
          <Button onClick={handleConfirmDelete} color="error" autoFocus sx={{ borderRadius: '8px' }}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
};

export default AlertRulesDataGrid;