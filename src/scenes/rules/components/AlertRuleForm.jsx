import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Alert,
  Paper,
  Grid,
  useTheme,
  FormControlLabel,
  Switch,
  CircularProgress,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Card
} from '@mui/material';
import {
  Search as SearchIcon,
  TrendingUp as TrendingUpIcon,
  ListAlt as ListAltIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Notifications as NotificationsIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { tokens } from '../../../config/theme';
import useAlertRules from '../hooks/useAlertRules';

const AlertRuleForm = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { ruleId } = useParams();
  const isEditMode = Boolean(ruleId);

  const { currentRule, loading, error, fetchRuleById, createRule, updateRule } = useAlertRules();

  // État pour le type de règle
  const [ruleType, setRuleType] = useState('.es-query');
  
  // Champs communs à toutes les règles
  const [commonFields, setCommonFields] = useState({
    name: '',
    description: '',
    tags: [],
    risk_score: 21,
    severity: 'low',
    isActive: true,
    notificationChannels: []
  });

  // Champs spécifiques par type de règle
  const [typeSpecificFields, setTypeSpecificFields] = useState({
    // ES Query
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
      sourceFields: []
    },
    // Index Threshold
    indexThreshold: {
      index: ['logs-*'],
      timeField: '@timestamp',
      aggType: 'count',
      threshold: [1000],
      thresholdComparator: '>',
      timeWindowSize: 5,
      timeWindowUnit: 'm',
      groupBy: 'all'
    },
    // Logs Threshold
    logsThreshold: {
      logView: {
        type: 'log-view-reference',
        logViewId: 'default'
      },
      count: {
        value: 75,
        comparator: 'more than'
      },
      criteria: [
        {
          field: 'log.level',
          comparator: 'equals',
          value: 'error'
        }
      ],
      timeSize: 5,
      timeUnit: 'm'
    }
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const steps = ['Type de règle', 'Configuration', 'Notifications'];

  // Chargement des données en mode édition
  useEffect(() => {
    if (isEditMode && ruleId) {
      fetchRuleById(ruleId).then(rule => {
        if (rule) {
          setRuleType(rule.rule_type_id);
          setCommonFields({
            name: rule.name,
            description: rule.description || '',
            tags: rule.tags || [],
            risk_score: rule.risk_score || 21,
            severity: rule.severity || 'low',
            isActive: rule.enabled,
            notificationChannels: rule.actions?.map(action => action.id) || []
          });
          
          // Extraction des paramètres spécifiques selon le type
          if (rule.params) {
            if (rule.rule_type_id === '.es-query') {
              setTypeSpecificFields(prev => ({
                ...prev,
                esQuery: {
                  index: rule.params.index || ['logs-*'],
                  esQuery: typeof rule.params.query === 'string' ? rule.params.query : JSON.stringify(rule.params.query || {}),
                  timeField: rule.params.timeField || '@timestamp',
                  threshold: rule.params.threshold || 1
                }
              }));
            } else if (rule.rule_type_id === '.index-threshold') {
              setTypeSpecificFields(prev => ({
                ...prev,
                indexThreshold: {
                  index: rule.params.index || ['logs-*'],
                  timeField: rule.params.timeField || '@timestamp',
                  aggType: rule.params.aggType || 'count',
                  threshold: rule.params.threshold || 1000,
                  thresholdComparator: rule.params.thresholdComparator || '>',
                  filterQuery: typeof rule.params.filterQuery === 'string' ? rule.params.filterQuery : JSON.stringify(rule.params.filterQuery || {})
                }
              }));
            } else if (rule.rule_type_id === 'logs.alert.document.count') {
              setTypeSpecificFields(prev => ({
                ...prev,
                logsThreshold: rule.params
              }));
            }
          }
        }
      }).catch(err => {
        setSubmitError(`Erreur lors du chargement de la règle: ${err.message}`);
      });
    }
  }, [isEditMode, ruleId, fetchRuleById]);

  const handleCommonFieldChange = (e) => {
    const { name, value, checked, type } = e.target;
    setCommonFields(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSpecificFieldChange = (ruleType, field, value) => {
    setTypeSpecificFields(prev => ({
      ...prev,
      [ruleType]: {
        ...prev[ruleType],
        [field]: value
      }
    }));
  };

  const handleLogsThresholdChange = (section, field, value) => {
    setTypeSpecificFields(prev => ({
      ...prev,
      logsThreshold: {
        ...prev.logsThreshold,
        [section]: {
          ...prev.logsThreshold[section],
          [field]: value
        }
      }
    }));
  };

const transformToKibanaRule = () => {
  const baseRule = {
    name: commonFields.name,
    tags: commonFields.tags,
    consumer: ruleType === '.es-query' ? 'stackAlerts' : 'alerts',
    schedule: { interval: '1m' },
    rule_type_id: ruleType,
    actions: commonFields.notificationChannels.map(channel => {
      const isMonitorix = channel === '1baa873e-8e07-4495-9af0-592a8e9d6822';
      return {
        group: getActionGroup(ruleType),
        id: channel,
        params: isMonitorix
          ? {
              documents: [
                {
                  alertName: commonFields.name,
                  message: `Alerte détectée pour la règle ${commonFields.name}`,
                  timestamp: new Date().toISOString(),
                  severity: commonFields.severity,
                  isRead: false,
                  readBy: null,
                  readAt: null,
                  rule: {
                    type: 'threshold',
                    name: commonFields.name
                  },
                  event: {
                    kind: 'signal'
                  }
                }
              ]
            }
          : {
              message: getActionMessage(ruleType, commonFields.name),
              subject: 'Alert',
              to: ['ihebroom10@gmail.com']
            },
        frequency: {
          notify_when: 'onActionGroupChange',
          throttle: null,
          summary: false
        }
      };
    }),
    alert_delay: {
      active: 1
    },
  };

  let params = {};
  switch(ruleType) {
    case '.es-query':
      params = {
        searchType: 'esQuery',
        esQuery: typeSpecificFields.esQuery.esQuery,
        index: typeSpecificFields.esQuery.index,
        timeField: typeSpecificFields.esQuery.timeField,
        threshold: typeSpecificFields.esQuery.threshold,
        thresholdComparator: typeSpecificFields.esQuery.thresholdComparator,
        timeWindowSize: typeSpecificFields.esQuery.timeWindowSize,
        timeWindowUnit: typeSpecificFields.esQuery.timeWindowUnit,
        aggType: typeSpecificFields.esQuery.aggType,
        groupBy: typeSpecificFields.esQuery.groupBy,
        termSize: typeSpecificFields.esQuery.termSize,
        excludeHitsFromPreviousRun: typeSpecificFields.esQuery.excludeHitsFromPreviousRun,
        sourceFields: typeSpecificFields.esQuery.sourceFields
      };
      break;

    case '.index-threshold':
      params = {
        index: typeSpecificFields.indexThreshold.index,
        timeField: typeSpecificFields.indexThreshold.timeField,
        aggType: typeSpecificFields.indexThreshold.aggType,
        threshold: typeSpecificFields.indexThreshold.threshold,
        thresholdComparator: typeSpecificFields.indexThreshold.thresholdComparator,
        timeWindowSize: typeSpecificFields.indexThreshold.timeWindowSize,
        timeWindowUnit: typeSpecificFields.indexThreshold.timeWindowUnit,
        groupBy: typeSpecificFields.indexThreshold.groupBy
      };
      if (typeSpecificFields.indexThreshold.aggType !== 'count') {
        params.aggField = typeSpecificFields.indexThreshold.aggField;
      }
      break;

    case 'logs.alert.document.count':
      params = {
        logView: typeSpecificFields.logsThreshold.logView,
        count: typeSpecificFields.logsThreshold.count,
        criteria: typeSpecificFields.logsThreshold.criteria,
        timeSize: typeSpecificFields.logsThreshold.timeSize,
        timeUnit: typeSpecificFields.logsThreshold.timeUnit
      };
      break;

    default:
      params = {};
  }

  return {
    ...baseRule,
    params
  };
};

  // Helpers pour les actions
  const getActionGroup = (ruleType) => {
    switch(ruleType) {
      case '.es-query': return 'query matched';
      case '.index-threshold': return 'threshold met';
      case 'logs.alert.document.count': return 'logs.threshold.fired';
      default: return 'default';
    }
  };

  const getActionMessage = (ruleType, ruleName) => {
    switch(ruleType) {
      case '.es-query':
        return `Elasticsearch query rule ${ruleName} is active:\n\n- Value: {{context.value}}\n- Conditions Met: {{context.conditions}} over {{rule.params.timeWindowSize}}{{rule.params.timeWindowUnit}}\n- Timestamp: {{context.date}}\n- Link: {{context.link}}`;
      case '.index-threshold':
        return `Rule ${ruleName} is active for group {{context.group}}:\n\n- Value: {{context.value}}\n- Conditions Met: {{context.conditions}} over {{rule.params.timeWindowSize}}{{rule.params.timeWindowUnit}}\n- Timestamp: {{context.date}}`;
      case 'logs.alert.document.count':
        return `{{context.reason}}\n\n${ruleName} is active.\n\n{{^context.isRatio}}{{#context.group}}{{context.group}} - {{/context.group}}{{context.matchingDocuments}} log entries have matched the following conditions: {{context.conditions}}{{/context.isRatio}}\n{{#context.isRatio}}{{#context.group}}{{context.group}} - {{/context.group}} Ratio of the count of log entries matching {{context.numeratorConditions}} to the count of log entries matching {{context.denominatorConditions}} was {{context.ratio}}{{/context.isRatio}}\n\n[View alert details]({{context.alertDetailsUrl}})`;
      default:
        return `Alert ${ruleName} triggered`;
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!commonFields.name.trim()) newErrors.name = "Nom requis";
    if (!commonFields.description.trim()) newErrors.description = "Description requise";
    
    try {
      switch(ruleType) {
       /* case '.es-query':
          if (!typeSpecificFields.esQuery.index.length) newErrors.esIndex = "Index requis";
          if (isNaN(typeSpecificFields.esQuery.threshold)) newErrors.threshold = "Threshold requis";
          JSON.parse(typeSpecificFields.esQuery.query);
          break;*/
        
        case '.index-threshold':
          if (!typeSpecificFields.indexThreshold.index.length) newErrors.indexThresholdIndex = "Index requis";
          if (isNaN(typeSpecificFields.indexThreshold.threshold)) newErrors.indexThreshold = "Threshold requis";
          JSON.parse(typeSpecificFields.indexThreshold.filterQuery);
          break;
        
        case 'logs.alert.document.count':
          if (isNaN(typeSpecificFields.logsThreshold.count.value)) {
            newErrors.logsCount = "Valeur numérique requise";
          }
          break;
      }
    } catch (err) {
      if (ruleType === '.es-query') {
        newErrors.query = "JSON invalide";
      } else if (ruleType === '.index-threshold') {
        newErrors.filterQuery = "JSON invalide";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep = () => {
    if (activeStep === 0) return true;
    if (activeStep === 1) return validateForm();
    if (activeStep === 2) return true;
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setSubmitError(null);
      setActiveStep((prev) => prev + 1);
    } else {
      setSubmitError("Veuillez corriger les erreurs avant de continuer.");
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);
    
    if (!validateForm()) return;

    try {
      const kibanaRule = transformToKibanaRule();
      
      if (isEditMode) {
        await updateRule(ruleId, kibanaRule);
      } else {
        await createRule(kibanaRule);
      }
      
      setSubmitSuccess(true);
      setTimeout(() => navigate('/alert-rules'), 1500);
    } catch (err) {
      setSubmitError(err.message || "Erreur lors de la sauvegarde");
    }
  };

  const handleCancel = () => {
    navigate('/alert-rules');
  };

  const getRuleTypeIcon = (type) => {
    switch(type) {
      case '.es-query':
        return <SearchIcon />;
      case '.index-threshold':
        return <TrendingUpIcon />;
      case 'logs.alert.document.count':
        return <ListAltIcon />;
      default:
        return null;
    }
  };

  if (loading && isEditMode) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="70vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error && isEditMode) {
    return (
      <Box m="20px">
        <Alert severity="error">
          Erreur lors du chargement: {error}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={handleCancel}
          sx={{ mt: 2 }}
        >
          Retour
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Paper elevation={3} sx={{ p: 4, backgroundColor: colors.primary[400] }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">
              {isEditMode ? 'MODIFIER UNE RÈGLE' : 'CRÉER UNE RÈGLE'}
            </Typography>
            {isEditMode && (
              <Chip 
                label={ruleType}
                icon={getRuleTypeIcon(ruleType)}
                variant="outlined"
                sx={{ ml: 2 }}
              />
            )}
          </Box>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleCancel}
          >
            Retour
          </Button>
        </Box>

        {submitError && <Alert severity="error" sx={{ mb: 3 }}>{submitError}</Alert>}
        {submitSuccess && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Règle {isEditMode ? 'mise à jour' : 'créée'} avec succès!
          </Alert>
        )}

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit}>
          {activeStep === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!errors.ruleType}>
                  <InputLabel>Type de règle</InputLabel>
                  <Select
                    value={ruleType}
                    onChange={(e) => setRuleType(e.target.value)}
                    label="Type de règle"
                    disabled={isEditMode}
                  >
                    <MenuItem value=".es-query">
                      <Box display="flex" alignItems="center" gap={1}>
                        <SearchIcon /> Elasticsearch Query
                      </Box>
                    </MenuItem>
                    <MenuItem value=".index-threshold">
                      <Box display="flex" alignItems="center" gap={1}>
                        <TrendingUpIcon /> Index Threshold
                      </Box>
                    </MenuItem>
                    <MenuItem value="logs.alert.document.count">
                      <Box display="flex" alignItems="center" gap={1}>
                        <ListAltIcon /> Logs Threshold
                      </Box>
                    </MenuItem>
                  </Select>
                  {errors.ruleType && <FormHelperText>{errors.ruleType}</FormHelperText>}
                </FormControl>
              </Grid>
            </Grid>
          )}

          {activeStep === 1 && (
            <Grid container spacing={3}>
              {/* Champs communs */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  variant="filled"
                  label="Nom de la règle"
                  name="name"
                  value={commonFields.name}
                  onChange={handleCommonFieldChange}
                  error={!!errors.name}
                  helperText={errors.name || "Nom descriptif de votre règle"}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  variant="filled"
                  label="Description"
                  name="description"
                  value={commonFields.description}
                  onChange={handleCommonFieldChange}
                  error={!!errors.description}
                  helperText={errors.description || "Description de votre règle"}
                  multiline
                  rows={2}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth variant="filled" error={!!errors.severity}>
                  <InputLabel>Sévérité *</InputLabel>
                  <Select
                    name="severity"
                    value={commonFields.severity}
                    onChange={handleCommonFieldChange}
                    required
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="critical">Critical</MenuItem>
                  </Select>
                  {errors.severity && <FormHelperText>{errors.severity}</FormHelperText>}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  variant="filled"
                  label="Risk Score"
                  name="risk_score"
                  type="number"
                  value={commonFields.risk_score}
                  onChange={handleCommonFieldChange}
                  error={!!errors.risk_score}
                  helperText={errors.risk_score || "Score de risque (1-100)"}
                  inputProps={{ min: 1, max: 100 }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={commonFields.isActive}
                      onChange={handleCommonFieldChange}
                      name="isActive"
                      color="secondary"
                    />
                  }
                  label="Règle active"
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              {/* ES Query Rule */}
              {ruleType === '.es-query' && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Index Pattern"
                      value={typeSpecificFields.esQuery.index.join(', ')}
                      onChange={(e) => handleSpecificFieldChange('esQuery', 'index', e.target.value.split(',').map(item => item.trim()))}
                      error={!!errors.esIndex}
                      helperText={errors.esIndex || "Ex: logs-*, metrics-*"}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Elasticsearch Query (JSON)"
                      value={typeSpecificFields.esQuery.esQuery}
                      onChange={(e) => handleSpecificFieldChange('esQuery', 'esQuery', e.target.value)}
                      error={!!errors.query}
                      helperText={errors.query || "Query DSL JSON"}
                      multiline
                      rows={4}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Time Field"
                      value={typeSpecificFields.esQuery.timeField}
                      onChange={(e) => handleSpecificFieldChange('esQuery', 'timeField', e.target.value)}
                      helperText="Field containing timestamp"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Threshold"
                      type="number"
                      value={typeSpecificFields.esQuery.threshold}
                      onChange={(e) => handleSpecificFieldChange('esQuery', 'threshold', parseInt(e.target.value, 10))}
                      error={!!errors.threshold}
                      helperText={errors.threshold || "Seuil de déclenchement"}
                      required
                    />
                  </Grid>
                </>
              )}

              {/* Index Threshold Rule */}
              {ruleType === '.index-threshold' && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Index Pattern"
                      value={typeSpecificFields.indexThreshold.index.join(', ')}
                      onChange={(e) => handleSpecificFieldChange('indexThreshold', 'index', e.target.value.split(',').map(item => item.trim()))}
                      error={!!errors.indexThresholdIndex}
                      helperText={errors.indexThresholdIndex || "Ex: logs-*, metrics-*"}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Time Field"
                      value={typeSpecificFields.indexThreshold.timeField}
                      onChange={(e) => handleSpecificFieldChange('indexThreshold', 'timeField', e.target.value)}
                      helperText="Field containing timestamp"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <FormControl fullWidth variant="filled" required>
                      <InputLabel>Aggregation Type</InputLabel>
                      <Select
                        value={typeSpecificFields.indexThreshold.aggType}
                        onChange={(e) => handleSpecificFieldChange('indexThreshold', 'aggType', e.target.value)}
                      >
                        <MenuItem value="count">Count</MenuItem>
                        <MenuItem value="avg">Average</MenuItem>
                        <MenuItem value="sum">Sum</MenuItem>
                        <MenuItem value="min">Min</MenuItem>
                        <MenuItem value="max">Max</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  {typeSpecificFields.indexThreshold.aggType !== 'count' && (
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        variant="filled"
                        label="Aggregation Field"
                        value={typeSpecificFields.indexThreshold.aggField}
                        onChange={(e) => handleSpecificFieldChange('indexThreshold', 'aggField', e.target.value)}
                        helperText="Field to aggregate on"
                        required
                      />
                    </Grid>
                  )}
                  
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Threshold"
                      type="number"
                      value={typeSpecificFields.indexThreshold.threshold}
                      onChange={(e) => handleSpecificFieldChange('indexThreshold', 'threshold', parseFloat(e.target.value))}
                      error={!!errors.indexThreshold}
                      helperText={errors.indexThreshold || "Seuil de déclenchement"}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <FormControl fullWidth variant="filled" required>
                      <InputLabel>Comparator</InputLabel>
                      <Select
                        value={typeSpecificFields.indexThreshold.thresholdComparator}
                        onChange={(e) => handleSpecificFieldChange('indexThreshold', 'thresholdComparator', e.target.value)}
                      >
                        <MenuItem value=">">Greater than</MenuItem>
                        <MenuItem value=">=">Greater than or equal</MenuItem>
                        <MenuItem value="<">Less than</MenuItem>
                        <MenuItem value="<=">Less than or equal</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Filter Query (JSON)"
                      value={typeSpecificFields.indexThreshold.filterQuery}
                      onChange={(e) => handleSpecificFieldChange('indexThreshold', 'filterQuery', e.target.value)}
                      error={!!errors.filterQuery}
                      helperText={errors.filterQuery || "Query DSL JSON filter"}
                      multiline
                      rows={3}
                      required
                    />
                  </Grid>
                </>
              )}

              {/* Logs Threshold Rule */}
              {ruleType === 'logs.alert.document.count' && (
                <>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Document Count"
                      type="number"
                      value={typeSpecificFields.logsThreshold.count.value}
                      onChange={(e) => handleLogsThresholdChange('count', 'value', parseInt(e.target.value, 10))}
                      error={!!errors.logsCount}
                      helperText={errors.logsCount || "Nombre de documents requis"}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <FormControl fullWidth variant="filled" required>
                      <InputLabel>Comparator</InputLabel>
                      <Select
                        value={typeSpecificFields.logsThreshold.count.comparator}
                        onChange={(e) => handleLogsThresholdChange('count', 'comparator', e.target.value)}
                      >
                        <MenuItem value="more than">More than</MenuItem>
    <MenuItem value="more than or equals">More than or equals</MenuItem>
    <MenuItem value="less than">Less than</MenuItem>
    <MenuItem value="less than or equals">Less than or equals</MenuItem>
    <MenuItem value="equals">Equals</MenuItem>
    <MenuItem value="does not equal">Does not equal</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      variant="filled"
                      label="Time Window Size"
                      type="number"
                      value={typeSpecificFields.logsThreshold.timeSize}
                      onChange={(e) => setTypeSpecificFields(prev => ({
                        ...prev,
                        logsThreshold: { ...prev.logsThreshold, timeSize: parseInt(e.target.value, 10) }
                      }))}
                      helperText="Taille de la fenêtre temporelle"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={6}>
                    <FormControl fullWidth variant="filled" required>
                      <InputLabel>Time Unit</InputLabel>
                      <Select
                        value={typeSpecificFields.logsThreshold.timeUnit}
                        onChange={(e) => setTypeSpecificFields(prev => ({
                          ...prev,
                          logsThreshold: { ...prev.logsThreshold, timeUnit: e.target.value }
                        }))}
                      >
                        <MenuItem value="s">Seconds</MenuItem>
                        <MenuItem value="m">Minutes</MenuItem>
                        <MenuItem value="h">Hours</MenuItem>
                        <MenuItem value="d">Days</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </>
              )}
            </Grid>
          )}

          {activeStep === 2 && (
            <Box>
              <Typography variant="h5" sx={{ mb: 2 }}>
                <Box display="flex" alignItems="center" gap={1}>
                  <NotificationsIcon />
                  Configuration des notifications
                </Box>
              </Typography>
              <Card sx={{ p: 2, backgroundColor: colors.primary[500] }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <InfoIcon fontSize="small" color="info" sx={{ mr: 1 }} />
                      <Typography variant="body2">
                        Sélectionnez les canaux de notification pour cette règle d'alerte
                      </Typography>
                    </Box>
                    <FormControl fullWidth variant="filled">
                      <InputLabel>Méthodes d'alerte</InputLabel>
                      <Select
                        multiple
                        name="notificationChannels"
                        value={commonFields.notificationChannels}
                        onChange={(e) => handleCommonFieldChange({
                          target: {
                            name: 'notificationChannels',
                            value: e.target.value
                          }
                        })}
                        renderValue={(selected) => (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {selected.map((value) => (
                              <Chip 
                                key={value} 
                                label={value.replace('-connector', '')} 
                                size="small"
                                color="secondary"
                              />
                            ))}
                          </Box>
                        )}
                      >
                        <MenuItem value="680c9d91-fd7b-40b0-92c8-69743163ca91">Email</MenuItem>
                        <MenuItem value="1baa873e-8e07-4495-9af0-592a8e9d6822">monitorix</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Card>
            </Box>
          )}

          {/* Boutons de navigation */}
          <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
            {activeStep > 0 && (
              <Button variant="outlined" onClick={handleBack}>
                Précédent
              </Button>
            )}
            {activeStep < steps.length - 1 && (
              <Button variant="contained" color="secondary" onClick={handleNext}>
                Suivant
              </Button>
            )}
            {activeStep === steps.length - 1 && (
              <Button
                type="submit"
                variant="contained"
                color="secondary"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Enregistrer'}
              </Button>
            )}
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default AlertRuleForm;