// src/pages/logs/components/LogsDataGrid.jsx
import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../../config/theme";

const LogsDataGrid = ({ logs, loading, columns }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Vérifier s'il y a des logs à afficher
  if (!logs || logs.length === 0) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]}>
          Aucun log à afficher. Appliquez des filtres pour afficher les logs.
        </Typography>
      </Box>
    );
  }

  // Vérifier si les colonnes sont définies
  if (!columns || columns.length === 0) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]}>
          Colonnes non définies. Veuillez sélectionner un fichier log valide.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      height="75vh"
      sx={{
        "& .MuiDataGrid-root": {
          border: "none",
        },
        "& .MuiDataGrid-cell": {
          borderBottom: "none",
        },
        "& .name-column--success": {
          color: colors.greenAccent[300],
        },
        "& .name-column--warning": {
          color: colors.orangeAccent ? colors.orangeAccent[300] : "orange",
        },
        "& .name-column--error": {
          color: colors.redAccent[300],
        },
        "& .MuiDataGrid-columnHeaders": {
          backgroundColor: colors.blueAccent[700],
          borderBottom: "none",
        },
        "& .MuiDataGrid-virtualScroller": {
          backgroundColor: colors.primary[400],
        },
        "& .MuiDataGrid-footerContainer": {
          borderTop: "none",
          backgroundColor: colors.blueAccent[700],
        },
        "& .MuiCheckbox-root": {
          color: `${colors.greenAccent[200]} !important`,
        },
        "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
          color: `${colors.grey[100]} !important`,
        },
      }}
    >
      <DataGrid
        rows={logs}
        columns={columns}
        components={{ Toolbar: GridToolbar }}
        loading={loading}
        getRowId={(row) => row.id || row._id || Math.random().toString(36).substr(2, 9)}
        disableSelectionOnClick
        density="compact"
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        initialState={{
          pagination: {
            pageSize: 10,
          },
          sorting: {
            sortModel: [{ field: '@timestamp', sort: 'desc' }],
          },
        }}
      />
    </Box>
  );
};

export default LogsDataGrid;