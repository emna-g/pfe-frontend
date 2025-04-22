import React, { useState } from "react";
import { 
  Box, 
  Typography, 
  Container, 
  Grid,
  Tabs,
  Tab,
  useTheme
} from "@mui/material";
import { tokens } from "../../../config/theme";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const FeatureSection = ({ featureTabs }) => {
  const theme = useTheme();
  const colors = tokens("dark");
  const [activeTab, setActiveTab] = useState(0);

  return (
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
  );
};

export default FeatureSection;