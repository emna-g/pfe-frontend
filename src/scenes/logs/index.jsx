import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/layout/Header";
import { useTheme, IconButton } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import InputBase from "@mui/material/InputBase";
import LogService from "../../services/logService";

const Logs = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // État pour stocker les logs
  const [logs, setLogs] = useState([]);
  // État pour stocker la valeur de recherche
  const [searchTerm, setSearchTerm] = useState("");
  // État pour gérer le chargement
  const [loading, setLoading] = useState(true);
  
  // Colonnes adaptées pour les logs (à ajuster selon votre structure de données réelle)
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

  // Charger les logs au chargement du composant
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const data = await LogService.getAllLogs();
        setLogs(data);
      } catch (error) {
        console.error("Error fetching logs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // Fonction de recherche
  const handleSearch = async () => {
    if (searchTerm.trim() === "") {
      // Si la recherche est vide, récupérer tous les logs
      const data = await LogService.getAllLogs();
      setLogs(data);
    } else {
      // Sinon, effectuer une recherche
      const results = await LogService.searchLogs(searchTerm);
      setLogs(results);
    }
  };

  // Gérer la touche Enter dans la recherche
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Box m="20px">
      <Header
        title="Logs"
        subtitle="Historique des événements système"
      />
      {/* SEARCH BAR */}
      <Box
        display="flex"
        backgroundColor={colors.primary[400]}
        borderRadius="3px"
      >
        <InputBase 
          sx={{ ml: 2, flex: 1 }} 
          placeholder="Rechercher dans les logs..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <IconButton type="button" sx={{ p: 1 }} onClick={handleSearch}>
          <SearchIcon />
        </IconButton>
      </Box>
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
    </Box>
  );
};

export default Logs;