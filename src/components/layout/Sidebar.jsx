import { useState, useEffect } from "react";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import { tokens } from "../../config/theme";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ContactsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import ManageSearchOutlinedIcon from "@mui/icons-material/ManageSearchOutlined";
import DescriptionIcon from '@mui/icons-material/Description';
import logo from '../../assets/styles/logo.png';
import logod from '../../assets/styles/logod.png';

const Item = ({ title, to, icon, selected, setSelected, isCollapsed }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const handleClick = () => {
    setSelected(title);
    localStorage.setItem("selectedMenuItem", title);
  };
  
  return (
    <Link to={to} style={{ textDecoration: "none", color: "inherit" }}>
      <MenuItem
        active={selected === title}
        style={{
          color: colors.grey[100],
          margin: "6px 0",
          borderRadius: "6px",
          padding: "10px 14px",
          transition: "background 0.3s",
        }}
        onClick={handleClick}
        icon={icon}
      >
        {!isCollapsed && (
          <Typography fontSize="14px" fontWeight="500">
            {title}
          </Typography>
        )}
      </MenuItem>
    </Link>
  );
};

// Fonction utilitaire pour décoder le JWT
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Erreur lors du décodage du JWT:', error);
    return null;
  }
};

const MySidebar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const logoToShow = theme.palette.mode === 'light' ? logo : logod;

  const [selected, setSelected] = useState(() => {
    return localStorage.getItem("selectedMenuItem") || "Dashboard";
  });
  const [userName, setUserName] = useState("Utilisateur");
  const [userRole, setUserRole] = useState(null);

  // Effet pour récupérer le nom d'utilisateur depuis le JWT
  useEffect(() => {
    const token = localStorage.getItem("token");
    
    if (token) {
      const decoded = decodeJWT(token);
      
      if (decoded) {
        if (decoded.username) {
          console.log('Username trouvé:', decoded.username);
          setUserName(decoded.username);
        }
        
        if (decoded.role) {
          console.log('Role trouvé:', decoded.role);
          setUserRole(decoded.role);
        }
      } else {
        console.log('Aucune donnée trouvée dans le JWT:', decoded);
      }
    }
  }, []);

  // Fonction pour déterminer quels éléments afficher selon le rôle
  const getMenuItems = () => {
    const commonItems = [
      {
        title: "Dashboard",
        to: "/dashboard",
        icon: <DashboardOutlinedIcon />,
        roles: ['admin', 'agent'] // Accessible à tous
      },
      {
        title: "Alertes",
        to: "/alerts",
        icon: <NotificationsActiveOutlinedIcon />,
      },
      {
        title: "Tableau des événements",
        to: "/logs",
        icon: <ArticleOutlinedIcon />,
      },
    ];

    const roleBasedItems = {
      admin: [
       
       
        {
          title: "Gérer compte",
          to: "/Utilisateur",
          icon: <PeopleOutlinedIcon />,
        },
        {
          title: "Liste des configurations",
          to: "/listindexes",
          icon: <DescriptionIcon />,
        },
        {
          title: "Gérer règles",
          to: "/alert-rules",
          icon: <ManageSearchOutlinedIcon />,
        }
      ],
      
    };

    // Retourner les éléments communs + les éléments spécifiques au rôle
    return [...commonItems, ...(roleBasedItems[userRole] || [])];
  };

  return (
    <Box
      sx={{
        "& .ps-sidebar-container": {
          background: `${colors.primary[400]} !important`,
          height: "100vh",
        },
        "& .ps-menu-button": {
          backgroundColor: "transparent !important",
        },
        "& .ps-active": {
          color: "#6870fa !important",
        },
      }}
    >
      <Sidebar collapsed={isCollapsed} backgroundColor={colors.primary[400]}>
        <Menu>
          {/* LOGO AND MENU ICON */}
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{
              margin: "10px 0 20px 0",
              color: colors.grey[100],
            }}
          >
            {!isCollapsed && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                ml="15px"
                mt="10px"
              >
                <img src={logoToShow} alt="Monitorix" style={{ height: '150px' }} />
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <MenuOutlinedIcon />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {!isCollapsed && (
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              p="16px"
              mb="20px"
              sx={{
                borderBottom: `1px solid ${colors.grey[400]}`,
                borderRadius: "8px",
              }}
            >
              <AccountCircleIcon sx={{ fontSize: 60, color: colors.grey[100] }} />
              <Typography
                variant="h4"
                fontWeight="bold"
                color={colors.grey[100]}
                mt="10px"
              >
                {userName}
              </Typography>
              {/* Affichage du rôle réactivé */}
              {userRole && (
                <Typography
                  variant="body2"
                  color={colors.grey[300]}
                  mt="5px"
                  sx={{ 
                    textTransform: 'capitalize',
                    fontSize: '12px',
                    opacity: 0.8
                  }}
                >
                  {userRole === 'admin' ? 'Administrateur' : 
                   userRole === 'agent' ? 'Agent de surveillance' : 
                   'Utilisateur'}
                </Typography>
              )}
            </Box>
          )}

          <Box paddingLeft={isCollapsed ? undefined : "10%"}>
            {/* Afficher les éléments du menu selon le rôle */}
            {getMenuItems().map((item, index) => (
              <Item
                key={index}
                title={item.title}
                to={item.to}
                icon={item.icon}
                selected={selected}
                setSelected={setSelected}
                isCollapsed={isCollapsed}
              />
            ))}
          </Box>
        </Menu>
      </Sidebar>
    </Box>
  );
};

export default MySidebar;