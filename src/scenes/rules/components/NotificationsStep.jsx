import { FormControl, InputLabel, Select, MenuItem, Box, Chip, TextField, Typography } from '@mui/material';

const notificationOptions = [
  { id: "680c9d91-fd7b-40b0-92c8-69743163ca91", label: "Email" },
  { id: "1baa873e-8e07-4495-9af0-592a8e9d6822", label: "Notification Monitorix (Tableau de bord)" }
];

const NotificationsStep = ({ value, onChange, email, setEmail }) => {
  const validateEmail = (email) => {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <FormControl fullWidth>
        <InputLabel>Canaux de notification</InputLabel>
        <Select
          multiple
          value={value}
          onChange={e => onChange(e.target.value)}
          renderValue={selected => (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {selected.map(v => (
                <Chip key={v} label={notificationOptions.find(o => o.id === v)?.label || v} />
              ))}
            </Box>
          )}
          sx={{ borderRadius: '8px' }}
        >
          {notificationOptions.map(opt => (
            <MenuItem key={opt.id} value={opt.id}>{opt.label}</MenuItem>
          ))}
        </Select>
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
          Monitorix envoie les alertes au tableau de bord centralisé pour un suivi en temps réel.
        </Typography>
      </FormControl>
      <TextField
        fullWidth
        label="Adresse email (optionnel)"
        value={email || ''}
        onChange={e => setEmail(e.target.value)}
        error={email && !validateEmail(email)}
        helperText={email && !validateEmail(email) ? "Adresse email invalide" : "Exemple : votre.email@exemple.com"}
        placeholder="votre.email@exemple.com"
        sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
      />
    </Box>
  );
};

export default NotificationsStep;