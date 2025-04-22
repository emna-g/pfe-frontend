import React from "react";
import { 
  Box, 
  Typography, 
  Container, 
  Grid,
  Divider,
  Stack,
  Link,
  useTheme
} from "@mui/material";
import { tokens } from "../../../config/theme";
const Footer = () => {
  const theme = useTheme();
  const colors = tokens("dark");

  return (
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
  );
};

export default Footer;