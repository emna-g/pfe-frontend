import { Grid, TextField, FormControl, InputLabel, Select, MenuItem, Tooltip, Box } from '@mui/material';
import InfoIcon from '@mui/icons-material/InfoOutlined';

const help = {
  index: "Indiquez la source des données à surveiller, comme les journaux ou les métriques. Exemple : 'logs-*, metrics-*'.",
  timeField: "Champ contenant la date et l'heure des événements. Exemple : '@timestamp' pour les logs standards.",
  aggType: "Type de calcul effectué sur les données, comme compter les événements ou calculer une moyenne.",
  aggField: "Champ utilisé pour le calcul (sauf pour 'compter'). Exemple : 'system.cpu.usage' pour la moyenne CPU.",
  threshold: "Valeur à partir de laquelle l'alerte se déclenche. Exemple : 1000 pour un seuil de 1000 événements.",
  thresholdComparator: "Condition pour déclencher l'alerte, comme 'supérieur à' ou 'inférieur à'.",
  timeWindowSize: "Durée pendant laquelle les données sont surveillées. Exemple : 5 pour 5 minutes.",
  timeWindowUnit: "Unité de temps pour la durée de surveillance, comme minutes ou heures.",
  groupBy: "Regroupez les données par catégorie, comme 'tous' pour tout compter ensemble.",
  termSize: "Nombre maximum de groupes à retourner si vous regroupez les données. Exemple : 5 pour les 5 plus fréquents.",
  termField: "Champ utilisé pour regrouper les données. Exemple : 'host.name' pour regrouper par serveur.",
  filterQuery: "Filtre supplémentaire au format JSON pour limiter les données. Exemple : {\"match\": {\"log.level\": \"error\"}}."
};

const fieldLabel = (label, helpText) => (
  <Box display="flex" alignItems="center" gap={1} component="span">
    {label}
    <Tooltip title={helpText} arrow sx={{ '& .MuiTooltip-tooltip': { backgroundColor: '#424242', fontSize: '0.9rem', padding: '8px' } }}>
      <InfoIcon fontSize="medium" color="primary" sx={{ '&:hover': { transform: 'scale(1.1)' } }} />
    </Tooltip>
  </Box>
);

const IndexThresholdRuleForm = ({ value, onChange, errors }) => {
  const handleField = (field, val) => onChange({ ...value, [field]: val });

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={fieldLabel("Source de données", help.index)}
          value={value.index?.join(', ') || ''}
          onChange={e => handleField("index", e.target.value.split(',').map(s => s.trim()))}
          required
          error={!!errors?.index}
          helperText={errors?.index ? "Source de données requise" : "Exemple : logs-*, metrics-*"}
          placeholder="logs-*, metrics-*"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={fieldLabel("Champ de date", help.timeField)}
          value={value.timeField || ''}
          onChange={e => handleField("timeField", e.target.value)}
          required
          error={!!errors?.timeField}
          helperText={errors?.timeField ? "Champ de date requis" : "Exemple : @timestamp"}
          placeholder="@timestamp"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth required error={!!errors?.aggType}>
          <InputLabel>Type de calcul</InputLabel>
          <Select
            value={value.aggType || ''}
            onChange={e => handleField("aggType", e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="count">Compter</MenuItem>
            <MenuItem value="avg">Moyenne</MenuItem>
            <MenuItem value="sum">Somme</MenuItem>
            <MenuItem value="min">Minimum</MenuItem>
            <MenuItem value="max">Maximum</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      {value.aggType !== 'count' && (
        <Grid item xs={6}>
          <TextField
            fullWidth
            label={fieldLabel("Champ de calcul", help.aggField)}
            value={value.aggField || ''}
            onChange={e => handleField("aggField", e.target.value)}
            required
            error={!!errors?.aggField}
            helperText={errors?.aggField ? "Champ de calcul requis" : "Exemple : system.cpu.usage"}
            placeholder="system.cpu.usage"
            sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
          />
        </Grid>
      )}
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={fieldLabel("Valeur seuil", help.threshold)}
          type="number"
          value={Array.isArray(value.threshold) ? value.threshold[0] : value.threshold || ''}
          onChange={e => handleField("threshold", [Number(e.target.value)])}
          required
          error={!!errors?.threshold}
          helperText={errors?.threshold ? "Seuil requis" : "Exemple : 1000"}
          placeholder="1000"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth required error={!!errors?.thresholdComparator}>
          <InputLabel>Condition</InputLabel>
          <Select
            value={value.thresholdComparator || ''}
            onChange={e => handleField("thresholdComparator", e.target.value)}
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
          value={value.timeWindowSize || ''}
          onChange={e => handleField("timeWindowSize", Number(e.target.value))}
          required
          error={!!errors?.timeWindowSize}
          helperText={errors?.timeWindowSize ? "Durée requise" : "Exemple : 5"}
          placeholder="5"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={3}>
        <FormControl fullWidth required error={!!errors?.timeWindowUnit}>
          <InputLabel>Unité de temps</InputLabel>
          <Select
            value={value.timeWindowUnit || ''}
            onChange={e => handleField("timeWindowUnit", e.target.value)}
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
        <FormControl fullWidth required error={!!errors?.groupBy}>
          <InputLabel>Regroupement</InputLabel>
          <Select
            value={value.groupBy || ''}
            onChange={e => handleField("groupBy", e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="top">Top</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      {value.groupBy === 'top' && (
        <Grid item xs={4}>
          <TextField
            fullWidth
            label={fieldLabel("Champ de regroupement", help.termField)}
            value={value.termField || ''}
            onChange={e => handleField("termField", e.target.value)}
            required
            error={!!errors?.termField}
            helperText={errors?.termField ? "Champ requis" : "Exemple : host.name"}
            placeholder="host.name"
            sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
          />
        </Grid>
      )}
      <Grid item xs={4}>
        <TextField
          fullWidth
          label={fieldLabel("Nombre de groupes", help.termSize)}
          type="number"
          value={value.termSize || ''}
          onChange={e => handleField("termSize", Number(e.target.value))}
          placeholder="5"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={fieldLabel("Filtre supplémentaire (JSON)", help.filterQuery)}
          value={value.filterQuery || ''}
          onChange={e => handleField("filterQuery", e.target.value)}
          multiline
          rows={3}
          placeholder='{"match": {"log.level": "error"}}'
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
    </Grid>
  );
};

export default IndexThresholdRuleForm;