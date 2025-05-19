import { useState } from "react";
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
import ManageSearchOutlinedIcon from "@mui/icons-material/MenuOutlined";

const Item = ({ title, to, icon, selected, setSelected, isCollapsed }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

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
        onClick={() => setSelected(title)}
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



const MySidebar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Dashboard");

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
              >
                <Typography variant="h3" color={colors.grey[100]}>
                  Poulina
                </Typography>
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
      Slim
    </Typography>
   
  </Box>
)}


          <Box paddingLeft={isCollapsed ? undefined : "10%"}>
          <Item
             title="Dashboard"
             to="/dashboard"
             icon={<DashboardOutlinedIcon />}
             selected={selected}
             setSelected={setSelected}
             isCollapsed={isCollapsed}
          />
            <Item
              title="Tableau des événements"
              to="/logs"
              icon={<ArticleOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />
            <Item
              title="Alertes"
              to="/invoices"
              icon={<NotificationsActiveOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />

            <Item
              title="Liste des comptes"
              to="/Utilisateur"
              icon={<PeopleOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />
            <Item
              title="Gérer compte"
              to="/userform"
              icon={<PersonOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />
            
            <Item
              title="Liste des logs"
              to="/listlog"
              icon={<ListAltOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />
             <Item
              title="Gérer log"
              to="/siteform"
              icon={<ManageSearchOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />
            <Item
              title="Gérer règles"
              to="/alert-rules"
              icon={<ManageSearchOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
              isCollapsed={isCollapsed}
            />


          </Box>
        </Menu>
      </Sidebar>
    </Box>
  );
};

export default MySidebar;