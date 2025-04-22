// src/pages/logs/LogsPage.jsx - Main component file
import { useState } from "react";
import { Box } from "@mui/material";
import Header from "../../components/layout/Header";
import LogsDataGrid from "./components/LogsDataGrid";
import SearchBar from "./components/SearchBar";
import { useLogsData } from "./hooks/useLogsData";

const LogsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { logs, loading, searchLogs } = useLogsData();

  const handleSearch = async () => {
    searchLogs(searchTerm);
  };
  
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
      <SearchBar 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        handleSearch={handleSearch}
        handleKeyPress={handleKeyPress}
      />
      <LogsDataGrid logs={logs} loading={loading} />
    </Box>
  );
};

export default LogsPage;