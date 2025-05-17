// src/scenes/logs/components/DateRangeFilter.jsx
import { Grid, TextField, useTheme } from "@mui/material";
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { tokens } from "../../../config/theme";

const DateRangeFilter = ({ fromDate, setFromDate, toDate, setToDate }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <DateTimePicker
            label="De"
            value={fromDate}
            onChange={(newValue) => setFromDate(newValue)}
            renderInput={(params) => 
              <TextField 
                {...params} 
                fullWidth 
                variant="filled"
                sx={{ 
                    backgroundColor: 'transparent',
                
                  "& .MuiInputBase-input": { color: colors.grey[100] },
                  "& label": { color: colors.grey[300] }
                }} 
              />
            }
          />
        </Grid>
        <Grid item xs={6}>
          <DateTimePicker
            label="À"
            value={toDate}
            onChange={(newValue) => setToDate(newValue)}
            renderInput={(params) => 
              <TextField 
                {...params} 
                fullWidth 
                variant="filled"
                sx={{ 
                    backgroundColor: 'transparent',
                    "& .MuiInputBase-input": { color: colors.grey[100] },
                  "& label": { color: colors.grey[300] }
                }}
              />
            }
          />
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
};

export default DateRangeFilter;