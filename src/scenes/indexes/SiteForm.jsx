import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CircularProgress,
  Chip,
  Card,
  IconButton
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Storage as StorageIcon,
  Web as WebIcon,
  Folder as FolderIcon,
  Security as SecurityIcon,
  Error as ErrorIcon,
  Delete as DeleteIcon,
  AddCircle as AddCircleIcon
} from '@mui/icons-material';
import { Formik, FieldArray } from 'formik';
import * as yup from 'yup';
import { tokens } from '../../config/theme';
import useIndexesList from './hook/useIndexesList';

const SiteForm = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  const { createSite, loading, error } = useIndexesList();

  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const initialValues = {
    nom: "",
    type: "application",
    path: "",
    columns: ["timestamp", "message"] // Colonnes par défaut
  };

  const siteSchema = yup.object().shape({
    nom: yup.string()
      .required("Le nom est requis")
      .min(3, "Le nom doit contenir au moins 3 caractères"),
    type: yup.string()
      .required("Le type est requis"),
    path: yup.string()
      .required("Le chemin est requis")
      .min(1, "Le chemin ne peut pas être vide"),
    columns: yup.array()
      .of(yup.string().required("Le nom de colonne ne peut pas être vide"))
      .min(1, "Au moins une colonne est requise")
      .required("Les colonnes sont requises")
  });

  const handleFormSubmit = async (values, { resetForm }) => {
    try {
      setSubmitError(null);
      setSubmitSuccess(false);
      
      // Mapper les données du formulaire vers le format attendu par l'API
      const apiData = {
        site: values.nom,      // nom -> site
        type: values.type,     // type reste type
        path: values.path,     // path reste path
        columns: values.columns.filter(col => col.trim() !== '') // Filtrer les colonnes vides
      };
      
      // Debug: Afficher les données envoyées à l'API
      console.log('🔍 Données du formulaire:', values);
      console.log('📤 Données envoyées à l\'API:', apiData);
      
      await createSite(apiData);
      resetForm();
      setSubmitSuccess(true);
      setTimeout(() => navigate('/listindexes'), 1500);
    } catch (err) {
      console.error('❌ Erreur complète:', err);
      setSubmitError(err.message || "Erreur lors de la création du site");
    }
  };

  const handleCancel = () => {
    navigate('/listindexes');
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'application': return <WebIcon />;
      case 'system': return <StorageIcon />;
      case 'security': return <SecurityIcon />;
      case 'access': return <FolderIcon />;
      case 'error': return <ErrorIcon />;
      default: return <StorageIcon />;
    }
  };

  // Colonnes suggérées selon le type
  const getSuggestedColumns = (type) => {
    const suggestions = {
      application: ['timestamp', 'level', 'logger', 'message', 'thread'],
      system: ['timestamp', 'hote', 'service', 'PID', 'message'],
      security: ['timestamp', 'hote', 'program', 'PID', 'message', 'user'],
      access: ['timestamp', 'ip', 'method', 'url', 'status', 'size'],
      error: ['timestamp', 'level', 'error_code', 'message', 'stack_trace']
    };
    return suggestions[type] || ['timestamp', 'message'];
  };

  return (
    <Box m="20px">
      <Paper elevation={3} sx={{ p: 4, backgroundColor: colors.primary[400] }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">
              Ajouter un fichier log
            </Typography>
            <Chip 
              icon={<AddIcon />}
              label="Nouveau"
              variant="outlined"
              sx={{ ml: 2 }}
            />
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
            Site créé avec succès!
          </Alert>
        )}

        <Formik
          onSubmit={handleFormSubmit}
          initialValues={initialValues}
          validationSchema={siteSchema}
        >
          {({
            values,
            errors,
            touched,
            handleBlur,
            handleChange,
            handleSubmit,
            setFieldValue,
          }) => (
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {/* Nom */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="text"
                    label="Nom"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.nom}
                    name="nom"
                    error={!!touched.nom && !!errors.nom}
                    helperText={touched.nom && errors.nom}
                    disabled={loading}
                    placeholder="Entrez le nom du log"
                  />
                </Grid>

                {/* Type */}
                <Grid item xs={12}>
                  <Card sx={{ p: 2, backgroundColor: colors.primary[500] }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Type
                    </Typography>
                    <FormControl fullWidth variant="filled">
                      <InputLabel>Type *</InputLabel>
                      <Select
                        name="type"
                        value={values.type}
                        onChange={(e) => {
                          handleChange(e);
                          // Suggérer des colonnes selon le type sélectionné
                          const suggestedColumns = getSuggestedColumns(e.target.value);
                          setFieldValue('columns', suggestedColumns);
                        }}
                        onBlur={handleBlur}
                        error={!!touched.type && !!errors.type}
                        disabled={loading}
                      >
                        <MenuItem value="application">
                          <Box display="flex" alignItems="center" gap={1}>
                            <WebIcon /> Application
                          </Box>
                        </MenuItem>
                        
                        <MenuItem value="system">
                          <Box display="flex" alignItems="center" gap={1}>
                            <StorageIcon /> Système
                          </Box>
                        </MenuItem>

                        <MenuItem value="security">
                          <Box display="flex" alignItems="center" gap={1}>
                            <SecurityIcon /> Sécurité
                          </Box>
                        </MenuItem>

                        <MenuItem value="access">
                          <Box display="flex" alignItems="center" gap={1}>
                            <FolderIcon /> Accès
                          </Box>
                        </MenuItem>

                        <MenuItem value="error">
                          <Box display="flex" alignItems="center" gap={1}>
                            <ErrorIcon /> Erreur
                          </Box>
                        </MenuItem>
                      </Select>
                      {touched.type && errors.type && (
                        <FormHelperText error>{errors.type}</FormHelperText>
                      )}
                    </FormControl>
                  </Card>
                </Grid>

                {/* Path */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="text"
                    label="Path (Chemin)"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.path}
                    name="path"
                    error={!!touched.path && !!errors.path}
                    helperText={touched.path && errors.path}
                    disabled={loading}
                    placeholder="/var/log/application.log ou C:\logs\app.log"
                    multiline
                    rows={2}
                  />
                </Grid>

                {/* Colonnes */}
                <Grid item xs={12}>
                  <Card sx={{ p: 3, backgroundColor: colors.primary[500] }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Colonnes du Log
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2, color: colors.grey[300] }}>
                      Définissez les colonnes qui seront trouvées dans ce fichier log
                    </Typography>
                    
                    <FieldArray name="columns">
                      {({ push, remove }) => (
                        <Box>
                          {values.columns.map((column, index) => (
                            <Box key={index} display="flex" alignItems="center" gap={2} mb={2}>
                              <TextField
                                fullWidth
                                variant="filled"
                                label={`Colonne ${index + 1}`}
                                value={column}
                                onChange={(e) => setFieldValue(`columns.${index}`, e.target.value)}
                                error={
                                  touched.columns && 
                                  touched.columns[index] && 
                                  errors.columns && 
                                  errors.columns[index]
                                }
                                helperText={
                                  touched.columns && 
                                  touched.columns[index] && 
                                  errors.columns && 
                                  errors.columns[index]
                                }
                                placeholder="Ex: timestamp, message, level..."
                                disabled={loading}
                              />
                              <IconButton
                                color="error"
                                onClick={() => remove(index)}
                                disabled={values.columns.length <= 1 || loading}
                                sx={{ 
                                  opacity: values.columns.length <= 1 ? 0.3 : 1 
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          ))}
                          
                          <Button
                            variant="outlined"
                            startIcon={<AddCircleIcon />}
                            onClick={() => push('')}
                            disabled={loading}
                            sx={{ mt: 1 }}
                          >
                            Ajouter une colonne
                          </Button>
                          
                          {touched.columns && errors.columns && typeof errors.columns === 'string' && (
                            <FormHelperText error sx={{ mt: 1 }}>
                              {errors.columns}
                            </FormHelperText>
                          )}
                        </Box>
                      )}
                    </FieldArray>

                    {/* Suggestions rapides */}
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="body2" sx={{ mb: 1, color: colors.grey[300] }}>
                        Suggestions rapides :
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={1}>
                        {['timestamp', 'message', 'level', 'hote', 'program', 'PID', 'user', 'ip', 'method', 'url', 'status'].map((suggestion) => (
                          <Chip
                            key={suggestion}
                            label={suggestion}
                            variant="outlined"
                            size="small"
                            onClick={() => {
                              if (!values.columns.includes(suggestion)) {
                                setFieldValue('columns', [...values.columns, suggestion]);
                              }
                            }}
                            sx={{ 
                              cursor: 'pointer',
                              opacity: values.columns.includes(suggestion) ? 0.5 : 1 
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Card>
                </Grid>
              </Grid>

              <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  disabled={loading}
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
              </Box>
            </form>
          )}
        </Formik>
      </Paper>
    </Box>
  );
};

export default SiteForm;