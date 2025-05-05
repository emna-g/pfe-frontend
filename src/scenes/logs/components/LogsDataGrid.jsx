// src/pages/logs/components/LogsDataGrid.jsx
import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../../config/theme";

const LogsDataGrid = ({ logs, loading, columns  }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Si aucune colonne n'est définie, on affiche un message
  if (!columns || columns.length === 0) {
    return (
      <Box height="75vh" display="flex" alignItems="center" justifyContent="center">
        <Typography variant="h6" color={colors.grey[300]}>
          Veuillez sélectionner un fichier log pour afficher les colonnes.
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
        getRowId={(row) => row.id || row._id || Math.random()} // Pour éviter les erreurs si pas d'id
      />
    </Box>
  );
};

export default LogsDataGrid;