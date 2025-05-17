// src/scenes/logs/components/LastTimeFilter.jsx
import { Grid, TextField, FormControl, InputLabel, Select, MenuItem, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";

const LastTimeFilter = ({ lastValue, setLastValue, lastUnit, setLastUnit }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Options pour les unités de temps
  const timeUnits = [
    { value: "minute", label: "Minutes" },
    { value: "hour", label: "Heures" },
    { value: "day", label: "Jours" },
    { value: "week", label: "Semaines" },
  ];

  return (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label="Valeur"
          type="number"
          variant="filled"
          value={lastValue}
          onChange={(e) => setLastValue(parseInt(e.target.value) || 1)}
          InputProps={{ inputProps: { min: 1 } }}
          sx={{ 
            backgroundColor: 'transparent',
            "& .MuiInputBase-input": { color: colors.grey[100] },
            
          }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth variant="filled">
          <InputLabel>Unité</InputLabel>
          <Select
            value={lastUnit}
            onChange={(e) => setLastUnit(e.target.value)}
            sx={{ 
                backgroundColor: 'transparent',
                "& .MuiSelect-select": { color: colors.grey[100] }
            }}>
            {timeUnits.map((unit) => (
              <MenuItem key={unit.value} value={unit.value}>
                {unit.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );
};

export default LastTimeFilter;