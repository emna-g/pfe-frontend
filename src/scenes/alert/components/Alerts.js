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
  Button,
  CircularProgress,
  Paper,
  Divider,
  Tooltip,
  Alert,
  AlertTitle,
  Rating,
  Fade,
  Slide,
  ButtonGroup,
  Snackbar,
  Card,
  CardContent,
  CardActions,
  Switch,
  FormControlLabel,
  LinearProgress
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import WarningIcon from '@mui/icons-material/Warning';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckIcon from '@mui/icons-material/Check';
import RefreshIcon from '@mui/icons-material/Refresh';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import TranslateIcon from '@mui/icons-material/Translate';
import { tokens } from "../../../config/theme";
import useAlerts from '../hooks/useAlerts';
import axios from 'axios';

// Fonction utilitaire pour parser les dates
const parseCustomDate = (dateString) => {
  if (!dateString) return null;
  
  try {
    if (typeof dateString === 'string' && dateString.includes('@')) {
      const [datePart, timePart] = dateString.split(' @ ');
      const standardFormat = `${datePart} ${timePart}`;
      return new Date(standardFormat);
    }
    return new Date(dateString);
  } catch (error) {
    console.error('Erreur parsing date:', error);
    return null;
  }
};

// Hook pour l'effet de frappe (typewriter)
const useTypewriter = (text, speed = 30) => {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!text) return;
    
    setIsTyping(true);
    setDisplayText('');
    let i = 0;
    
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayText(text.slice(0, i + 1));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  return { displayText, isTyping };
};

// Composant pour une solution individuelle
const SolutionCard = ({ solution, index, onCopy, onRate, colors }) => {
  const [rating, setRating] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(solution);
    setCopied(true);
    onCopy(solution);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRate = (newRating) => {
    setRating(newRating);
    onRate(index, newRating);
  };

  return (
    <Card sx={{ 
      mb: 2, 
      backgroundColor: colors.primary[600],
      border: `1px solid ${colors.greenAccent[500]}`,
      '&:hover': {
        backgroundColor: colors.primary[500],
        transform: 'translateY(-2px)',
        transition: 'all 0.3s ease'
      }
    }}>
      <CardContent>
        <Typography variant="body1" sx={{ 
          whiteSpace: 'pre-wrap',
          lineHeight: 1.6,
          fontFamily: 'Roboto, sans-serif'
        }}>
          {solution}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Box display="flex" alignItems="center" gap={1}>
          <Tooltip title={copied ? "Copié !" : "Copier cette solution"}>
            <IconButton 
              onClick={handleCopy}
              size="small"
              sx={{ 
                color: copied ? colors.greenAccent[400] : colors.grey[300],
                '&:hover': { color: colors.greenAccent[400] }
              }}
            >
              <ContentCopyIcon />
            </IconButton>
          </Tooltip>
          <Typography variant="caption" color="textSecondary">
            Solution #{index + 1}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="caption" color="textSecondary">
            Utile ?
          </Typography>
          <Rating
            value={rating}
            onChange={(_, newValue) => handleRate(newValue)}
            size="small"
            sx={{
              '& .MuiRating-iconFilled': {
                color: colors.greenAccent[400]
              }
            }}
          />
        </Box>
      </CardActions>
    </Card>
  );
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
  
  // États pour la modal IA Premium
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSolutions, setAiSolutions] = useState('');
  const [currentAlertForAI, setCurrentAlertForAI] = useState(null);
  const [streamingMode, setStreamingMode] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('fr');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [aiProgress, setAiProgress] = useState(0);
  
  const [filterModel, setFilterModel] = useState({
    items: [{ field: 'severity', operator: 'contains', value: '' }],
  });

  // Hook typewriter pour l'effet de frappe
  const { displayText: typedSolutions, isTyping } = useTypewriter(
    streamingMode ? aiSolutions : '', 
    20
  );

  // Langues disponibles (seulement français et anglais)
  const languages = {
    'fr': 'Français',
    'en': 'English'
  };

  // Fonction pour créer un prompt enrichi
  const createEnrichedPrompt = (alert, language = 'fr') => {
    const getFirstValue = (field) => Array.isArray(alert[field]) ? alert[field][0] : alert[field];
    const extractIndex = () => {
        const match = getFirstValue('message').match(/index: (\S+)/);
        return match ? match[1] : 'UNKNOWN_INDEX';
    };
    const languageConfig = {
      'fr': {
        responseInstruction: '📝 Répondez EN FRANÇAIS avec cette structure :',
        sections: {
          diagnostic: '[🔎 DIAGNOSTIC]',
          actions: '[🛠 ACTIONS IMMÉDIATES]',
          config: '[🔧 CONFIGURATION]',
          urgency: '[⚠️ URGENCE]'
        },
        diagnosticText: '- Cause probable (1 phrase technique)\n   - Services impactés (Apache/MySQL/etc.)',
        actionsText: {
          apache: "Vérifier httpd : sudo tail -n 50 /var/log/httpd/error_log",
          mysql: "Tester les connexions : mysqladmin -u root -p ping",
          generic: "Inspecter le service concerné"
        },
        configText: '- Fichier à vérifier (ex: /etc/httpd/conf/httpd.conf)\n   - Paramètre Logstash pertinent',
        urgencyText: '- Niveau (Low/Medium/High/Critical)\n   - Temps estimé de résolution',
        exampleTitle: 'Exemple de réponse attendue :',
        example: {
          diagnostic: '- Cause probable : Saturation des workers Apache\n   - Services impactés : Apache, PHP-FPM',
          actions: '• Redémarrer Apache : sudo systemctl restart httpd\n   • Vérifier charge CPU : top -bn1 | grep httpd',
          config: '- Fichier : /etc/httpd/conf/httpd.conf\n   - Paramètre : MaxRequestWorkers 150 → 250',
          urgency: '- Niveau : High\n   - Temps : 15 minutes'
        }
      },
      'en': {
        responseInstruction: '📝 Respond IN ENGLISH with this structure:',
        sections: {
          diagnostic: '[🔎 DIAGNOSIS]',
          actions: '[🛠 IMMEDIATE ACTIONS]',
          config: '[🔧 CONFIGURATION]',
          urgency: '[⚠️ URGENCY]'
        },
        diagnosticText: '- Probable cause (1 technical sentence)\n   - Impacted services (Apache/MySQL/etc.)',
        actionsText: {
          apache: "Check httpd: sudo tail -n 50 /var/log/httpd/error_log",
          mysql: "Test connections: mysqladmin -u root -p ping",
          generic: "Inspect the concerned service"
        },
        configText: '- File to check (ex: /etc/httpd/conf/httpd.conf)\n   - Relevant Logstash parameter',
        urgencyText: '- Level (Low/Medium/High/Critical)\n   - Estimated resolution time',
        exampleTitle: 'Expected response example:',
        example: {
          diagnostic: '- Probable cause: Apache workers saturation\n   - Impacted services: Apache, PHP-FPM',
          actions: '• Restart Apache: sudo systemctl restart httpd\n   • Check CPU load: top -bn1 | grep httpd',
          config: '- File: /etc/httpd/conf/httpd.conf\n   - Parameter: MaxRequestWorkers 150 → 250',
          urgency: '- Level: High\n   - Time: 15 minutes'
        }
      }
    };
  
    const config = languageConfig[language] || languageConfig['fr'];
    const message = getFirstValue('message');
  
    return `You are a technical assistant specialized in DevOps monitoring. Context:
  
  🛠️ Stack:
  - Collection: Filebeat
  - Processing: Logstash
  - Storage: Elasticsearch
  - Alerting: Kibana
  
  📌 Monitored targets:
  - Application servers
  - Services (Apache/MySQL/Firewall)
  - Corporate websites
  
  🔍 Received alert:
  • Name: ${getFirstValue('alertName')}
  • Index: ${extractIndex()}
  • Message: ${message.replace(/\n/g, '\n  ')}
  
  ${config.responseInstruction}
  
  1. ${config.sections.diagnostic} 
     ${config.diagnosticText}
  
  2. ${config.sections.actions} 
     • ${message.includes('apache') ? 
       config.actionsText.apache : 
       message.includes('mysql') ? 
       config.actionsText.mysql : 
       config.actionsText.generic}
  
  3. ${config.sections.config} 
     ${config.configText}
  
  4. ${config.sections.urgency} 
     ${config.urgencyText}
  
  ${config.exampleTitle}
  1. ${config.sections.diagnostic} 
     ${config.example.diagnostic}
  
  2. ${config.sections.actions} 
     ${config.example.actions}
  
  3. ${config.sections.config} 
     ${config.example.config}
  
  4. ${config.sections.urgency} 
     ${config.example.urgency}`;
  };

// Helper function to handle array fields
function getFirstValue(field) {
    return Array.isArray(this[field]) ? this[field][0] : this[field];
}
  

  // Fonction pour parser et formater les solutions
  const parseSolutions = (rawSolutions) => {
    if (!rawSolutions) return [];
    
    // Séparer les solutions par des indicateurs communs
    const solutions = rawSolutions
      .split(/[-•]\s*/)
      .filter(sol => sol.trim().length > 10)
      .map(sol => sol.trim())
      .slice(0, 3); // Limiter à 3 solutions
    
    return solutions.length > 0 ? solutions : [rawSolutions];
  };

  // Fonction IA modifiée pour utiliser Gemini 2.5 Flash
  const callAI = async (alert) => {
  

    setAiLoading(true);
    setAiProgress(0);
    
    let progressTimer;
    
    try {
      const prompt = createEnrichedPrompt(alert, selectedLanguage);
      
      // Simulation de progression
      progressTimer = setInterval(() => {
        setAiProgress(prev => Math.min(prev + 10, 90));
      }, 200);
      
      // Appel à l'API Gemini 2.5 Flash
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=AIzaSyB4J36pNepwSg7ut6lVyONr7OUdOj_CVGA`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 32,
            topP: 1,
            maxOutputTokens: 8192
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
        }
      );
      
      if (progressTimer) {
        clearInterval(progressTimer);
      }
      setAiProgress(100);
      
      if (res.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const solutions = res.data.candidates[0].content.parts[0].text;
        setAiSolutions(solutions);
        
       
        
        setSnackbarMessage('✨ Solutions IA générées avec succès !');
        setSnackbarOpen(true);
      } else {
        throw new Error('Réponse inattendue de l\'API Gemini');
      }
    } catch (error) {
      if (progressTimer) {
        clearInterval(progressTimer);
      }
      let errorMessage = '❌ Erreur lors de l\'appel à l\'API Gemini';
      
      if (error.response) {
        const status = error.response.status;
        const errorData = error.response.data;
        
        if (status === 400) {
          errorMessage += ': Requête invalide - Vérifiez le format des données';
        } else if (status === 403) {
          errorMessage += ': API Key invalide ou permissions insuffisantes';
        } else if (status === 429) {
          errorMessage += ': Limite de quota dépassée';
        } else if (status === 500) {
          errorMessage += ': Erreur serveur Google';
        } else {
          errorMessage += `: ${status} - ${errorData?.error?.message || 'Erreur inconnue'}`;
        }
      } else if (error.request) {
        errorMessage += ': Pas de réponse du serveur Gemini';
      } else {
        errorMessage += `: ${error.message}`;
      }
      
      setAiSolutions(errorMessage);
      setSnackbarMessage('❌ Erreur lors de la génération des solutions');
      setSnackbarOpen(true);
      console.error('Erreur détaillée Gemini:', error);
    } finally {
      setAiLoading(false);
      setTimeout(() => setAiProgress(0), 1000);
    }
  };

  // Gestion des actions
  const handleAIClick = async (alert) => {
    setCurrentAlertForAI(alert);
    setAiModalOpen(true);
    setAiSolutions('');
    await callAI(alert);
  };

  const handleAIModalClose = () => {
    setAiModalOpen(false);
    setCurrentAlertForAI(null);
    setAiSolutions('');
  };

  const handleCopySolution = (solution) => {
    setSnackbarMessage('📋 Solution copiée dans le presse-papiers !');
    setSnackbarOpen(true);
  };

  const handleRateSolution = (index, rating) => {
    console.log(`Solution ${index + 1} notée: ${rating}/5`);
    setSnackbarMessage(`⭐ Solution ${index + 1} notée: ${rating}/5`);
    setSnackbarOpen(true);
  };

  const handleLanguageChange = (newLanguage) => {
    setSelectedLanguage(newLanguage);
    if (currentAlertForAI) {
      callAI(currentAlertForAI);
    }
  };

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

  // Gestion de l'affichage des détails
  const handleDetailsClick = (alertId) => {
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      setSelectedAlert({
        ...alert,
        alert_name: alert.alertName
      });
      setDetailsOpen(true);
    }
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedAlert(null);
  };

  const handleMarkAsRead = async (alertId) => {
    await markAlertAsRead(alertId);
  };

  const handleRefresh = () => {
    fetchAlerts();
  };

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
      flex: 1.2,
      minWidth: 200,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const isRead = params.row.isRead;
  
        
        return (
          <Box display="flex" justifyContent="space-between" gap={1}>
            <Tooltip title="Voir les détails">
              <IconButton 
                color="primary" 
                onClick={() => handleDetailsClick(params.row.id)}
                size="small"
                
              >
                <VisibilityIcon 
                sx={{ 
                  color: colors.grey[300]}}/>
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Générer solutions IA">
  <IconButton 
    color="secondary" 
    onClick={() => handleAIClick(params.row)}
    size="small"
    sx={{ 
      backgroundColor: colors.greenAccent[700],
      '&:hover': {
        backgroundColor: colors.greenAccent[500]
      }
    }}
  >
    <SmartToyIcon />
  </IconButton>
</Tooltip>
            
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
          
        </Typography>
        <Box display="flex" gap={2}>
          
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
                backgroundColor: colors.primary[400],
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

      {/* Modal IA Premium */}
      <Dialog
        open={aiModalOpen}
        onClose={handleAIModalClose}
        aria-labelledby="ai-dialog-title"
        maxWidth="lg"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" }}
      >
        <DialogTitle sx={{ 
          background: `linear-gradient(45deg, ${colors.greenAccent[700]}, ${colors.blueAccent[700]})`,
          color: colors.grey[100],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2
        }}>
          <Box display="flex" alignItems="center" gap={1}>
            <SmartToyIcon />
            <Typography variant="h5" component="div">
              Solutions IA 
            </Typography>
          </Box>
          <Chip 
            icon={<AutoFixHighIcon />}
            color="secondary"
            variant="outlined"
          />
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          {currentAlertForAI && (
            <Box>
              {/* En-tête de l'alerte */}
              <Paper sx={{ 
                p: 2, 
                mb: 3, 
                //backgroundColor: colors.grey[700],
                border: `1px solid ${colors.greenAccent[500]}`
              }}>
                <Typography variant="h6" gutterBottom sx={{ color: colors.greenAccent[400] }}>
                  📊 Analyse de l'alerte
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
                  <Chip 
                    label={currentAlertForAI.alertName} 
                    color="info" 
                    variant="outlined"
                    icon={<WarningIcon />}
                  />
                  <Chip 
                    label={currentAlertForAI.severity} 
                    color={getSeverityColor(currentAlertForAI.severity)}
                    variant="filled"
                  />
                  <Chip 
                    label={parseCustomDate(currentAlertForAI.timestamp)?.toLocaleString('fr-FR')} 
                    color="default" 
                    variant="outlined"
                  />
                </Box>
                <Typography variant="body2" sx={{ 
                  //backgroundColor: colors.grey[700],
                  p: 1.5,
                  borderRadius: 1,
                  fontFamily: 'monospace'
                }}>
                  {currentAlertForAI.message}
                </Typography>
              </Paper>

      {/* Contrôles de langue et mode */}
      <Box display="flex" gap={2} mb={3} alignItems="center">
                <FormControl sx={{ minWidth: 150 }}>
                 
                </FormControl>
                
                
                
               
              </Box>

              <Divider sx={{ mb: 5 }} />

              {/* Zone de chargement */}
              {aiLoading && (
                <Fade in={aiLoading}>
                  <Box textAlign="center" mb={3}>
                    <CircularProgress 
                      size={60} 
                      sx={{ 
                        mb: 2
                      }} 
                    />
                    <Typography variant="h6" color={colors.greenAccent[400]}>
                      🤖 Gemini analyse votre alerte...
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={aiProgress} 
                      sx={{ 
                        mt: 2,
                        height: 8,
                        borderRadius: 4,
                        '& .MuiLinearProgress-bar': {
                          //backgroundColor: colors.greenAccent[400]
                        }
                      }}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {aiProgress}% - Génération en cours...
                    </Typography>
                  </Box>
                </Fade>
              )}

              {/* Zone de solutions */}
              {(aiSolutions || typedSolutions) && (
                <Fade in={Boolean(aiSolutions || typedSolutions)}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ 
                      
                      color: colors.greenAccent[400],
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <AutoFixHighIcon />
                      Solutions recommandées par IA
                      {isTyping && <CircularProgress size={16} />}
                    </Typography>
                    
                    {streamingMode ? (
                      <Paper sx={{ 
                        p: 3, 
                        //backgroundColor: colors.grey[700],
                        border: `1px solid ${colors.greenAccent[500]}`
                      }}>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6,
                            fontFamily: 'Roboto, sans-serif',
                            minHeight: '100px'
                          }}
                        >
                          {typedSolutions}
                          {isTyping && <span style={{ opacity: 0.7 }}>|</span>}
                        </Typography>
                      </Paper>
                    ) : (
                      <Box>
                        {parseSolutions(aiSolutions).map((solution, index) => (
                          <SolutionCard
                            key={index}
                            solution={solution}
                            index={index}
                            onCopy={handleCopySolution}
                            onRate={handleRateSolution}
                            colors={colors}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Fade>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <ButtonGroup variant="outlined">
            <Button
              onClick={() => handleLanguageChange('fr')}
              color={selectedLanguage === 'fr' ? 'secondary' : 'primary'}
              variant={selectedLanguage === 'fr' ? 'contained' : 'outlined'}
            >
              FR
            </Button>
            <Button
              onClick={() => handleLanguageChange('en')}
              color={selectedLanguage === 'en' ? 'secondary' : 'primary'}
              variant={selectedLanguage === 'en' ? 'contained' : 'outlined'}
            >
              EN
            </Button>
          </ButtonGroup>
          
          <Button 
            onClick={() => currentAlertForAI && callAI(currentAlertForAI)}
            color="secondary"
            variant="contained"
            startIcon={<RefreshIcon />}
            disabled={aiLoading}
          >
            Régénérer
          </Button>
          
          <Button onClick={handleAIModalClose} color={colors.greenAccent[500]}>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity="info"
          sx={{ 
            color: colors.grey[100]
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AlertsDataGrid;