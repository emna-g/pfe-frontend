import { Grid, TextField, FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel, Tooltip, Box } from '@mui/material';
import { Search, TrendingUp, ListAlt } from '@mui/icons-material';
import InfoIcon from '@mui/icons-material/InfoOutlined';

const help = {
  ruleType: "Choisissez le type d'alerte à créer. Par exemple, 'Recherche dans les logs' pour trouver des événements spécifiques, ou 'Seuil sur les métriques' pour surveiller des valeurs numériques comme le CPU.",
  name: "Donnez un nom clair à votre alerte, par exemple 'Erreur serveur critique' ou 'Temps de réponse élevé'.",
  severity: "Indique l'importance de l'alerte. 'Critique' pour les problèmes graves, 'Information' pour les notifications moins urgentes.",
  description: "Décrivez l'objectif de l'alerte, par exemple 'Surveille les erreurs 500 dans les logs d'application'.",
  risk_score: "Score de 1 à 100 indiquant la gravité potentielle. Exemple : 80 pour une alerte critique.",
  isActive: "Activez pour que l'alerte soit surveillée immédiatement. Désactivez pour la mettre en pause."
};

const fieldLabel = (label, helpText) => (
  <Box display="flex" alignItems="center" gap={1} component="span">
    {label}
    <Tooltip title={helpText} arrow sx={{ '& .MuiTooltip-tooltip': { backgroundColor: '#424242', fontSize: '0.9rem', padding: '8px' } }}>
      <InfoIcon fontSize="medium" color="primary" sx={{ '&:hover': { transform: 'scale(1.1)' } }} />
    </Tooltip>
  </Box>
);

const CommonFields = ({ value, onChange, ruleType, setRuleType, errors }) => {
  const handleField = (field, val) => onChange({ ...value, [field]: val });

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <FormControl fullWidth>
          <InputLabel>Type d'alerte</InputLabel>
          <Select
            value={ruleType}
            onChange={e => setRuleType(e.target.value)}
            label="Type d'alerte"
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=".es-query"><Search sx={{ mr: 1 }} /> Recherche dans les logs</MenuItem>
            <MenuItem value=".index-threshold"><TrendingUp sx={{ mr: 1 }} /> Seuil sur les métriques</MenuItem>
            <MenuItem value="logs.alert.document.count"><ListAlt sx={{ mr: 1 }} /> Seuil sur les logs</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={fieldLabel("Nom de l'alerte", help.name)}
          value={value.name}
          onChange={e => handleField("name", e.target.value)}
          required
          error={!!errors?.name}
          helperText={errors?.name || "Exemple : Alerte pour erreurs serveur"}
          placeholder="Alerte pour erreurs serveur"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Niveau d'importance</InputLabel>
          <Select
            value={value.severity}
            onChange={e => handleField("severity", e.target.value)}
            label="Niveau d'importance"
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="low">Information</MenuItem>
            <MenuItem value="medium">Moyen</MenuItem>
            <MenuItem value="high">Élevé</MenuItem>
            <MenuItem value="critical">Critique</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={fieldLabel("Description", help.description)}
          value={value.description}
          onChange={e => handleField("description", e.target.value)}
          required
          error={!!errors?.description}
          helperText={errors?.description || "Exemple : Surveille les erreurs 500 dans les logs"}
          multiline
          rows={3}
          placeholder="Surveille les erreurs dans les logs d'application"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <TextField
          label={fieldLabel("Score de risque", help.risk_score)}
          type="number"
          fullWidth
          value={value.risk_score}
          onChange={e => handleField("risk_score", Number(e.target.value))}
          inputProps={{ min: 1, max: 100 }}
          placeholder="80"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControlLabel
          control={
            <Switch
              checked={value.isActive}
              onChange={e => handleField("isActive", e.target.checked)}
              color="secondary"
            />
          }
          label={fieldLabel("Alerte active", help.isActive)}
        />
      </Grid>
    </Grid>
  );
};

export default CommonFields;