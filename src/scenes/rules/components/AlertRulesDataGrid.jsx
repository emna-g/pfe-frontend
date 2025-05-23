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
  MenuItem
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from '@mui/icons-material/Edit';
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
  const [filterModel, setFilterModel] = useState({
    items: [{ field: 'rule_type_id', operator: 'contains', value: '' }],
  });

  useEffect(() => {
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

  // Colonnes du DataGrid
  const columns = [
    { 
      field: 'name', 
      headerName: 'Nom', 
      flex: 1.5,
      minWidth: 200 
    },
    { 
      field: 'rule_type_id', 
      headerName: 'Type', 
      flex: 1,
      renderCell: (params) => {
        const typeMap = {
          'metrics.alert.threshold': 'Métrique',
          'logs.alert.document.count': 'Logs',
          'uptime.duration.anomaly': 'Disponibilité',
          'ml.anomaly_detection': 'Anomalie'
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
        switch(params.row.rule_type_id) {
          case 'metrics.alert.threshold':
            return `${config.metric} ${config.comparator} ${config.threshold}`;
          case 'logs.alert.document.count':
            return `Count: ${config.count} | Query: ${config.query}`;
          default:
            return JSON.stringify(config);
        }
      }
    },
    { 
      field: 'severity', 
      headerName: 'Sévérité', 
      flex: 0.7,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'critical' ? 'error' :
            params.value === 'warning' ? 'warning' : 'info'
          }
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

      <Box display="flex" gap={2} mb={2}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filtrer par type</InputLabel>
          <Select
            value={filterModel.items[0].value}
            onChange={(e) => setFilterModel({
              items: [{ ...filterModel.items[0], value: e.target.value }]
            })}
            label="Filtrer par type"
          >
            <MenuItem value="">Tous les types</MenuItem>
            <MenuItem value="metrics.alert.threshold">Métrique</MenuItem>
            <MenuItem value="logs.alert.document.count">Logs</MenuItem>
            <MenuItem value="uptime.duration.anomaly">Disponibilité</MenuItem>
            <MenuItem value="ml.anomaly_detection">Anomalie</MenuItem>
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
          "& .metric": { borderLeft: `4px solid ${colors.greenAccent[500]}` },
          "& .log": { borderLeft: `4px solid ${colors.blueAccent[500]}` },
          "& .uptime": { borderLeft: `4px solid ${colors.yellowAccent[500]}` },
          "& .anomaly": { borderLeft: `4px solid ${colors.redAccent[500]}` }
        }}
      >
        <DataGrid
          rows={rules}
          columns={columns}
          components={{ 
            Toolbar: GridToolbar,
            DetailPanelExpandIcon: ExpandMoreIcon,
          }}
          loading={loading}
          filterModel={filterModel}
          onFilterModelChange={setFilterModel}
          getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
          getRowClassName={(params) => {
            const type = params.row.rule_type_id;
            if (type?.startsWith('metrics')) return 'metric';
            if (type?.startsWith('logs')) return 'log';
            if (type?.startsWith('uptime')) return 'uptime';
            if (type?.startsWith('ml')) return 'anomaly';
            return '';
          }}
          getDetailPanelContent={({ row }) => (
            <Box sx={{ p: 3 }}>
              <Typography variant="h6">Détails de la règle</Typography>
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