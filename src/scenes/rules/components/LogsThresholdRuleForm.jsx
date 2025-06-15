import { 
  Grid, TextField, FormControl, InputLabel, Select, MenuItem, Button, Typography, Box, IconButton, Paper 
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Info as InfoIcon } from '@mui/icons-material';
import Tooltip from '@mui/material/Tooltip';
import { tokens } from "../../../config/theme";
import { useTheme } from '@mui/material/styles';
const help = {
  count: "Nombre d'événements devant se produire pour déclencher l'alerte. Exemple : 100 pour 100 erreurs.",
  comparator: "Condition pour comparer le nombre d'événements, comme 'plus de' ou 'égal à'.",
  timeSize: "Durée pendant laquelle les événements sont comptés. Exemple : 5 pour 5 minutes.",
  timeUnit: "Unité de temps, comme minutes ou heures.",
  criteria: "Filtres pour limiter les événements surveillés. Exemple : 'log.level equals error' pour les erreurs."
};

const LogsThresholdRuleForm = ({ value, onChange, errors }) => {
  const handleField = (field, val) => onChange({ ...value, [field]: val });
  const handleCountField = (field, val) => onChange({ ...value, count: { ...value.count, [field]: val } });
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const handleCriteriaChange = (index, field, val) => {
    const newCriteria = [...(value.criteria || [])];
    newCriteria[index] = { ...newCriteria[index], [field]: val };
    onChange({ ...value, criteria: newCriteria });
  };

  const addCriteria = () => {
    const newCriteria = [...(value.criteria || []), { field: '', comparator: 'equals', value: '' }];
    onChange({ ...value, criteria: newCriteria });
  };

  const removeCriteria = (index) => {
    const newCriteria = value.criteria.filter((_, i) => i !== index);
    onChange({ ...value, criteria: newCriteria });
  };

  const comparatorOptions = [
    { value: 'equals', label: 'Égal à' },
    { value: 'does not equal', label: 'Différent de' },
    { value: 'exists', label: 'Existe' },
    { value: 'does not exist', label: 'N\'existe pas' },
    { value: 'matches', label: 'Correspond à' },
    { value: 'does not match', label: 'Ne correspond pas' }
  ];

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Configuration du seuil
        </Typography>
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={<Box display="flex" alignItems="center" gap={1}>Nombre d'événements<Tooltip title={help.count} arrow sx={{ '& .MuiTooltip-tooltip': { backgroundcolor: colors.primary[400], fontSize: '0.9rem', padding: '8px' } }}><InfoIcon fontSize="medium"  sx={{ '&:hover': { transform: 'scale(1.1)' } }} /></Tooltip></Box>}
          type="number"
          value={value.count?.value || ''}
          onChange={e => handleCountField("value", Number(e.target.value))}
          error={!!errors?.count?.value}
          helperText={errors?.count?.value || "Exemple : 100"}
          placeholder="100"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth error={!!errors?.count?.comparator}>
          <InputLabel>Condition</InputLabel>
          <Select
            value={value.count?.comparator || ''}
            onChange={e => handleCountField("comparator", e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="more than">Plus de</MenuItem>
            <MenuItem value="less than">Moins de</MenuItem>
            <MenuItem value="equals">Égal à</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={6}>
        <TextField
          fullWidth
          label={<Box display="flex" alignItems="center" gap={1}>Durée de surveillance<Tooltip title={help.timeSize} arrow sx={{ '& .MuiTooltip-tooltip': { backgroundcolor: colors.primary[400], fontSize: '0.9rem', padding: '8px' } }}><InfoIcon fontSize="medium" color="primary" sx={{ '&:hover': { transform: 'scale(1.1)' } }} /></Tooltip></Box>}
          type="number"
          value={value.timeSize || ''}
          onChange={e => handleField("timeSize", Number(e.target.value))}
          error={!!errors?.timeSize}
          helperText={errors?.timeSize || "Exemple : 5"}
          placeholder="5"
          sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
        />
      </Grid>
      <Grid item xs={6}>
        <FormControl fullWidth error={!!errors?.timeUnit}>
          <InputLabel>Unité de temps</InputLabel>
          <Select
            value={value.timeUnit || ''}
            onChange={e => handleField("timeUnit", e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="s">Secondes</MenuItem>
            <MenuItem value="m">Minutes</MenuItem>
            <MenuItem value="h">Heures</MenuItem>
            <MenuItem value="d">Jours</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12}>
  <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
    <Typography variant="h6">
      Critères de filtrage
    </Typography>
    <Button
      startIcon={<AddIcon />}
      onClick={addCriteria}
      variant="outlined"
      size="small"
      sx={{ borderRadius: '8px',
        color: colors.primary[100]}
  }
    >
      Ajouter un critère
    </Button>
  </Box>
</Grid>

{/* Container avec hauteur minimale fixe */}
<Grid item xs={12} >
  <Box 
    sx={{ 
      // Hauteur minimale fixe
      maxHeight: '500px', // Hauteur maximale pour éviter que ça devienne trop grand
      overflowY: 'auto',  // Scroll si nécessaire
      border: '1px dashed rgba(255,255,255,0.2)', // Bordure optionnelle pour visualiser la zone
      borderRadius: '8px',
      p: 1,
     backgroundColor: colors.primary[400]
    }}
  >
    {value.criteria?.map((criteria, index) => (
      <Paper 
        key={index} 
        elevation={1} 
        sx={{ 
          p: 2, 
          mb: 1, 
          borderRadius: '8px',
          transition: 'all 0.3s ease', // Animation douce pour les ajouts/suppressions
        
        }}
      >
       <Grid container spacing={2} alignItems="center" >
          <Grid item xs={3}>
            <TextField
              fullWidth
              size="small"
              label="Champ"
              value={criteria.field}
              onChange={e => handleCriteriaChange(index, 'field', e.target.value)}
              placeholder="log.level"
              sx={{ '& .MuiInputBase-root': { borderRadius: '8px' }}}
                     
            />
          </Grid>
          <Grid item xs={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Condition</InputLabel>
              <Select
                value={criteria.comparator}
                onChange={e => handleCriteriaChange(index, 'comparator', e.target.value)}
                sx={{ borderRadius: '8px' }}
              >
                {comparatorOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={4}>
            <TextField
              fullWidth
              size="small"
              label="Valeur"
              value={criteria.value}
              onChange={e => handleCriteriaChange(index, 'value', e.target.value)}
              disabled={criteria.comparator === 'exists' || criteria.comparator === 'does not exist'}
              placeholder="error"
              sx={{ '& .MuiInputBase-root': { borderRadius: '8px' },
              }}
            />
          </Grid>
          <Grid item xs={2}>
            <IconButton
              onClick={() => removeCriteria(index)}
              color="error"
              size="medium"
            >
              <DeleteIcon />
            </IconButton>
          </Grid>
        </Grid>
      </Paper>
    ))}
    
    {/* Message centré dans la zone réservée */}
    {(!value.criteria || value.criteria.length === 0) && (
      <Box 
        display="flex" 
        alignItems="center" 
        justifyContent="center" 
        height="100%" 
        minHeight="150px"
        
      >
        <Typography 
          variant="body2"
        >
          Aucun critère défini. L'alerte s'appliquera à tous les événements de logs.
          <br />
          Cliquez sur "Ajouter un critère" pour commencer.
        </Typography>
      </Box>
    )}
  </Box>
</Grid>
      
    </Grid>
  );
};

export default LogsThresholdRuleForm;