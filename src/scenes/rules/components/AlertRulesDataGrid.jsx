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
    Alert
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
    const [debugInfo, setDebugInfo] = useState('');
    const [filterModel, setFilterModel] = useState({
      items: [{ field: 'alertTypeId', operator: 'contains', value: '' }],
    });

    useEffect(() => {
      const userRole = localStorage.getItem('userRole') || 'admin'; // Force admin pour test
      setCurrentUserRole(userRole);
    }, []);

    // Debug détaillé
    useEffect(() => {
    
      
      if (rules && rules.length > 0) {
      }
    }, [rules, loading, error, enableRule, disableRule]);

    // Test simple du switch
    const handleSwitchTest = (event, ruleId, currentValue) => {
      event.stopPropagation();
      console.log('🔄 Switch clicked!', {
        ruleId,
        currentValue,
        newValue: !currentValue,
        enableRule: typeof enableRule,
        disableRule: typeof disableRule
      });

      
      // Test si les fonctions existent
      if (typeof enableRule !== 'function') {
        console.error('❌ enableRule is not a function:', enableRule);
        setDebugInfo('ERROR: enableRule is not a function');
        return;
      }
      
      if (typeof disableRule !== 'function') {
        console.error('❌ disableRule is not a function:', disableRule);
        setDebugInfo('ERROR: disableRule is not a function');
        return;
      }

      // Appel des fonctions
      const executeToggle = async () => {
        try {
          if (currentValue) {
            console.log('🔴 Calling disableRule for:', ruleId);
            const result = await disableRule(ruleId);
            console.log('🔴 disableRule result:', result);
            setDebugInfo(`Disabled rule ${ruleId}, result: ${JSON.stringify(result)}`);
          } else {
            console.log('🟢 Calling enableRule for:', ruleId);
            const result = await enableRule(ruleId);
            console.log('🟢 enableRule result:', result);
            setDebugInfo(`Enabled rule ${ruleId}, result: ${JSON.stringify(result)}`);
          }
        } catch (error) {
          console.error('💥 Error in toggle:', error);
          setDebugInfo(`ERROR: ${error.message}`);
        }
      };

      executeToggle();
    };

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
        field: 'alertTypeId', 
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
          switch(params.row.alertTypeId) {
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
  field: 'enabled', // CHANGÉ: était 'isActive'
  headerName: 'État', 
  flex: 1,
  minWidth: 150,
  sortable: false,
  renderCell: (params) => {
    const isDisabled = currentUserRole !== 'admin' || loading;
    // CHANGÉ: Utilise params.value directement (qui correspond au field 'enabled')
    const currentValue = Boolean(params.value);

    return (
      <Box 
        display="flex" 
        alignItems="center"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <Switch
          checked={currentValue}
          onChange={(event) => {
            handleSwitchTest(event, params.row.id, currentValue);
          }}
          onClick={(event) => {
            event.stopPropagation();
          }}
          disabled={isDisabled}
          color="primary"
          size="small"
        />
        <Typography 
          variant="body2" 
          sx={{ 
            ml: 1,
            fontSize: '0.75rem',
            userSelect: 'none'
          }}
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
        minWidth: 150,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <Box 
            display="flex" 
            justifyContent="space-between"
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton 
              color="primary" 
              aria-label="modifier la règle"
              onClick={(e) => {
                e.stopPropagation();
                handleEditClick(params.row.id);
              }}
              disabled={currentUserRole !== 'admin'}
              size="small"
            >
              <EditIcon />
            </IconButton>
            <IconButton 
              color="error" 
              aria-label="supprimer la règle"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick(params.row.id);
              }}
              disabled={currentUserRole !== 'admin'}
              size="small"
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
        {/* Debug Info */}
        {debugInfo && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Debug: {debugInfo}
          </Alert>
        )}
        
        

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
              <MenuItem value=".index-threshold">Métrique</MenuItem>
              <MenuItem value="logs.alert.document.count">Logs</MenuItem>
              <MenuItem value="uptime.duration.anomaly">Disponibilité</MenuItem>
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
              const type = params.row.alertTypeId;
              if (type?.startsWith('.index-threshold')) return 'metric';
              if (type?.startsWith('logs')) return 'log';
              if (type?.startsWith('uptime')) return 'uptime';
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
    sortModel: [{ field: 'createdAt', sort: 'desc' }], // Garder comme ça ou changer si besoin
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