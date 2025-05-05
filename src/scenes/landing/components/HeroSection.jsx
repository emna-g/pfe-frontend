import React from "react";
import { 
  Box, 
  Button, 
  Typography, 
  Container, 
  Grid,
  Stack,
  Card,
  CardContent,
  useTheme
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tokens } from "../../../config/theme";
import LoginIcon from "@mui/icons-material/Login";

const HeroSection = ({ stats }) => {
  const theme = useTheme();
  const colors = tokens("dark");
  const navigate = useNavigate();

  return (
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
  );
};

export default HeroSection;