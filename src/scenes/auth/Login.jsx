import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  useTheme,
  Paper,
  InputAdornment,
  IconButton,
  Container,
  Stack,
  Divider,
  Checkbox,
  FormControlLabel,
  CircularProgress
} from "@mui/material";
import { tokens } from "../../theme";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AuthService from "../../services/authService";

const Login = () => {
  const theme = useTheme();
  // Force dark mode colors
  const colors = tokens("dark");
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Récupérer l'email enregistré au chargement
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Réinitialiser l'erreur
    setError("");
    
    // Validation basique
    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }
    
    try {
      setLoading(true);
      
      // Appel au service d'authentification
      const response = await AuthService.login(email, password);
      
      // Gérer "Se souvenir de moi"
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      
      // Redirection
      const origin = location.state?.from?.pathname || "/dashboard";
      navigate(origin);
      
    } catch (err) {
      // Gérer les différentes erreurs
      if (err.response) {
        // Erreur de réponse serveur
        switch (err.response.status) {
          case 401:
            setError("Email ou mot de passe incorrect");
            break;
          case 403:
            setError("Compte non autorisé");
            break;
          default:
            setError(`Erreur de connexion: ${err.response.data.message || "Veuillez réessayer"}`);
        }
      } else if (err.request) {
        // Pas de réponse du serveur
        setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } else {
        // Autres erreurs
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
      console.error("Erreur de connexion:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(135deg, ${colors.primary[600]} 0%, ${colors.primary[900]} 100%)`,
        position: "relative",
      }}
    >
      {/* Header avec logo - toggle de thème supprimé */}
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          p: 3
        }}
      >
        {/* Logo clickable pour revenir à la landing page */}
        <Box
          component="img"
          src="/api/placeholder/200/80"
          alt="Logo Application"
          sx={{
            height: 50,
            cursor: "pointer"
          }}
          onClick={() => navigate("/")}
        />
      </Box>

      {/* Contenu principal */}
      <Container 
        component="main" 
        maxWidth="sm" 
        sx={{ 
          display: "flex", 
          alignItems: "center",
          justifyContent: "center",
          flexGrow: 1,
          py: 8
        }}
      >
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

          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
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

              {/* Option Se souvenir de moi */}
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
      </Container>

      {/* Footer */}
      <Box
        sx={{
          width: "100%",
          p: 2,
          backgroundColor: colors.primary[600],
          textAlign: "center"
        }}
      >
        <Typography variant="body2" color={colors.grey[100]}>
          © {new Date().getFullYear()} Système de Monitoring - Tous droits réservés
        </Typography>
      </Box>
    </Box>
  );
};

export default Login;