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
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckIcon from '@mui/icons-material/Check';
import RefreshIcon from '@mui/icons-material/Refresh';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import HistoryIcon from '@mui/icons-material/History';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SaveIcon from '@mui/icons-material/Save';
import TranslateIcon from '@mui/icons-material/Translate';
import SpeedIcon from '@mui/icons-material/Speed';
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
  const [solutionsHistory, setSolutionsHistory] = useState({});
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

  // Langues disponibles
  const languages = {
    'fr': 'Français',
    'en': 'English',
    'es': 'Español',
    'ar': 'العربية'
  };

  // Fonction pour créer un prompt enrichi
  const createEnrichedPrompt = (alert, language) => {
    const languagePrompts = {
      'fr': `Analysez cette alerte système et proposez 3 solutions concrètes sous forme de tirets:
      
🔍 CONTEXTE DE L'ALERTE:
- Nom: ${alert.alertName}
- Sévérité: ${alert.severity}
- Horodatage: ${parseCustomDate(alert.timestamp)?.toLocaleString('fr-FR')}
- Message: ${alert.message}

🎯 DEMANDE:
Proposez 3 solutions techniques précises et applicables pour résoudre ce problème de log. Formatez votre réponse avec des tirets clairs et incluez des commandes ou étapes spécifiques si nécessaire.`,
      
      'en': `Analyze this system alert and provide 3 concrete solutions in bullet points:
      
🔍 ALERT CONTEXT:
- Name: ${alert.alertName}
- Severity: ${alert.severity}
- Timestamp: ${parseCustomDate(alert.timestamp)?.toLocaleString('en-US')}
- Message: ${alert.message}

🎯 REQUEST:
Provide 3 precise and actionable technical solutions to resolve this log issue. Format your response with clear bullet points and include specific commands or steps when necessary.`,
      
      'es': `Analiza esta alerta del sistema y proporciona 3 soluciones concretas en viñetas:
      
🔍 CONTEXTO DE LA ALERTA:
- Nombre: ${alert.alertName}
- Severidad: ${alert.severity}
- Marca de tiempo: ${parseCustomDate(alert.timestamp)?.toLocaleString('es-ES')}
- Mensaje: ${alert.message}

🎯 SOLICITUD:
Proporciona 3 soluciones técnicas precisas y aplicables para resolver este problema de log. Formatea tu respuesta con viñetas claras e incluye comandos o pasos específicos si es necesario.`,
      
      'ar': `حلل هذا التنبيه النظام واقترح 3 حلول ملموسة بنقطة التعداد:
      
🔍 سياق التنبيه:
- الاسم: ${alert.alertName}
- الخطورة: ${alert.severity}
- الطابع الزمني: ${parseCustomDate(alert.timestamp)?.toLocaleString('ar')}
- الرسالة: ${alert.message}

🎯 الطلب:
اقترح 3 حلول تقنية دقيقة وقابلة للتطبيق لحل مشكلة السجل هذه. قم بتنسيق إجابتك بنقاط واضحة وتضمين أوامر أو خطوات محددة عند الضرورة.`
    };
    
    return languagePrompts[language] || languagePrompts['fr'];
  };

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

  // Fonction IA améliorée avec simulation de streaming
  // Fonction IA améliorée avec simulation de streaming
const callAI = async (alert) => {
  const alertKey = `${alert.id}-${selectedLanguage}`;
  
  // Vérifier le cache
  if (solutionsHistory[alertKey]) {
    setAiSolutions(solutionsHistory[alertKey]);
    return;
  }

  setAiLoading(true);
  setAiProgress(0);
  
  let progressTimer; // Déclarer la variable ici
  
  try {
    const prompt = createEnrichedPrompt(alert, selectedLanguage);
    
    // Simulation de progression
    progressTimer = setInterval(() => {
      setAiProgress(prev => Math.min(prev + 10, 90));
    }, 200);
    
    const res = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'gemma2-9b-it',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1500,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_GROQ_API_KEY || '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'}`,
        },
      }
    );
    
    if (progressTimer) {
      clearInterval(progressTimer);
    }
    setAiProgress(100);
    
    if (res.data?.choices?.[0]?.message?.content) {
      const solutions = res.data.choices[0].message.content;
      setAiSolutions(solutions);
      
      // Sauvegarder dans l'historique
      setSolutionsHistory(prev => ({
        ...prev,
        [alertKey]: solutions
      }));
      
      setSnackbarMessage('✨ Solutions IA générées avec succès !');
      setSnackbarOpen(true);
    } else {
      throw new Error('Réponse inattendue de l\'API IA');
    }
  } catch (error) {
    if (progressTimer) {
      clearInterval(progressTimer);
    }
    let errorMessage = '❌ Erreur lors de l\'appel à l\'API IA';
    if (error.response) {
      errorMessage += `: ${error.response.status} - ${error.response.data?.error?.message || 'Pas de détail'}`;
    } else if (error.request) {
      errorMessage += ': Pas de réponse du serveur';
    } else {
      errorMessage += `: ${error.message}`;
    }
    setAiSolutions(errorMessage);
    setSnackbarMessage('❌ Erreur lors de la génération des solutions');
    setSnackbarOpen(true);
    console.error('Erreur détaillée IA:', error);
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
        const alertKey = `${params.row.id}-${selectedLanguage}`;
        const hasCachedSolution = solutionsHistory[alertKey];
        
        return (
          <Box display="flex" justifyContent="space-between" gap={1}>
            <Tooltip title="Voir les détails">
              <IconButton 
                color="primary" 
                onClick={() => handleDetailsClick(params.row.id)}
                size="small"
              >
                <VisibilityIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title={hasCachedSolution ? "Solutions IA (En cache)" : "Générer solutions IA"}>
              <IconButton 
                color="secondary" 
                onClick={() => handleAIClick(params.row)}
                size="small"
                sx={{ 
                  backgroundColor: hasCachedSolution ? colors.greenAccent[600] : colors.greenAccent[700],
                  position: 'relative',
                  '&:hover': {
                    backgroundColor: colors.greenAccent[500]
                  }
                }}
              >
                <SmartToyIcon />
                {hasCachedSolution && (
                  <Box sx={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: colors.yellowAccent[400]
                  }} />
                )}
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
          <Chip 
            icon={<HistoryIcon />}
            label={`${Object.keys(solutionsHistory).length} solutions en cache`}
            color="info"
            variant="outlined"
          />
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
    justifyContent: 'space-between'
  }}>
    <Box display="flex" alignItems="center" gap={1}>
      <SmartToyIcon />
      <Typography variant="h6">
        🚀 Assistant IA Premium - Solutions Intelligentes
      </Typography>
    </Box>
    
    <Box display="flex" alignItems="center" gap={2}>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <Select
          value={selectedLanguage}
          onChange={(e) => handleLanguageChange(e.target.value)}
          sx={{ color: 'white', '& .MuiSelect-icon': { color: 'white' } }}
        >
          {Object.entries(languages).map(([code, name]) => (
            <MenuItem key={code} value={code}>
              <Box display="flex" alignItems="center" gap={1}>
                <TranslateIcon fontSize="small" />
                {name}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      <FormControlLabel
        control={
          <Switch
            checked={streamingMode}
            onChange={(e) => setStreamingMode(e.target.checked)}
            color="secondary"
          />
        }
        label={
          <Box display="flex" alignItems="center" gap={1}>
            <SpeedIcon fontSize="small" />
            <Typography variant="caption">Mode Streaming</Typography>
          </Box>
        }
        sx={{ color: 'white', '& .MuiFormControlLabel-label': { fontSize: '0.85rem' } }}
      />
    </Box>
  </DialogTitle>
  
  <DialogContent sx={{ 
    backgroundColor: colors.primary[600],
    minHeight: '500px',
    padding: '20px'
  }}>
    {currentAlertForAI && (
      <Box mb={3}>
        <Paper sx={{ 
          p: 2, 
          backgroundColor: colors.primary[700],
          border: `1px solid ${colors.blueAccent[500]}`
        }}>
          <Typography variant="h6" color={colors.greenAccent[400]} gutterBottom>
            📋 Contexte de l'alerte analysée
          </Typography>
          <Divider sx={{ mb: 2, backgroundColor: colors.grey[600] }} />
          <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
            <Typography variant="body2">
              <strong>Nom:</strong> {currentAlertForAI.alertName}
            </Typography>
            <Typography variant="body2">
              <strong>Sévérité:</strong> 
              <Chip 
                label={currentAlertForAI.severity} 
                color={getSeverityColor(currentAlertForAI.severity)}
                size="small"
                sx={{ ml: 1 }}
              />
            </Typography>
            <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}>
              <strong>Date:</strong> {parseCustomDate(currentAlertForAI.timestamp)?.toLocaleString(selectedLanguage === 'fr' ? 'fr-FR' : 'en-US')}
            </Typography>
            <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}>
              <strong>Message:</strong> {currentAlertForAI.message}
            </Typography>
          </Box>
        </Paper>
      </Box>
    )}

    {/* Barre de progression */}
    {aiLoading && (
      <Box mb={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2" color={colors.greenAccent[400]}>
            🧠 IA en cours d'analyse...
          </Typography>
          <Typography variant="caption">
            {aiProgress}%
          </Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={aiProgress}
          sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.primary[700],
            '& .MuiLinearProgress-bar': {
              backgroundColor: colors.greenAccent[500]
            }
          }}
        />
      </Box>
    )}

    {/* Zone des solutions */}
    <Box>
      <Typography variant="h6" color={colors.greenAccent[400]} gutterBottom>
        💡 Solutions IA Générées
      </Typography>
      
      {aiLoading ? (
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <CircularProgress color="secondary" />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Génération des solutions en cours...
          </Typography>
        </Box>
      ) : aiSolutions ? (
        <Box>
          {streamingMode ? (
            <Paper sx={{ 
              p: 3, 
              backgroundColor: colors.primary[700],
              border: `1px solid ${colors.greenAccent[600]}`,
              minHeight: '200px'
            }}>
              <Typography 
                variant="body1" 
                sx={{ 
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.6,
                  fontFamily: 'Roboto Mono, monospace'
                }}
              >
                {typedSolutions}
                {isTyping && (
                  <Box component="span" sx={{ 
                    display: 'inline-block',
                    width: '2px',
                    height: '1.2em',
                    backgroundColor: colors.greenAccent[400],
                    marginLeft: '2px',
                    animation: 'blink 1s infinite'
                  }} />
                )}
              </Typography>
            </Paper>
          ) : (
            parseSolutions(aiSolutions).map((solution, index) => (
              <SolutionCard
                key={index}
                solution={solution}
                index={index}
                onCopy={handleCopySolution}
                onRate={handleRateSolution}
                colors={colors}
              />
            ))
          )}
        </Box>
      ) : (
        <Alert severity="info" sx={{ backgroundColor: colors.primary[700] }}>
          <AlertTitle>🤖 Assistant IA Prêt</AlertTitle>
          L'analyse de votre alerte va commencer automatiquement...
        </Alert>
      )}
    </Box>
  </DialogContent>

  <DialogActions sx={{ 
    backgroundColor: colors.primary[700],
    justifyContent: 'space-between',
    padding: '16px 24px'
  }}>
    <Box display="flex" alignItems="center" gap={2}>
      <ButtonGroup variant="contained" size="small">
        <Button
          startIcon={<PlayArrowIcon />}
          onClick={() => currentAlertForAI && callAI(currentAlertForAI)}
          disabled={aiLoading}
          color="secondary"
        >
          Régénérer
        </Button>
        <Button
          startIcon={<SaveIcon />}
          onClick={() => {
            if (aiSolutions) {
              const blob = new Blob([aiSolutions], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `solutions-${currentAlertForAI?.alertName || 'alert'}-${Date.now()}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }
          }}
          disabled={!aiSolutions || aiLoading}
          color="info"
        >
          Sauvegarder
        </Button>
      </ButtonGroup>
    </Box>

    <Box display="flex" gap={1}>
      <Button 
        onClick={handleAIModalClose} 
        color="inherit"
        variant="outlined"
      >
        Fermer
      </Button>
      <Button
        onClick={() => {
          if (aiSolutions) {
            navigator.clipboard.writeText(aiSolutions);
            setSnackbarMessage('📋 Toutes les solutions copiées !');
            setSnackbarOpen(true);
          }
        }}
        color="success"
        variant="contained"
        disabled={!aiSolutions || aiLoading}
        startIcon={<ContentCopyIcon />}
      >
        Copier tout
      </Button>
    </Box>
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
          severity="success"
          sx={{ backgroundColor: colors.greenAccent[700] }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Styles CSS pour l'animation du curseur */}
      <style jsx>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </Box>
  );
};

export default AlertsDataGrid;