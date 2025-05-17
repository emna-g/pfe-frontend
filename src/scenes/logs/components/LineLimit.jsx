// src/scenes/logs/components/LineLimit.jsx
import { TextField, useTheme } from "@mui/material";
import { tokens } from "../../../config/theme";

const LineLimit = ({ lineLimit, setLineLimit }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <TextField
      fullWidth
      label="Nombre de lignes"
      type="number"
      variant="filled"
      value={lineLimit}
      onChange={(e) => setLineLimit(parseInt(e.target.value) || 100)}
      InputProps={{ inputProps: { min: 1, max: 1000 } }}
      sx={{ 
        backgroundColor: 'transparent',
        "& .MuiInputBase-input": { color: colors.grey[100] },
        "& label": { color: colors.grey[300] }
        
      }}
    />
  );
};

export default LineLimit;