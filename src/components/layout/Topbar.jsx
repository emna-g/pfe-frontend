import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { useContext } from "react";
import { ColorModeContext, tokens } from "../../config/theme";
import { useLocation } from "react-router-dom";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const location = useLocation();
  const pageTitles = {
    "/dashboard": "Tableau de bord",
    "/logs": "Tableau des événements",
    "/invoices": "Alertes",
    "/Utilisateur": "Liste des comptes",
    "/userform": "Gérer compte",
    "/listlog": "Liste des logs",
    "/siteform": "Gérer log",
  };
  
  const currentTitle = pageTitles[location.pathname] || "Accueil";
  

  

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


      {/* ICONS */}
      <Box display="flex">
        <IconButton onClick={colorMode.toggleColorMode}>
          {theme.palette.mode === "dark" ? (
            <DarkModeOutlinedIcon />
          ) : (
            <LightModeOutlinedIcon />
          )}
        </IconButton>
        <IconButton>
          <NotificationsOutlinedIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Topbar;
