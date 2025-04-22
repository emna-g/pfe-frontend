import React from "react";
import { 
  Box, 
  Button, 
  AppBar, 
  Toolbar,
  IconButton,
  useTheme
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tokens } from "../../../config/theme";
import MenuIcon from "@mui/icons-material/Menu";

const Header = () => {
  const theme = useTheme();
  const colors = tokens("dark");
  const navigate = useNavigate();

  return (
    <AppBar 
      position="static" 
      elevation={0}
      sx={{ 
        bgcolor: colors.primary[800],
        borderBottom: `1px solid ${colors.primary[700]}`
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        <Box
          component="img"
          src="/api/placeholder/180/60"
          alt="Logo Application"
          sx={{
            height: 35,
            mr: 2
          }}
        />
        
        {/* Navigation principale - visible sur desktop */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1, gap: 3, ml: 4 }}>
        
        </Box>
        
       
        
        {/* Actions secondaires - Bouton login uniquement */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, alignItems: 'center' }}>
          <Button 
            variant="outlined" 
            onClick={() => navigate("/login")}
            sx={{ 
              borderColor: colors.greenAccent[500],
              color: colors.greenAccent[500],
              fontWeight: 600
            }}
          >
            Se connecter
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;