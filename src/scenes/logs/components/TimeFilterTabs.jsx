// src/scenes/logs/components/TimeFilterTabs.jsx
import { Box, Tabs, Tab, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";

const TimeFilterTabs = ({ timeFilterType, handleTimeFilterTypeChange }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <Box sx={{ width: '100%', mb: 2 }}>
      <Tabs 
        value={timeFilterType} 
        onChange={handleTimeFilterTypeChange}
        sx={{
          "& .MuiTabs-indicator": { backgroundColor: 'transparent'},
          "& .MuiTab-root": { color: colors.grey[300] },
          "& .Mui-selected": { color: colors.grey[100] }
        
        }}
      >
        <Tab value="last" label="Derniers" />
        <Tab value="range" label="Plage de dates" />
      </Tabs>
    </Box>
  );
};

export default TimeFilterTabs;