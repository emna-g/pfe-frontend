// src/pages/logs/hooks/useLogsData.js - Custom hook for data logic
import { useState, useEffect } from "react";
import LogService from "../../../services/logService";

export const useLogsData = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load logs on component mount
  useEffect(() => {
    fetchAllLogs();
  }, []);

  // Fetch all logs
  const fetchAllLogs = async () => {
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

  // Search logs
  const searchLogs = async (searchTerm) => {
    try {
      setLoading(true);
      if (searchTerm.trim() === "") {
        await fetchAllLogs();
      } else {
        const results = await LogService.searchLogs(searchTerm);
        setLogs(results);
      }
    } catch (error) {
      console.error("Error searching logs:", error);
    } finally {
      setLoading(false);
    }
  };

  return {
    logs,
    loading,
    searchLogs,
    fetchAllLogs
  };
};