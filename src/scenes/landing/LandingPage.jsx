import React from "react";
import { Box, useTheme } from "@mui/material";
import { tokens } from "../../config/theme";
// Components
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import FeatureSection from "./components/FeatureSection";
import Footer from "./components/Footer";
import SupportButton from "./components/SupportButton"; // attention au nom exact


// Data
import featureTabs from "./data/featureData";
import stats from "./data/statsData";

// Force dark theme for this page
const LandingPage = () => {
  // Force dark mode
  const theme = useTheme();
  // Always use colors for dark mode
  const colors = tokens("dark");

  return (
    <Box
      sx={{
        width: "100%",
        overflowX: "hidden",
        bgcolor: colors.primary[900]
      }}
    >
      <Header />
      <HeroSection stats={stats} />
      <FeatureSection featureTabs={featureTabs} />
      <Footer />
      <SupportButton />
    </Box>
  );
};

export default LandingPage;