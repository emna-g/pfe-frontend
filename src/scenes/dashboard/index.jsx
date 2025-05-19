import { Box, Button, useTheme } from "@mui/material";
import { tokens } from "../../config/theme";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import SimpleAITest from "../../services/api/api_ia";


const Dashboard = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <Box m="20px">
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        
        <Box>
          <Button
            sx={{
              backgroundColor: colors.blueAccent[700],
              color: colors.grey[100],
              fontSize: "14px",
              fontWeight: "bold",
              padding: "10px 20px",
            }}
          >
            <DownloadOutlinedIcon sx={{ mr: "10px" }} />
            Download Reports
            
          </Button>

        </Box>
        <SimpleAITest />
      </Box>

      {/* DASHBOARD KIBANA*/}
     
    </Box>
  );
};

export default Dashboard;
