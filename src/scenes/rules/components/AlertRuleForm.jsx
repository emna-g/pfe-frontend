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
  CircularProgress
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { tokens } from '../../../config/theme';
import useAlertRules from '../hooks/useAlertRules';

const AlertRuleForm = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { ruleId } = useParams();
  const isEditMode = Boolean(ruleId);

  // Custom hook pour gérer les règles d'alerte
  const {
    currentRule,
    loading,
    error,
    fetchRuleById,
    createRule,
    updateRule
  } = useAlertRules();

  // État local du formulaire
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    conditions: '',
    severity: 'info',
    isActive: true,
    alertMessage: '',
    notificationChannels: []
  });

  // État des erreurs de validation
  const [validationErrors, setValidationErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Charger les données si on est en mode édition
  useEffect(() => {
    if (isEditMode && ruleId) {
      fetchRuleById(ruleId);
    }
  }, [isEditMode, ruleId, fetchRuleById]);

  // Mettre à jour le formulaire quand les données de règle sont chargées
  useEffect(() => {
    if (currentRule && isEditMode) {
      setFormData({
        name: currentRule.name || '',
        description: currentRule.description || '',
        conditions: currentRule.conditions || '',
        severity: currentRule.severity || 'info',
        isActive: currentRule.isActive !== undefined ? currentRule.isActive : true,
        alertMessage: currentRule.alertMessage || '',
        notificationChannels: currentRule.notificationChannels || []
      });
    }
  }, [currentRule, isEditMode]);

  // Options pour le champ de sévérité
  const severityOptions = [
    { value: 'info', label: 'Information' },
    { value: 'warning', label: 'Avertissement' },
    { value: 'critical', label: 'Critique' }
  ];

  // Options pour les canaux de notification
  const notificationChannelOptions = [
    { value: 'email', label: 'Email' },
    { value: 'sms', label: 'SMS' },
    { value: 'webhook', label: 'Webhook' },
    { value: 'dashboard', label: 'Dashboard' }
  ];

  // Gestionnaire pour les changements de champs
  const handleChange = (event) => {
    const { name, value, checked } = event.target;
    
    // Utiliser la valeur checked pour les switches
    const newValue = event.target.type === 'checkbox' ? checked : value;
    
    setFormData(prevData => ({
      ...prevData,
      [name]: newValue
    }));

    // Nettoyer l'erreur de validation quand le champ est modifié
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  // Gestionnaire pour les changements dans les canaux de notification (select multiple)
  const handleNotificationChannelsChange = (event) => {
    const { value } = event.target;
    setFormData(prevData => ({
      ...prevData,
      notificationChannels: typeof value === 'string' ? value.split(',') : value
    }));
  };

  // Fonction de validation
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Le nom de la règle est requis';
    } else if (formData.name.length > 100) {
      errors.name = 'Le nom doit faire moins de 100 caractères';
    }

    if (!formData.description.trim()) {
      errors.description = 'La description est requise';
    }

    if (!formData.conditions.trim()) {
      errors.conditions = 'Les conditions sont requises';
    }

    if (!formData.alertMessage.trim()) {
      errors.alertMessage = 'Le message d\'alerte est requis';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Soumission du formulaire
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditMode) {
        await updateRule(ruleId, formData);
        setSubmitSuccess(true);
        // Attendre un peu avant de rediriger pour que l'utilisateur voie le message de succès
        setTimeout(() => navigate('/alert-rules'), 1500);
      } else {
        await createRule(formData);
        setSubmitSuccess(true);
        setTimeout(() => navigate('/alert-rules'), 1500);
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Une erreur s\'est produite lors de la sauvegarde');
    }
  };

  // Annulation et retour à la liste
  const handleCancel = () => {
    navigate('/alert-rules');
  };

  // États de chargement et d'erreur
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
          Erreur lors du chargement de la règle: {error}
        </Alert>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ArrowBackIcon />}
          onClick={handleCancel}
          sx={{ mt: 2 }}
        >
          Retour à la liste
        </Button>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Paper elevation={3} sx={{ p: 4, backgroundColor: colors.primary[400] }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">
            {isEditMode ? 'MODIFIER UNE RÈGLE D\'ALERTE' : 'CRÉER UNE RÈGLE D\'ALERTE'}
          </Typography>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ArrowBackIcon />}
            onClick={handleCancel}
          >
            Retour
          </Button>
        </Box>

        {submitSuccess && (
          <Alert severity="success" sx={{ mb: 3 }}>
            La règle d'alerte a été {isEditMode ? 'mise à jour' : 'créée'} avec succès!
          </Alert>
        )}

        {submitError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                variant="filled"
                label="Nom de la règle"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={Boolean(validationErrors.name)}
                helperText={validationErrors.name}
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControl fullWidth variant="filled" sx={{ mb: 2 }}>
                <InputLabel id="severity-label">Sévérité</InputLabel>
                <Select
                  labelId="severity-label"
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                >
                  {severityOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                variant="filled"
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                error={Boolean(validationErrors.description)}
                helperText={validationErrors.description}
                multiline
                rows={2}
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                variant="filled"
                label="Conditions"
                name="conditions"
                value={formData.conditions}
                onChange={handleChange}
                error={Boolean(validationErrors.conditions)}
                helperText={validationErrors.conditions || "Exemple: CPU_USAGE > 90% || MEMORY_USAGE > 85%"}
                multiline
                rows={3}
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                variant="filled"
                label="Message d'alerte"
                name="alertMessage"
                value={formData.alertMessage}
                onChange={handleChange}
                error={Boolean(validationErrors.alertMessage)}
                helperText={validationErrors.alertMessage}
                multiline
                rows={2}
                sx={{ mb: 2 }}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth variant="filled" sx={{ mb: 2 }}>
                <InputLabel id="notification-channels-label">Canaux de notification</InputLabel>
                <Select
                  labelId="notification-channels-label"
                  name="notificationChannels"
                  multiple
                  value={formData.notificationChannels}
                  onChange={handleNotificationChannelsChange}
                  renderValue={(selected) => selected.join(', ')}
                >
                  {notificationChannelOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>Sélectionnez les canaux de notification</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={handleChange}
                    name="isActive"
                    color="primary"
                  />
                }
                label="Activer cette règle immédiatement"
              />
            </Grid>

            <Grid item xs={12} display="flex" justifyContent="flex-end" mt={2}>
              <Button
                variant="outlined"
                color="inherit"
                onClick={handleCancel}
                sx={{ mr: 2 }}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="secondary"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Enregistrer'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default AlertRuleForm;