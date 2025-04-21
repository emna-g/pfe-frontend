import React, { useState } from "react";
import { 
  Box, 
  Button, 
  Typography, 
  useTheme, 
  Container, 
  Grid, 
  Card, 
  CardContent, 
  IconButton, 
  AppBar, 
  Toolbar,
  Tabs,
  Tab,
  Stack,
  Divider,
  Link,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tokens } from "../../theme";

import LoginIcon from "@mui/icons-material/Login";
import SpeedIcon from "@mui/icons-material/Speed";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SettingsIcon from "@mui/icons-material/Settings";
import TimelineIcon from "@mui/icons-material/Timeline";
import ShieldIcon from "@mui/icons-material/Shield";
import MenuIcon from "@mui/icons-material/Menu";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

// Force dark theme for this page
const LandingPage = () => {
  // Force dark mode
  const theme = useTheme();
  // Always use colors for dark mode
  const colors = tokens("dark");
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
 
  const featureTabs = [
    {
      label: "Monitoring",
      content: {
        title: "Supervision en temps réel des systèmes internes",
        description: "Gardez un œil constant sur l'état des serveurs et sites hébergés grâce à une surveillance adaptée aux besoins internes de Poulina.",
        features: [
          "Suivi des performances des serveurs",
          "Affichage des logs en temps réel",
          "Dashboards dédiés pour chaque site ou service",
          "Visualisation claire des anomalies détectées"
        ],
        icon: <SpeedIcon fontSize="large" />,
        image: "/api/placeholder/600/400"
      }
    },
    {
      label: "Alertes",
      content: {
        title: "Alertes automatiques par e-mail",
        description: "Recevez des notifications par e-mail dès qu'un comportement anormal est détecté, selon des seuils que vous définissez.",
        features: [
          "Déclenchement d'alertes par e-mail",
          "Seuils configurables selon le type de log",
          "Réduction du temps de réaction face aux anomalies"
        ],
        icon: <NotificationsActiveIcon fontSize="large" />,
        image: "/api/placeholder/600/400"
      }
    },
    {
      label: "Solution",
      content: {
        title: "Suggestions automatiques basées sur les logs",
        description: "Bénéficiez de propositions de solutions générées automatiquement pour certaines anomalies détectées, afin de faciliter le diagnostic.",
        features: [
          "Analyse des logs par IA légère",
          "Recommandations basées sur des cas récurrents",
          "Facilite le travail de l'équipe IT",
          "Gain de temps lors des interventions"
        ],
        icon: <TimelineIcon fontSize="large" />,
        image: "/api/placeholder/600/400"
      }
    },
    {
      label: "Sécurité",
      content: {
        title: "Accès sécurisé et protection des dashboards",
        description: "L'accès à la plateforme est restreint aux utilisateurs autorisés. Chaque rôle dispose d'un accès dédié pour garantir l'intégrité des données affichées.",
        features: [
          "Connexion sécurisée par authentification",
          "Gestion des rôles (Administrateur, Agent)",
        ],
        icon: <ShieldIcon fontSize="large" />,
        image: "/api/placeholder/600/400"
      }
    }
  ];
  
  // Stats 
  const stats = [
    { value: "99.9%", label: "Disponibilité" },
    { value: "60%", label: "Réduction des incidents" },
    { value: "<5min", label: "Temps de résolution" },
    { value: "24/7", label: "Support" }
  ];

  return (
    <Box
      sx={{
        width: "100%",
        overflowX: "hidden",
        bgcolor: colors.primary[900]
      }}
    >
      {/* Header avec style New Relic */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          bgcolor: colors.primary[800],
          borderBottom: `1px solid ${colors.primary[700]}`
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <Box
            component="img"
            src="/api/placeholder/180/60"
            alt="Logo Application"
            sx={{
              height: 35,
              mr: 2
            }}
          />
          
          {/* Navigation principale - visible sur desktop */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1, gap: 3, ml: 4 }}>
          
          </Box>
          
          {/* Menu burger pour mobile */}
          <IconButton 
            sx={{ 
              ml: 'auto', 
              display: { md: 'none' },
              color: colors.grey[100],
            }}
          >
            <MenuIcon />
          </IconButton>
          
          {/* Actions secondaires - Bouton login uniquement (thème switcher supprimé) */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, alignItems: 'center' }}>
            <Button 
              variant="outlined" 
              onClick={() => navigate("/login")}
              sx={{ 
                borderColor: colors.greenAccent[500],
                color: colors.greenAccent[500],
                fontWeight: 600
              }}
            >
              Se connecter
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero section */}
      <Box 
        sx={{ 
          pt: { xs: 8, md: 12 }, 
          pb: { xs: 10, md: 16 },
          backgroundImage: `linear-gradient(to bottom right, ${colors.primary[800]}, ${colors.primary[900]})`,
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Éléments décoratifs en arrière-plan */}
        <Box sx={{ 
          position: "absolute", 
          width: "600px", 
          height: "600px", 
          borderRadius: "50%", 
          background: `radial-gradient(circle, ${colors.greenAccent[900]} 0%, transparent 70%)`,
          top: "-250px",
          right: "-100px",
          opacity: 0.6
        }} />
        
        <Box sx={{ 
          position: "absolute", 
          width: "500px", 
          height: "500px", 
          borderRadius: "50%", 
          background: `radial-gradient(circle, ${colors.blueAccent[900]} 0%, transparent 70%)`,
          bottom: "-200px",
          left: "-100px",
          opacity: 0.4
        }} />
        
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography 
                variant="h1" 
                fontWeight="800" 
                sx={{ 
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  lineHeight: 1.2,
                  mb: 3,
                  color: colors.grey[100]
                }}
              >
               La plateforme de monitoring nouvelle génération de Poulina: <Box component="span" sx={{ color: colors.greenAccent[500] }}> visibilité complète et gestion intelligente.</Box>
              </Typography>
              <Typography 
                variant="h4" 
                sx={{ 
                  mb: 4, 
                  color: colors.grey[400],
                  fontWeight: 400
                }}
              >
                Le cœur technique de Poulina, en un seul tableau de bord.
              </Typography>
              
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Button 
                  variant="contained" 
                  size="large" 
                  onClick={() => navigate("/login")}
                  startIcon={<LoginIcon />}
                  sx={{ 
                    py: 1.5, 
                    px: 3, 
                    bgcolor: colors.greenAccent[500],
                    color: colors.primary[900],
                    fontWeight: 600,
                    fontSize: "1rem",
                    "&:hover": {
                      bgcolor: colors.greenAccent[400]
                    }
                  }}
                >
                  Se connecter
                </Button>
              </Stack>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="/api/placeholder/650/500"
                alt="Dashboard Preview"
                sx={{
                  width: "100%",
                  height: "auto",
                  borderRadius: "8px",
                  boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
                  border: `1px solid ${colors.primary[700]}`,
                }}
              />
            </Grid>
          </Grid>
          
          {/* Section statistiques */}
          <Grid container spacing={3} sx={{ mt: 8, mb: 2, justifyContent: "center", alignItems: "center"}}>
            {stats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Card sx={{ 
                  height: "100%", 
                  textAlign: "center",
                  backgroundColor: colors.primary[800],
                  borderRadius: 2,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  border: `1px solid ${colors.primary[700]}`,
                }}>
                  <CardContent>
                    <Typography variant="h2" sx={{ fontWeight: 700, color: colors.greenAccent[500], mb: 1 }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body1" sx={{ color: colors.grey[300] }}>
                      {stat.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Section fonctionnalités avec tabs  */}
      <Box sx={{ py: 8, bgcolor: colors.primary[800] }}>
        <Container maxWidth="lg">
          <Box sx={{ mb: 8, textAlign: "center" }}>
            <Typography 
              variant="h2" 
              fontWeight="bold" 
              sx={{ 
                mb: 2,
                color: colors.grey[100]
              }}
            >
             <Box component="span" sx={{ color: colors.greenAccent[500] }}>  Fonctionnalités principales </Box>
            </Typography>
            <Typography 
              variant="h5" 
              sx={{ 
                maxWidth: "800px", 
                mx: "auto",
                color: colors.grey[400]
              }}
            >
              Explorez comment cette plateforme transforme la gestion des systèmes internes et améliore la performance.
            </Typography>
          </Box>
          
          <Box sx={{ mb: 6 }}>
            <Tabs 
              value={activeTab} 
              onChange={(e, newValue) => setActiveTab(newValue)}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="feature tabs"
              sx={{ 
                mb: 5,
                '& .MuiTabs-indicator': {
                  backgroundColor: colors.greenAccent[500],
                  height: 3
                },
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: colors.grey[400],
                  '&.Mui-selected': {
                    color: colors.greenAccent[500]
                  }
                }
              }}
              centered
            >
              {featureTabs.map((tab, index) => (
                <Tab key={index} label={tab.label} icon={tab.content.icon} iconPosition="start" />
              ))}
            </Tabs>
            
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h3" fontWeight="bold" sx={{ mb: 2, color: colors.grey[100] }}>
                  {featureTabs[activeTab].content.title}
                </Typography>
                <Typography variant="body1" sx={{ mb: 4, color: colors.grey[400] }}>
                  {featureTabs[activeTab].content.description}
                </Typography>
                
                <Grid container spacing={2}>
                  {featureTabs[activeTab].content.features.map((feature, index) => (
                    <Grid item xs={12} sm={6} key={index}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                        <CheckCircleIcon sx={{ color: colors.greenAccent[500], mr: 1.5 }} />
                        <Typography variant="body1" sx={{ color: colors.grey[300] }}>
                          {feature}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    position: "relative",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: -20,
                      right: -20,
                      width: 100,
                      height: 100,
                      borderRadius: "50%",
                      background: colors.greenAccent[500],
                      opacity: 0.2,
                      zIndex: 0
                    }
                  }}
                >
                  <Box
                    component="img"
                    src={featureTabs[activeTab].content.image}
                    alt={featureTabs[activeTab].label}
                    sx={{
                      width: "100%",
                      height: "auto",
                      borderRadius: "8px",
                      boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
                      border: `1px solid ${colors.primary[700]}`,
                      position: "relative",
                      zIndex: 1
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Footer  */}
      <Box 
        component="footer" 
        sx={{ 
          py: 6, 
          bgcolor: colors.primary[900],
          borderTop: `1px solid ${colors.primary[800]}`
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Box
                component="img"
                src="/api/placeholder/180/60"
                alt="Logo Application"
                sx={{
                  height: 30,
                  mb: 2
                }}
              />
              <Typography 
                variant="body2" 
                sx={{ 
                  mb: 2,
                  color: colors.grey[400]
                }}
              >
                Plateforme de monitoring nouvelle génération pour tous vos systèmes et applications.
              </Typography>
              <Stack direction="row" spacing={1}>
               
              </Stack>
            </Grid>
            
            <Grid item xs={6} sm={3} md={2} >
              <Typography 
                variant="subtitle1" 
                fontWeight="bold" 
                sx={{ 
                  mb: 2,
                  color: colors.grey[100]
                }}
              >
                Ressources
              </Typography>
              <Stack spacing={1.5}>
                {["À propos de la plateforme", "Guides"].map((item, index) => (
                  <Link 
                    key={index} 
                    href="#" 
                    underline="hover"
                    sx={{ 
                      color: colors.grey[400],
                      "&:hover": {
                        color: colors.greenAccent[500]
                      }
                    }}
                  >
                    {item}
                  </Link>
                ))}
              </Stack>
            </Grid>
          </Grid>
            
          <Divider sx={{ mt: 6, mb: 4 }} />
            
          <Grid container justifyContent="space-between" alignItems="center">
            <Grid item>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: colors.grey[400]
                }}
              >
                © 2025 Poulina. Tous droits réservés.
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
        
      {/* Ajout d'un bouton flottant d'assistance  */}
      <Button
        variant="contained"
        sx={{
          position: "fixed",
          bottom: 80,
          right: 20,
          borderRadius: 30,
          px: 3,
          py: 1.5,
          bgcolor: colors.greenAccent[500],
          color: colors.primary[900],
          fontWeight: 600,
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          "&:hover": {
            bgcolor: colors.greenAccent[400]
          }
        }}
        startIcon={<SettingsIcon />}
      >
        Support
      </Button>
    </Box>
  );
};

export default LandingPage;