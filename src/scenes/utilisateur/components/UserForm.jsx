import { Box, Button, TextField, MenuItem, Typography, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import { tokens } from "../../../config/theme"
import useUsers from "../../utilisateur/hooks/useUsers";

const UserForm = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Utilisation du hook personnalisé
  const { createUser, loading, error } = useUsers();

  const initialValues = {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  };

  const handleFormSubmit = async (values, { resetForm }) => {
    try {
      // Supprimer le champ confirmPassword avant l'envoi
      const userData = { ...values };
      delete userData.confirmPassword;
      
      await createUser(userData);
      resetForm();
    } catch (err) {
      console.error("Erreur lors de la création de l'utilisateur:", err);
    }
  };

  // Schéma de validation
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

  return (
    <Box m="20px">
      <Typography
        variant="h2"
        color={colors.grey[100]}
        fontWeight="bold"
        sx={{ mb: "15px" }}
      >
        CRÉER UN UTILISATEUR
      </Typography>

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
            <Box
              display="grid"
              gap="30px"
              gridTemplateColumns="repeat(4, minmax(0, 1fr))"
              sx={{
                "& > div": { gridColumn: isNonMobile ? undefined : "span 4" },
              }}
            >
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
                sx={{ gridColumn: "span 2" }}
                disabled={loading}
              />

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
                sx={{ gridColumn: "span 2" }}
                disabled={loading}
              />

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
                sx={{ gridColumn: "span 2" }}
                disabled={loading}
              />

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
                sx={{ gridColumn: "span 2" }}
                disabled={loading}
              />

              <TextField
                fullWidth
                variant="filled"
                select
                label="Rôle"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.role}
                name="role"
                error={!!touched.role && !!errors.role}
                helperText={touched.role && errors.role}
                sx={{ gridColumn: "span 4" }}
                disabled={loading}
              >
                <MenuItem value="user">Utilisateur</MenuItem>
                <MenuItem value="moderator">Modérateur</MenuItem>
                <MenuItem value="admin">Administrateur</MenuItem>
              </TextField>
            </Box>
            
            {error && (
              <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                {error}
              </Typography>
            )}
            
            <Box display="flex" justifyContent="end" mt="20px">
              <Button 
                type="submit" 
                color="secondary" 
                variant="contained"
                disabled={loading}
              >
                Créer l'utilisateur
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

export default UserForm;