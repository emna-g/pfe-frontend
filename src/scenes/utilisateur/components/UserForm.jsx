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
  Divider
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  PersonAdd as PersonAddIcon,
  Lock as LockIcon,
  AdminPanelSettings as AdminIcon,
  Engineering as ModeratorIcon
} from '@mui/icons-material';
import { Formik } from 'formik';
import * as yup from 'yup';
import { tokens } from "../../../config/theme";
import useUsers from "../hooks/useUsers";

const UserForm = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  
  const { createUser, loading, error } = useUsers();

  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const initialValues = {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  };

  const userSchema = yup.object().shape({
    username: yup.string()
      .required("Le nom d'utilisateur est requis")
      .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
    email: yup.string()
      .email("Format d'email invalide")
      .required("L'email est requis"),
    password: yup.string()
      .required("Le mot de passe est requis")
      .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
    confirmPassword: yup.string()
      .oneOf([yup.ref('password')], "Les mots de passe doivent correspondre")
      .required("Veuillez confirmer le mot de passe"),
    role: yup.string()
      .oneOf(["user", "admin", "moderator"], "Rôle invalide")
      .required("Le rôle est requis"),
  });

  const handleFormSubmit = async (values, { resetForm }) => {
    try {
      setSubmitError(null);
      setSubmitSuccess(false);
      
      // Supprimer le champ confirmPassword avant l'envoi
      const userData = { ...values };
      delete userData.confirmPassword;
      
      await createUser(userData);
      resetForm();
      setSubmitSuccess(true);
      setTimeout(() => navigate('/users'), 1500);
    } catch (err) {
      setSubmitError(err.message || "Erreur lors de la création de l'utilisateur");
    }
  };

  const handleCancel = () => {
    navigate('/users');
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'admin': return <AdminIcon />;
      case 'moderator': return <ModeratorIcon />;
      default: return <LockIcon />;
    }
  };

  return (
    <Box m="20px">
      <Paper elevation={3} sx={{ p: 4, backgroundColor: colors.primary[400] }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">
              CRÉER UN UTILISATEUR
            </Typography>
            <Chip 
              icon={<PersonAddIcon />}
              label="Nouvel utilisateur"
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
            Utilisateur créé avec succès!
          </Alert>
        )}

        <Formik
          onSubmit={handleFormSubmit}
          initialValues={initialValues}
          validationSchema={userSchema}
        >
          {({
            values,
            errors,
            touched,
            handleBlur,
            handleChange,
            handleSubmit,
          }) => (
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="text"
                    label="Nom d'utilisateur"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.username}
                    name="username"
                    error={!!touched.username && !!errors.username}
                    helperText={touched.username && errors.username}
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="text"
                    label="Email"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.email}
                    name="email"
                    error={!!touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="password"
                    label="Mot de passe"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.password}
                    name="password"
                    error={!!touched.password && !!errors.password}
                    helperText={touched.password && errors.password}
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    variant="filled"
                    type="password"
                    label="Confirmer le mot de passe"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.confirmPassword}
                    name="confirmPassword"
                    error={!!touched.confirmPassword && !!errors.confirmPassword}
                    helperText={touched.confirmPassword && errors.confirmPassword}
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                </Grid>

                <Grid item xs={12}>
                  <Card sx={{ p: 2, backgroundColor: colors.primary[500] }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Rôle de l'utilisateur
                    </Typography>
                    <FormControl fullWidth variant="filled">
                      <InputLabel>Rôle *</InputLabel>
                      <Select
                        name="role"
                        value={values.role}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!touched.role && !!errors.role}
                        disabled={loading}
                      >
                        <MenuItem value="user">
                          <Box display="flex" alignItems="center" gap={1}>
                            <LockIcon /> Utilisateur standard
                          </Box>
                        </MenuItem>
                        <MenuItem value="moderator">
                          <Box display="flex" alignItems="center" gap={1}>
                            <ModeratorIcon /> Modérateur
                          </Box>
                        </MenuItem>
                        <MenuItem value="admin">
                          <Box display="flex" alignItems="center" gap={1}>
                            <AdminIcon /> Administrateur
                          </Box>
                        </MenuItem>
                      </Select>
                      {touched.role && errors.role && (
                        <FormHelperText error>{errors.role}</FormHelperText>
                      )}
                    </FormControl>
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

export default UserForm;