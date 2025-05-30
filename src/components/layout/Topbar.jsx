import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { useContext } from "react";
import { ColorModeContext, tokens } from "../../config/theme";
import { useNavigate, useLocation } from "react-router-dom";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token"); // ✅ récupère le token

  const pageTitles = {
    "/dashboard": "Tableau de bord",
    "/logs": "Tableau des événements",
    "/alerts": "Alertes",
    "/Utilisateur": "Gérer compte",
    "/listlog": "Liste des logs",
    "/SiteForm": "Ajouter configuration",
    "/utilisateur": "Gérer utilisateur",
    "/listindexes": "Liste des configurations",
    "/userform": "Créer un utilisateur",
    "/alert-rules": "Règles d'alerte",
    "/alert-rules/add": "Ajouter une règle d'alerte",

  };

  const currentTitle = pageTitles[location.pathname] || "Accueil";

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <Box display="flex" justifyContent="space-between" p={2}>
      <Typography
        variant="h4"
        fontWeight="bold"
        color={colors.grey[100]}
        sx={{ textTransform: "capitalize", fontSize: "1.5rem" }}
      >
        {currentTitle}
      </Typography>

      <Box display="flex">
        <IconButton onClick={colorMode.toggleColorMode}>
          {theme.palette.mode === "dark" ? (
            <DarkModeOutlinedIcon />
          ) : (
            <LightModeOutlinedIcon />
          )}
        </IconButton>
        <IconButton>
        </IconButton>

        {/* ✅ Affiche seulement si connecté */}
        {token && (
          <IconButton onClick={handleLogout} title="Se déconnecter">
            <LogoutOutlinedIcon />
          </IconButton>
        )}
      </Box>
    </Box>
  );
};

export default Topbar;
