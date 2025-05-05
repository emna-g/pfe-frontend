// src/pages/auth/Login.jsx
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  useTheme,
  Container,
} from "@mui/material";
import { tokens } from "../../config/theme";
import AuthService from "../../services/authService";
import { LoginForm } from "./LoginForm";

/**
 * Composant Login - Page d'authentification
 * Affiche le formulaire de connexion et gère la logique d'authentification
 */
const Login = () => {
  const theme = useTheme();
  // Force dark mode colors pour la page de connexion
  const colors = tokens("dark");
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Récupérer l'email enregistré au chargement si "Se souvenir de moi" était activé
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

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
      
      // Gérer "Se souvenir de moi"
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      
      // Redirection vers la page d'origine ou le dashboard
      const origin = location.state?.from?.pathname || "/dashboard";
      navigate(origin);
      localStorage.setItem("isAuthenticated", "true");
      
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
      {/* Header avec logo */}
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
        <LoginForm {...formProps} />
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