import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, Stepper, Step, StepLabel, Button, Alert, CircularProgress, Dialog, DialogTitle, DialogActions,
  Tabs, Tab, Snackbar, Divider, Fade,  useTheme,
} from '@mui/material';
import HelpIcon from '@mui/icons-material/HelpOutline';
import CategoryIcon from '@mui/icons-material/Category';
import EditIcon from '@mui/icons-material/Edit';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import useAlertRules from '../hooks/useAlertRules';
import CommonFields from './CommonFields';
import EsQueryRuleForm from './EsQueryRuleForm';
import IndexThresholdRuleForm from './IndexThresholdRuleForm';
import LogsThresholdRuleForm from './LogsThresholdRuleForm';
import NotificationsStep from './NotificationsStep';
import { tokens } from "../../../config/theme";
const steps = ["Type d’alerte", "Conditions", "Notifications"];

const tutorialContent = {
  types: `
Types d’alerte :
- Recherche logs : Détecte des événements (ex. erreurs 500).
- Seuil métriques : Surveille des valeurs (ex. CPU > 80%).
- Seuil logs : Compte les événements (ex. >100 erreurs).
  `,
  fields: `
Champs clés :
- Nom : Ex. "Erreur serveur".
- Description : But de l’alerte.
- Importance : Information à Critique.
- Seuil : Valeur déclenchante.
- Durée : Période surveillée.
  `,
  tips: `
Conseils :
- Nommez clairement vos alertes.
- Testez les requêtes dans Kibana.
- Vérifiez avant d’activer.
  `
};

const notificationOptions = [
  { id: "680c9d91-fd7b-40b0-92c8-69743163ca91", label: "Email" },
  { id: "1baa873e-8e07-4495-9af0-592a8e9d6822", label: "Monitorix" }
];

const getDefaultTypeSpecificFields = () => ({
  esQuery: {
    index: ['logs-*'],
    esQuery: '{"query":{"match_all":{}}}',
    timeField: '@timestamp',
    threshold: [1000],
    thresholdComparator: '>',
    timeWindowSize: 5,
    timeWindowUnit: 'm',
    aggType: 'count',
    groupBy: 'all',
    termSize: 5,
    excludeHitsFromPreviousRun: false,
    sourceFields: [],
  },
  indexThreshold: {
    index: ['logs-*'],
    timeField: '@timestamp',
    aggType: 'count',
    threshold: [1000],
    thresholdComparator: '>',
    timeWindowSize: 5,
    timeWindowUnit: 'm',
    groupBy: 'all',
    filterQuery: '',
  },
  logsThreshold: {
    logView: { type: 'log-view-reference', logViewId: 'default' },
    count: { value: 75, comparator: 'more than' },
    criteria: [{ field: 'log.level', comparator: 'equals', value: 'error' }],
    timeSize: 5,
    timeUnit: 'm',
  },
});

const AlertRuleForm = () => {
  const navigate = useNavigate();
  const { loading, error, createRule } = useAlertRules();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [activeStep, setActiveStep] = useState(0);
  const [ruleType, setRuleType] = useState('.es-query');
  const [commonFields, setCommonFields] = useState({
    name: '',
    description: '',
    tags: [],
    risk_score: 21,
    severity: 'low',
    isActive: true,
    notificationChannels: [],
  });
  const [typeSpecificFields, setTypeSpecificFields] = useState(getDefaultTypeSpecificFields());
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialTab, setTutorialTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const handleCommonFieldsChange = updatedFields => setCommonFields(updatedFields);
  const handleTypeSpecificChange = (type, value) => setTypeSpecificFields(fields => ({ ...fields, [type]: value }));
  const handleNotificationsChange = value => setCommonFields(fields => ({ ...fields, notificationChannels: value }));

  // --------- VALIDATION ---------
  const validateForm = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!commonFields.name) newErrors.name = "Nom requis";
      if (!commonFields.description) newErrors.description = "Description requise";
    } else if (activeStep === 1) {
      if (ruleType === '.es-query') {
        if (!typeSpecificFields.esQuery.index?.length) newErrors.index = "Source requise";
        if (!typeSpecificFields.esQuery.timeField) newErrors.timeField = "Champ date requis";
        if (!typeSpecificFields.esQuery.esQuery) newErrors.esQuery = "Requête requise";
        try {
          JSON.parse(typeSpecificFields.esQuery.esQuery);
        } catch (e) {
          newErrors.esQuery = "Requête JSON invalide";
        }
        if (!typeSpecificFields.esQuery.threshold?.length) newErrors.threshold = "Seuil requis";
        if (!typeSpecificFields.esQuery.thresholdComparator) newErrors.thresholdComparator = "Condition requise";
        if (!typeSpecificFields.esQuery.timeWindowSize) newErrors.timeWindowSize = "Durée requise";
        if (!typeSpecificFields.esQuery.timeWindowUnit) newErrors.timeWindowUnit = "Unité requise";
      } else if (ruleType === '.index-threshold') {
        if (!typeSpecificFields.indexThreshold.index?.length) newErrors.index = "Source requise";
        if (!typeSpecificFields.indexThreshold.timeField) newErrors.timeField = "Champ date requis";
        if (!typeSpecificFields.indexThreshold.aggType) newErrors.aggType = "Calcul requis";
        if (!typeSpecificFields.indexThreshold.threshold?.length) newErrors.threshold = "Seuil requis";
        if (!typeSpecificFields.indexThreshold.thresholdComparator) newErrors.thresholdComparator = "Condition requise";
        if (!typeSpecificFields.indexThreshold.timeWindowSize) newErrors.timeWindowSize = "Durée requise";
        if (!typeSpecificFields.indexThreshold.timeWindowUnit) newErrors.timeWindowUnit = "Unité requise";
        if (typeSpecificFields.indexThreshold.aggType !== 'count' && !typeSpecificFields.indexThreshold.aggField) {
          newErrors.aggField = "Champ calcul requis";
        }
        if (typeSpecificFields.indexThreshold.groupBy === 'top' && !typeSpecificFields.indexThreshold.termField) {
          newErrors.termField = "Champ regroupement requis";
        }
        if (typeSpecificFields.indexThreshold.filterQuery) {
          try {
            JSON.parse(typeSpecificFields.indexThreshold.filterQuery);
          } catch (e) {
            newErrors.filterQuery = "Filtre JSON invalide";
          }
        }
      } else if (ruleType === 'logs.alert.document.count') {
        if (!typeSpecificFields.logsThreshold.count?.value) newErrors.count = { value: "Nombre requis" };
        if (!typeSpecificFields.logsThreshold.count?.comparator) newErrors.count = { ...newErrors.count, comparator: "Condition requise" };
        if (!typeSpecificFields.logsThreshold.timeSize) newErrors.timeSize = "Durée requise";
        if (!typeSpecificFields.logsThreshold.timeUnit) newErrors.timeUnit = "Unité requise";
      }
    } else if (activeStep === 2) {
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newErrors.email = "Email invalide";
      }
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setSnackbar({ open: true, message: 'Corrigez les erreurs avant de continuer.', severity: 'error' });
    }
    return Object.keys(newErrors).length === 0;
  };

  // --------- RESUME ---------
  const generateSummary = () => {
    const severityMap = { low: 'Information', medium: 'Moyen', high: 'Élevé', critical: 'Critique' };
    const typeMap = {
      '.es-query': 'Recherche logs',
      '.index-threshold': 'Seuil métriques',
      'logs.alert.document.count': 'Seuil logs'
    };
    let summary = "Nom : " + commonFields.name + "\n"
      + "Description : " + commonFields.description + "\n"
      + "Type : " + typeMap[ruleType] + "\n"
      + "Importance : " + severityMap[commonFields.severity] + "\n"
      + "Score risque : " + commonFields.risk_score + "\n"
      + "Active : " + (commonFields.isActive ? "Oui" : "Non") + "\n"
      + "Notifications : " + (commonFields.notificationChannels.map(id => {
        const found = notificationOptions.find(o => o.id === id);
        return found ? found.label : id;
      }).join(', ') || "Aucune") + "\n";
    if (email) summary += "Email : " + email + "\n";
    switch (ruleType) {
      case '.es-query':
        summary += "Source : " + typeSpecificFields.esQuery.index.join(', ')
          + "\n**Requête** : " + typeSpecificFields.esQuery.esQuery.substring(0, 50) + "..."
          + "\n**Seuil** : " + typeSpecificFields.esQuery.threshold[0] + " " + typeSpecificFields.esQuery.thresholdComparator
          + "\n**Durée** : " + typeSpecificFields.esQuery.timeWindowSize + " " + typeSpecificFields.esQuery.timeWindowUnit;
        break;
      case '.index-threshold':
        summary += "Source : " + typeSpecificFields.indexThreshold.index.join(', ')
          + "\n**Calcul** : " + typeSpecificFields.indexThreshold.aggType
          + (typeSpecificFields.indexThreshold.aggField ? " sur " + typeSpecificFields.indexThreshold.aggField : "")
          + "\n**Seuil** : " + typeSpecificFields.indexThreshold.threshold[0] + " " + typeSpecificFields.indexThreshold.thresholdComparator
          + "\n**Durée** : " + typeSpecificFields.indexThreshold.timeWindowSize + " " + typeSpecificFields.indexThreshold.timeWindowUnit;
        if (typeSpecificFields.indexThreshold.groupBy === 'top') {
          summary += "\n**Regroupement** : Top " + (typeSpecificFields.indexThreshold.termSize || 5) + " par " + typeSpecificFields.indexThreshold.termField;
        }
        if (typeSpecificFields.indexThreshold.filterQuery) {
          summary += "\n**Filtre** : " + typeSpecificFields.indexThreshold.filterQuery.substring(0, 50) + "...";
        }
        break;
      case 'logs.alert.document.count':
        summary += "Événements : " + typeSpecificFields.logsThreshold.count.value + " " + typeSpecificFields.logsThreshold.count.comparator
          + "\n**Critères** : "
          + (typeSpecificFields.logsThreshold.criteria && typeSpecificFields.logsThreshold.criteria.length > 0
              ? typeSpecificFields.logsThreshold.criteria.map(function(c) {
                  return c.field + " " + c.comparator + " " + c.value;
                }).join(', ')
              : "Aucun")
          + "\n**Durée** : " + typeSpecificFields.logsThreshold.timeSize + " " + typeSpecificFields.logsThreshold.timeUnit;
        break;
    }
    return summary;
  };

  // --------- KIBANA TRANSFORM ---------
  const transformToKibanaRule = () => {
    const severityMap = { low: 'Information', medium: 'Moyen', high: 'Élevé', critical: 'Critique' };
    const generateDetailedMessage = () => {
      const baseMessage =
        "[" + new Date().toISOString() + "] Alerte " + ruleType + " - " + commonFields.name + "\n\n" +
        "Description : " + (commonFields.description || 'Aucune') + "\n" +
        "Importance : " + (severityMap[commonFields.severity] || 'Inconnue') + "\n" +
        "Score risque : " + (commonFields.risk_score || 'Aucun') + "\n" +
        "Tags : " + (commonFields.tags && commonFields.tags.length > 0 ? commonFields.tags.join(', ') : 'Aucun') + "\n";

      switch (ruleType.toLowerCase()) {
        case '.index-threshold':
          return baseMessage +
            "\n**Configuration seuil** :\n" +
            "- Calcul : " + typeSpecificFields.indexThreshold.aggType + "\n" +
            (typeSpecificFields.indexThreshold.aggField ? "- Champ calcul : " + typeSpecificFields.indexThreshold.aggField + "\n" : "") +
            "- Seuil : " + typeSpecificFields.indexThreshold.threshold + "\n" +
            "- Condition : " + typeSpecificFields.indexThreshold.thresholdComparator + "\n" +
            "- Durée : " + typeSpecificFields.indexThreshold.timeWindowSize + " " + typeSpecificFields.indexThreshold.timeWindowUnit + "\n" +
            "- Source : " + typeSpecificFields.indexThreshold.index.join(', ') + "\n" +
            "- Champ date : " + typeSpecificFields.indexThreshold.timeField + "\n" +
            (typeSpecificFields.indexThreshold.filterQuery ? "- Filtre : " + typeSpecificFields.indexThreshold.filterQuery + "\n" : "") +
            "Variables :\n" +
            "- Valeur : {{valueurRules}}\n" +
            "- Seuil : {{threshold}}\n";
        case '.es-query':
          return baseMessage +
            "\n**Configuration recherche** :\n" +
            "- Recherche : " + typeSpecificFields.esQuery.esQuery.substring(0, 200) +
            (typeSpecificFields.esQuery.esQuery.length > 200 ? "..." : "") + "\n" +
            "- Seuil : " + typeSpecificFields.esQuery.threshold + "\n" +
            "- Condition : " + typeSpecificFields.esQuery.thresholdComparator + "\n" +
            "- Durée : " + typeSpecificFields.esQuery.timeWindowSize + " " + typeSpecificFields.esQuery.timeWindowUnit + "\n" +
            "- Calcul : " + typeSpecificFields.esQuery.aggType + "\n" +
            "- Champ date : " + typeSpecificFields.esQuery.timeField + "\n" +
            "Variables :\n" +
            "- Résultats : {{value}}\n" +
            "- Seuil : {{threshold}}\n";
        case 'logs.alert.document.count':
          return baseMessage +
            "\n**Configuration logs** :\n" +
            "- Événements : " + typeSpecificFields.logsThreshold.count.value + "\n" +
            "- Condition : " + typeSpecificFields.logsThreshold.count.comparator + "\n" +
            "- Critères : " +
            (typeSpecificFields.logsThreshold.criteria && typeSpecificFields.logsThreshold.criteria.length > 0
              ? typeSpecificFields.logsThreshold.criteria.map(c => c.field + " : " + c.comparator + " : " + c.value).join(', ')
              : "Aucun") + "\n" +
            "- Durée : " + typeSpecificFields.logsThreshold.timeSize + " " + typeSpecificFields.logsThreshold.timeUnit + "\n";
        default:
          return baseMessage + "\nType non spécifié";
      }
    };

    const getActionGroup = (ruleType) => {
      switch (ruleType.toLowerCase()) {
        case '.es-query': return 'query matched';
        case '.index-threshold': return 'threshold met';
        case 'logs.alert.document.count': return 'logs.threshold.fired';
        default: return 'default';
      }
    };

    const message = generateDetailedMessage();
    const baseRule = {
      name: commonFields.name || 'Sans nom',
      description: commonFields.description || '',
      tags: commonFields.tags || [],
      risk_score: commonFields.risk_score || 21,
      severity: commonFields.severity || 'low',
      enabled: Boolean(commonFields.isActive),
      consumer: ruleType === '.es-query' ? 'stackAlerts' : 'alerts',
      schedule: { interval: '1m' },
      rule_type_id: ruleType,
      actions: commonFields.notificationChannels?.map(channel => {
        const isMonitorix = channel === '1baa873e-8e07-4495-9af0-592a8e9d6822';
        return {
          group: getActionGroup(ruleType),
          id: channel,
          params: isMonitorix
            ? {
                documents: [{
                  alertName: commonFields.name,
                  message: message,
                  timestamp: '{{context_trigger_time}}',
                  severity: commonFields.severity || 'low',
                  isRead: false,
                  readBy: null,
                  readAt: null,
                  rule: {
                    type: ruleType === '.index-threshold' ? 'threshold' : 
                      ruleType === '.es-query' ? 'query' : 'log',
                    name: commonFields.name || 'Sans nom',
                  },
                  action: { kind: 'signal' },
                }],
              }
            : {
                message: "Alerte " + commonFields.severity + ": " + commonFields.name + "\n" + message,
                subject: "Alerte " + commonFields.severity + " - " + commonFields.name,
                to: email ? [email] : ['iheb@gmail.com'],
              },
          frequency: {
            notify_when: 'onActionGroupChange',
            throttle: null,
            summary: false,
          },
        };
      }),
      alertDelay: { active: 1 },
    };

    let params = {};
    switch (ruleType.toLowerCase()) {
      case '.es-query':
        params = {
          searchType: 'esQuery',
          esQuery: JSON.parse(typeSpecificFields.esQuery?.esQuery || '{"query":{"match_all":{}}}'),
          index: typeSpecificFields.esQuery.index || [],
          timeField: typeSpecificFields.esQuery.timeField || '@timestamp',
          threshold: typeSpecificFields.esQuery.threshold || [1000],
          thresholdComparator: typeSpecificFields.esQuery.thresholdComparator || '>',
          timeWindowSize: typeSpecificFields.esQuery.timeWindowSize || 5,
          timeWindowUnit: typeSpecificFields.esQuery.timeWindowUnit || 'm',
          aggType: typeSpecificFields.esQuery.aggType || 'count',
          groupBy: typeSpecificFields.esQuery.groupBy || 'all',
          termSize: typeSpecificFields.esQuery.termSize || 5,
          excludeHitsFromPreviousRun: typeSpecificFields.esQuery.excludeHitsFromPreviousRun || false,
          sourceFields: typeSpecificFields.esQuery.sourceFields || [],
        };
        break;
      case '.index-threshold':
        params = {
          index: typeSpecificFields.indexThreshold.index || [],
          timeField: typeSpecificFields.indexThreshold.timeField || '@timestamp',
          aggType: typeSpecificFields.indexThreshold.aggType || 'count',
          threshold: typeSpecificFields.indexThreshold.threshold || [1000],
          thresholdComparator: typeSpecificFields.indexThreshold.thresholdComparator || '>',
          timeWindowSize: typeSpecificFields.indexThreshold.timeWindowSize || 5,
          timeWindowUnit: typeSpecificFields.indexThreshold.timeWindowUnit || 'm',
          groupBy: typeSpecificFields.indexThreshold.groupBy || 'all',
        };
        if (typeSpecificFields.indexThreshold.aggType !== 'count') {
          params.aggField = typeSpecificFields.indexThreshold.aggField || '';
        }
        if (typeSpecificFields.indexThreshold.groupBy === 'top') {
          params.termField = typeSpecificFields.indexThreshold.termField || '';
          params.termSize = typeSpecificFields.indexThreshold.termSize || 5;
        }
        if (typeSpecificFields.indexThreshold.filterQuery) {
          params.filterQuery = JSON.parse(typeSpecificFields.indexThreshold.filterQuery || '{}');
        }
        break;
      case 'logs.alert.document.count':
        params = {
          logView: typeSpecificFields.logsThreshold.logView || { type: 'log-view-reference', logViewId: 'default' },
          count: typeSpecificFields.logsThreshold.count || { value: 75, comparator: 'more than' },
          criteria: typeSpecificFields.logsThreshold.criteria || [],
          timeSize: typeSpecificFields.logsThreshold.timeSize || 5,
          timeUnit: typeSpecificFields.logsThreshold.timeUnit || 'm',
        };
        break;
    }
    return { ...baseRule, params };
  };

  // --------- STEP HANDLERS ---------
  const handleNext = () => {
    console.log(`handleNext called at step ${activeStep}, validating form...`);
    if (validateForm() && activeStep < steps.length - 1) {
      console.log(`Validation passed, moving from step ${activeStep} to ${activeStep + 1}`);
      setActiveStep(prev => prev + 1);
      setSnackbar({ open: true, message: 'Étape validée', severity: 'success' });
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setErrors({});
    setSnackbar({ open: true, message: 'Retour à l’étape précédente', severity: 'info' });
  };

 const handleSubmit = async () => {
  console.log('handleSubmit called from button click');
  setSubmitError(null);
  setSubmitSuccess(false);

  try {
    if (!validateForm()) return;
    const kibanaRule = transformToKibanaRule();
    await createRule(kibanaRule);
    setSubmitSuccess(true);
    setSnackbar({ open: true, message: 'Règle créée ! Redirection...', severity: 'success' });
    setTimeout(() => {
    navigate('/alert-rules', { replace: true });
    }, 1500);
  } catch (err) {
    const errorMsg = err.message || 'Erreur création règle';
    setSubmitError(errorMsg);
    setSnackbar({ open: true, message: errorMsg, severity: 'error' });
  }
};

  const handleTabChange = (event, newValue) => {
    setTutorialTab(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="600px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box m="20px">
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  // --------- UI ---------
  return (
    <Box m={3} maxWidth="lg" mx="auto">
      <Paper elevation={3} sx={{ p: { xs: 2, md: 4 }, borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', backgroundColor: colors.primary[400] }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={5} flexDirection={{ xs: 'column', md: 'row' }}>
        <Typography variant="h4" fontWeight="bold" color={colors.grey[100]} mb={{ xs: 2, md: 0 }}>
            Nouvelle alerte
        </Typography>
          <Button
            startIcon={<HelpIcon />}
            onClick={() => setTutorialOpen(true)}
            color="white"
            variant="outlined"
            sx={{ borderRadius: '10px', padding: '10px 20px', borderWidth: 2, fontWeight: 600 }}
          >
            Aide
          </Button>
        </Box>
        <Stepper activeStep={activeStep} sx={{ mb: 6 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {submitError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: '10px' }}>
            {submitError}
          </Alert>
        )}
        {submitSuccess && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: '10px' }}>
            Règle créée ! Redirection...
          </Alert>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <Fade in={true} timeout={500}>
            <Box>
              {console.log(`Rendering step ${activeStep}`)}
              {/* ----- Etape 1 ----- */}
              {activeStep === 0 && (
                <Paper sx={{ p: { xs: 2, md: 4 }, mb: 4, background: colors.primary[400], borderRadius: 3 }}>
                  <Typography variant="h6"  mb={3}>
                    Informations générales
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  {/* Utilisation de ton composant mais tu peux intégrer le Grid ici */}
                  <CommonFields
                    value={commonFields}
                    onChange={handleCommonFieldsChange}
                    ruleType={ruleType}
                    setRuleType={setRuleType}
                    errors={errors}
                  />
                </Paper>
              )}

              {/* ----- Etape 2 ----- */}
              {activeStep === 1 && ruleType === '.es-query' && (
                <Paper sx={{ p: { xs: 2, md: 4 }, mb: 4, background: colors.primary[400], borderRadius: 3 }}>
                  <Typography variant="h6" color={colors.grey[100]} mb={3}>
                      Recherche dans les logs
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <EsQueryRuleForm
                    value={typeSpecificFields.esQuery}
                    onChange={value => handleTypeSpecificChange('esQuery', value)}
                    errors={errors}
                  />
                </Paper>
              )}
              {activeStep === 1 && ruleType === '.index-threshold' && (
                <Paper sx={{ p: { xs: 2, md: 4 }, mb: 4, background: colors.primary[400], borderRadius: 3 }}>
                <Typography variant="h6" color={colors.grey[100]} mb={3}>
                    Seuil sur métriques
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <IndexThresholdRuleForm
                    value={typeSpecificFields.indexThreshold}
                    onChange={value => handleTypeSpecificChange('indexThreshold', value)}
                    errors={errors}
                  />
                </Paper>
              )}
              {activeStep === 1 && ruleType === 'logs.alert.document.count' && (
                <Paper sx={{ p: { xs: 2, md: 4 }, mb: 4, background: colors.primary[400], borderRadius: 3 }}>
                <Typography variant="h6" color={colors.grey[100]} mb={3}>
                    Seuil sur logs
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <LogsThresholdRuleForm
                    value={typeSpecificFields.logsThreshold}
                    onChange={value => handleTypeSpecificChange('logsThreshold', value)}
                    errors={errors}
                  />
                </Paper>
              )}

              {/* ----- Etape 3 ----- */}
              {activeStep === 2 && (
                <Paper sx={{ p: { xs: 2, md: 4 }, mb: 4, background: colors.primary[400], borderRadius: 3 }}>
                <Typography variant="h6" color={colors.grey[100]} mb={3}>
                    Notifications et récapitulatif
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Paper
                    elevation={1}
                    sx={{
                      p: 3,
                      mb: 4,
                      borderRadius: '10px',
                      backgroundColor: colors.primary[400],                    }}
                  >
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                      {generateSummary()}
                    </Typography>
                  </Paper>
                  <NotificationsStep
                    value={commonFields.notificationChannels}
                    onChange={handleNotificationsChange}
                    email={email}
                    setEmail={setEmail}
                  />
                </Paper>
              )}
            </Box>
          </Fade>
          <Box display="flex" justifyContent="center" mt={6} gap={3}>
            <Button
              type="button"
              disabled={activeStep === 0}
              onClick={handleBack}
              color="secondary"
              variant="outlined"
              sx={{
                borderRadius: '10px',
                padding: '12px 20px',
                borderWidth: 2,
                fontWeight: 600,
                '&:hover': {
                  borderWidth: 2,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                },
              }}
            >
              Précédent
            </Button>
            {activeStep < steps.length - 1 ? (
              <Button
                type="button"
                variant="contained"
                color="primary"
                onClick={handleNext}
                sx={{
                  borderRadius: '10px',
                  padding: '12px 20px',
                  fontWeight: 600,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.3)' },
                }}
              >
                Suivant
              </Button>
            ) : (
              <Button
                type="button"
                color="primary"
                variant="contained"
                onClick={handleSubmit}  // Ajout du onClick
                sx={{
                  borderRadius: '10px',
                  padding: '12px 20px',
                  fontWeight: 600,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.3)' },
                }}
              >
                Enregistrer
              </Button>
            )}
          </Box>
        </form>
      </Paper>

      {/* ----- Dialog Aide ----- */}
      <Dialog
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: '12px', pb: 1 }}>
          <HelpIcon color="primary" /> Guide
        </DialogTitle>
        <Box sx={{ p: 3 }}>
          <Tabs
            value={tutorialTab}
            onChange={handleTabChange}
            centered
            sx={{ mb: 2 }}
          >
            <Tab label="Types" icon={<CategoryIcon />} iconPosition="start" />
            <Tab label="Champs" icon={<EditIcon />} iconPosition="start" />
            <Tab label="Conseils" icon={<TipsAndUpdatesIcon />} iconPosition="start" />
          </Tabs>
          <Typography
            variant="body2"
            sx={{ mt: 2, lineHeight: '1.6', fontSize: '0.9rem' }}
          >
            {tutorialTab === 0 ? tutorialContent.types : tutorialTab === 1 ? tutorialContent.fields : tutorialTab === 2 ? tutorialContent.tips : ''}
          </Typography>
        </Box>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setTutorialOpen(false)}
            color="primary"
            variant="contained"
            sx={{ borderRadius: '7px', padding: '10px 20px' }}
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      {/* ----- Snackbar ----- */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity || 'error'} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AlertRuleForm;