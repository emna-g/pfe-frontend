// src/pages/auth/LoginForm.jsx
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    InputAdornment,
    IconButton,
    Stack,
    Divider,
    Checkbox,
    FormControlLabel,
    CircularProgress
  } from "@mui/material";
  import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
  import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
  import VisibilityIcon from "@mui/icons-material/Visibility";
  import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
  
  /**
   * Composant LoginForm - Formulaire de connexion
   * Gère l'affichage et l'interactivité du formulaire de connexion
   */
  export const LoginForm = ({
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    error,
    loading,
    handleSubmit,
    colors
  }) => {
    return (
      <Paper
        elevation={6}
        sx={{
          width: "100%",
          p: 4,
          borderRadius: 3,
          backgroundColor: colors.primary[400],
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* En-tête du formulaire */}
        <Box sx={{ mb: 4, textAlign: "center" }}>
          <Typography
            variant="h2"
            color={colors.grey[100]}
            fontWeight="bold"
            sx={{ mb: 1 }}
          >
            CONNEXION
          </Typography>
          <Typography variant="body1" color={colors.grey[300]}>
            Entrez vos identifiants pour accéder au tableau de bord
          </Typography>
        </Box>
  
        {/* Affichage des erreurs */}
        {error && (
          <Box 
            sx={{ 
              p: 2, 
              mb: 3, 
              backgroundColor: colors.redAccent[900], 
              borderRadius: 1,
              border: `1px solid ${colors.redAccent[400]}`
            }}
          >
            <Typography color="error.light">{error}</Typography>
          </Box>
        )}
  
        {/* Formulaire d'authentification */}
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* Champ Email */}
            <TextField
              fullWidth
              variant="filled"
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: colors.greenAccent[500] }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: colors.primary[500],
                  color: "white",
                },
                "& .MuiInputBase-input": {
                  color: "white",
                },
                "& .MuiInputLabel-root": {
                  color: "white",
                },
                "& .Mui-focused .MuiInputLabel-root": {
                  color: "white",
                },
                "& .MuiInputAdornment-root": {
                  color: "white",
                },
              }}
            />
            
            {/* Champ Mot de passe avec toggle visibilité */}
            <TextField
              fullWidth
              variant="filled"
              type={showPassword ? "text" : "password"}
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: colors.greenAccent[500] }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      disabled={loading}
                    >
                      {showPassword ? 
                        <VisibilityOffIcon sx={{ color: colors.grey[300] }} /> : 
                        <VisibilityIcon sx={{ color: colors.grey[300] }} />
                      }
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: colors.primary[500],
                  color: "white",
                },
                "& .MuiInputBase-input": {
                  color: "white",
                },
                "& .MuiInputLabel-root": {
                  color: "white",
                },
                "& .Mui-focused .MuiInputLabel-root": {
                  color: "white",
                },
                "& .MuiInputAdornment-root": {
                  color: "white",
                },
              }}
            />
  
            {/* Option "Se souvenir de moi" */}
            <FormControlLabel
              control={
                <Checkbox 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  sx={{
                    color: colors.greenAccent[500],
                    '&.Mui-checked': {
                      color: colors.greenAccent[500],
                    },
                  }}
                />
              }
              label={
                <Typography color={colors.grey[300]}>
                  Se souvenir de moi
                </Typography>
              }
            />
  
            {/* Bouton de connexion avec état de chargement */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                backgroundColor: colors.greenAccent[500],
                color: colors.primary[900],
                fontWeight: "bold",
                fontSize: "1rem",
                "&:hover": {
                  backgroundColor: colors.greenAccent[400],
                }
              }}
            >
              {loading ? (
                <CircularProgress 
                  size={24} 
                  sx={{ color: colors.primary[900] }}
                />
              ) : (
                "SE CONNECTER"
              )}
            </Button>
          </Stack>
        </form>
  
        <Divider sx={{ my: 3, borderColor: colors.grey[800] }} />
        
        {/* Lien pour contacter l'admin si pas de compte */}
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color={colors.grey[300]}>
            Vous n'avez pas de compte?{" "}
            <Typography
              component="span"
              variant="body2"
              sx={{
                color: colors.greenAccent[500],
                cursor: "pointer",
                "&:hover": {
                  textDecoration: "underline",
                }
              }}
            >
              Contactez l'administrateur
            </Typography>
          </Typography>
        </Box>
      </Paper>
    );
  };