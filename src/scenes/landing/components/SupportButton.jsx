import React from "react";
import { Button, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";
import SettingsIcon from "@mui/icons-material/Settings";

const SupportButton = () => {
  const theme = useTheme();
  const colors = tokens("dark");

  return (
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
  );
};

export default SupportButton;