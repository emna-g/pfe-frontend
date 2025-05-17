// src/pages/auth/LoginForm.jsx
import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  CircularProgress,
  Card,
  useTheme,
  alpha,
  
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AlertIcon from "@mui/icons-material/ErrorOutlineOutlined";
import LockIcon from "@mui/icons-material/Lock";

/**
 * Composant LoginForm - Formulaire de connexion
 * Interface d'entrée pour le système de monitoring
 */
export const LoginForm = ({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  error,
  loading,
  handleSubmit,
  colors
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Card
      elevation={isDark ? 3 : 1}
      sx={{
        width: "100%",
        maxWidth: "460px",
        position: "relative",
        borderRadius: 2.5,
        overflow: "visible",
        backgroundColor: colors.primary[400],
        boxShadow: isDark 
          ? `0 10px 30px ${alpha(colors.primary[900], 0.3)}` 
          : "0 10px 30px rgba(0,0,0,0.04)",
        border: isDark 
          ? `1px solid ${alpha(colors.grey[800], 0.6)}` 
          : "1px solid rgba(230,230,230,0.5)",
        backdropFilter: "blur(8px)",
        zIndex: 10
      }}
    >
      {/* Icône flottante ronde au-dessus du formulaire */}
      <Box
        sx={{
          position: "absolute",
          top: -28,
          left: "50%",
          transform: "translateX(-50%)",
          width: 56,
          height: 56,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? colors.blueAccent[500] : "#6371e0",
          boxShadow: `0 8px 16px ${alpha(isDark ? colors.blueAccent[700] : "#4a5ad8", 0.3)}`,
          border: `3px solid ${theme.palette.background.paper}`,
          color: "white",
        }}
      >
        <LockIcon fontSize="medium" />
      </Box>

      <Box sx={{ p: { xs: 3, sm: 4 }, pt: { xs: 5, sm: 6 } }}>
        {/* En-tête du formulaire */}
        <Box sx={{ mb: 4, textAlign: "center" }}>
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ mb: 1 }}
          >
            MONITORING SYSTEM
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ maxWidth: "300px", mx: "auto" }}
          >
            Connectez-vous pour accéder au tableau de bord
          </Typography>
        </Box>

        {/* Affichage des erreurs */}
        {error && (
          <Box 
            sx={{ 
              p: 2, 
              mb: 3, 
              backgroundColor: alpha(isDark ? colors.redAccent[900] : "#ffeef1", 0.6), 
              borderRadius: 1.5,
              border: `1px solid ${isDark ? colors.redAccent[400] : "#ffcdd2"}`,
              display: "flex",
              alignItems: "center",
              gap: 1
            }}
          >
            <AlertIcon color="error" sx={{ fontSize: 20 }} />
            <Typography color="error" variant="body2" sx={{ fontWeight: 500 }}>{error}</Typography>
          </Box>
        )}

        {/* Formulaire d'authentification */}
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* Champ Email */}
            <TextField
              fullWidth
              variant="outlined"
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              placeholder="nom@entreprise.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: isDark ? colors.blueAccent[400] : "#6371e0" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                  backgroundColor: isDark 
                    ? alpha(colors.primary[500], 0.6) 
                    : alpha("#f7f9fc", 0.8),
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: isDark ? colors.blueAccent[400] : "#6371e0",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: isDark ? colors.blueAccent[400] : "#6371e0",
                  }
                }
              }}
            />
            
            {/* Champ Mot de passe avec toggle visibilité */}
            <TextField
              fullWidth
              variant="outlined"
              type={showPassword ? "text" : "password"}
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: isDark ? colors.blueAccent[400] : "#6371e0" }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      disabled={loading}
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                  backgroundColor: isDark 
                    ? alpha(colors.primary[500], 0.6) 
                    : alpha("#f7f9fc", 0.8),
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: isDark ? colors.blueAccent[400] : "#6371e0",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: isDark ? colors.blueAccent[400] : "#6371e0", 
                  }
                }
              }}
            />

          

            {/* Bouton de connexion avec état de chargement */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                mt: 1,
                py: 1.5,
                backgroundColor: isDark ? colors.blueAccent[500] : "#6371e0",
                color: "#fff",
                fontWeight: "bold",
                fontSize: "0.9rem",
                borderRadius: 1.5,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                boxShadow: `0 4px 12px ${alpha(isDark ? colors.blueAccent[700] : "#4a5ad8", 0.3)}`,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: isDark ? colors.blueAccent[400] : "#5461d6",
                  transform: "translateY(-2px)",
                  boxShadow: `0 6px 16px ${alpha(isDark ? colors.blueAccent[700] : "#4a5ad8", 0.4)}`,
                },
                "&:active": {
                  transform: "translateY(0)",
                }
              }}
            >
              {loading ? (
                <CircularProgress 
                  size={24} 
                  sx={{ color: "#fff" }}
                />
              ) : (
                "Se connecter"
              )}
            </Button>
          </Box>
        </form>
      </Box>
    </Card>
  );
};