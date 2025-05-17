// src/pages/auth/Login.jsx
import { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  CssBaseline,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { ColorModeContext, tokens } from "../../config/theme";
import AuthService from "../../services/authService";
import { LoginForm } from "./LoginForm";
import Topbar from "../../components/layout/Topbar";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const isNonMobile = useMediaQuery("(min-width:1000px)");
  
  // États du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  /**
   * Fonction de soumission du formulaire
   * Gère l'authentification et la redirection après connexion
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Réinitialiser l'erreur
    setError("");
    
    // Validation basique des champs
    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }
    
    try {
      setLoading(true);
      
      // Appel au service d'authentification
      const response = await AuthService.login(email, password);
      
      // Définir l'état d'authentification pour les routes protégées
      localStorage.setItem("isAuthenticated", "true");
      
      // Redirection vers la page d'origine ou le dashboard
      const origin = location.state?.from?.pathname || "/dashboard";
      navigate(origin);
      
    } catch (err) {
      // Gestion des différentes erreurs d'authentification
      if (err.response) {
        // Erreurs avec réponse du serveur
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
        // Erreur sans réponse du serveur (problème réseau)
        setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } else {
        // Autres types d'erreurs
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
      console.error("Erreur de connexion:", err);
    } finally {
      setLoading(false);
    }
  };

  // Props à passer au composant de formulaire
  const formProps = {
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
  };

  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          width: "100%",
          minHeight: "100vh",
          backgroundColor: theme.palette.mode === "light" 
            ? "#f8f9fc" 
            : colors.primary[500],
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* Topbar améliorée */}
        <Topbar />
        
        {/* Contenu principal avec design responsive */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 2,
            background: isNonMobile ? 
              `linear-gradient(135deg, ${theme.palette.background.default} 60%, ${theme.palette.mode === "light" ? "#e3e8f8" : colors.primary[400]} 60%)` : 
              theme.palette.background.default
          }}
        >
          {isNonMobile && (
            <Box
              sx={{
                position: "absolute",
                bottom: 40,
                left: 40,
                zIndex: 0,
                opacity: 0.025,
                width: "400px",
                height: "400px",
                borderRadius: "50%",
                background: colors.primary[400]
              }}
            />
          )}
          <LoginForm {...formProps} />
        </Box>
      </Box>
    </>
  );
};

export default Login;