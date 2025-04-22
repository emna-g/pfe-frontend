// src/pages/logs/components/LogsDataGrid.jsx
import { Box, useTheme } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../../config/theme";

const LogsDataGrid = ({ logs, loading }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },
    { field: "timestamp", headerName: "Timestamp", flex: 1 },
    {
      field: "level",
      headerName: "Level",
      flex: 0.7,
      cellClassName: (params) => {
        return params.value === "ERROR" 
          ? "name-column--error" 
          : params.value === "WARNING"
          ? "name-column--warning"
          : "name-column--success";
      },
    },
    {
      field: "source",
      headerName: "Source",
      flex: 1,
    },
    {
      field: "message",
      headerName: "Message",
      flex: 2,
    },
    {
      field: "user",
      headerName: "User",
      flex: 1,
    },
    {
      field: "ip",
      headerName: "IP Address",
      flex: 1,
    }
  ];

  return (
    <Box
      m="40px 0 0 0"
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
      />
    </Box>
  );
};

export default LogsDataGrid;