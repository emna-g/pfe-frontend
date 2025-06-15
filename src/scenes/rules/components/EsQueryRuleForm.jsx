import { Grid, TextField, FormControl, InputLabel, Select, MenuItem, Tooltip, Button, Box } from '@mui/material';
import InfoIcon from '@mui/icons-material/InfoOutlined';

const help = {
  index: "Source des données à surveiller, comme les journaux ou métriques. Exemple : 'logs-*, metrics-*'.",
  esQuery: "Requête pour filtrer les données, au format JSON. Exemple : {\"query\":{\"match\":{\"log.level\":\"error\"}}} pour trouver les erreurs.",
  timeField: "Champ contenant la date/heure. Exemple : '@timestamp' pour les logs standards.",
  threshold: "Nombre d'événements déclenchant l'alerte. Exemple : 100 pour 100 occurrences.",
  thresholdComparator: "Condition pour déclencher l'alerte, comme 'supérieur à' ou 'inférieur à'.",
  timeWindowSize: "Durée de surveillance des données. Exemple : 5 pour 5 minutes.",
  timeWindowUnit: "Unité de temps, comme minutes ou heures.",
  aggType: "Type de calcul, comme compter les événements ou calculer une moyenne.",
  groupBy: "Regroupez les données, par exemple 'tous' pour tout compter ensemble.",
  termSize: "Nombre maximum de groupes à retourner. Exemple : 5 pour les 5 principaux.",
  excludeHitsFromPreviousRun: "Exclure les événements déjà détectés pour éviter les doublons.",
  sourceFields: "Champs à extraire des résultats. Exemple : 'host.name, log.level'."
};

const fieldLabel = (label, helpText) => (
  <Box display="flex" alignItems="center" gap={1} component="span">
    {label}
    <Tooltip title={helpText} arrow sx={{ '& .MuiTooltip-tooltip': { backgroundColor: '#424242', fontSize: '0.9rem', padding: '8px' } }}>
      <InfoIcon fontSize="medium" color="primary" sx={{ '&:hover': { transform: 'scale(1.1)' } }} />
    </Tooltip>
  </Box>
);

const EsQueryRuleForm = ({ value, onChange, errors }) => {
  const handleField = (field, val) => onChange({ ...value, [field]: val });

  const generateSampleQuery = () => {
    handleField("esQuery", JSON.stringify({ query: { match: { "log.level": "error" } } }, null, 2));
  };

  const validateJson = (value) => {
    try {
      JSON.parse(value);
      return null;
    } catch (e) {
      return "Requête JSON invalide. Vérifiez la syntaxe.";
    }
  };

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={fieldLabel("Source de données", help.index)}
          value={value.index?.join(', ') || ''}
          onChange={e => handleField("index", e.target.value.split(',').map(s => s.trim()))}
          required
          placeholder="logs-*, metrics-*"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={12}>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            fullWidth
            label={fieldLabel("Requête de recherche (JSON)", help.esQuery)}
            value={value.esQuery}
            onChange={e => handleField("esQuery", e.target.value)}
            multiline
            rows={4}
            required
            error={!!errors?.esQuery || !!validateJson(value.esQuery)}
            helperText={errors?.esQuery || validateJson(value.esQuery) || "Exemple : {\"query\":{\"match\":{\"log.level\":\"error\"}}}"}
            placeholder='{"query":{"match":{"log.level":"error"}}}'
            sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
          />
          <Button
            variant="outlined"
            color="secondary"
            onClick={generateSampleQuery}
            sx={{ alignSelf: 'flex-start', borderRadius: '8px' }}
          >
            Générer une requête simple
          </Button>
        </Box>
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={fieldLabel("Champ de date", help.timeField)}
          value={value.timeField}
          onChange={e => handleField("timeField", e.target.value)}
          required
          placeholder="@timestamp"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={fieldLabel("Valeur seuil", help.threshold)}
          type="number"
          value={Array.isArray(value.threshold) ? value.threshold[0] : value.threshold}
          onChange={e => handleField("threshold", [Number(e.target.value)])}
          required
          placeholder="100"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth>
          <InputLabel>Condition</InputLabel>
          <Select
            value={value.thresholdComparator}
            onChange={e => handleField("thresholdComparator", e.target.value)}
            required
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=">">Supérieur à</MenuItem>
            <MenuItem value="<">Inférieur à</MenuItem>
            <MenuItem value=">=">Supérieur ou égal à</MenuItem>
            <MenuItem value="<=">Inférieur ou égal à</MenuItem>
            <MenuItem value="between">Entre</MenuItem>
            <MenuItem value="notBetween">Pas entre</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={3}>
        <TextField
          fullWidth
          label={fieldLabel("Durée de surveillance", help.timeWindowSize)}
          type="number"
          value={value.timeWindowSize}
          onChange={e => handleField("timeWindowSize", Number(e.target.value))}
          required
          placeholder="5"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={3}>
        <FormControl fullWidth>
          <InputLabel>Unité de temps</InputLabel>
          <Select
            value={value.timeWindowUnit}
            onChange={e => handleField("timeWindowUnit", e.target.value)}
            required
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="s">Secondes</MenuItem>
            <MenuItem value="m">Minutes</MenuItem>
            <MenuItem value="h">Heures</MenuItem>
            <MenuItem value="d">Jours</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={4}>
        <FormControl fullWidth>
          <InputLabel>Regroupement</InputLabel>
          <Select
            value={value.groupBy}
            onChange={e => handleField("groupBy", e.target.value)}
            required
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="top">Top</MenuItem>
            <MenuItem value="over">Par</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={4}>
        <TextField
          fullWidth
          label={fieldLabel("Nombre de groupes", help.termSize)}
          type="number"
          value={value.termSize}
          onChange={e => handleField("termSize", Number(e.target.value))}
          placeholder="5"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth>
          <InputLabel>Exclure les événements précédents</InputLabel>
          <Select
            value={value.excludeHitsFromPreviousRun ? "true" : "false"}
            onChange={e => handleField("excludeHitsFromPreviousRun", e.target.value === "true")}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="true">Oui</MenuItem>
            <MenuItem value="false">Non</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={fieldLabel("Champs à extraire", help.sourceFields)}
          value={Array.isArray(value.sourceFields) ? value.sourceFields.join(', ') : ''}
          onChange={e => handleField("sourceFields", e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
          placeholder="host.name, log.level"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
    </Grid>
  );
};

export default EsQueryRuleForm;