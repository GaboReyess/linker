import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { Box, Drawer, List, ListItem, Divider, Tooltip } from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import CategoryIcon from "@mui/icons-material/Category";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import WidgetsIcon from "@mui/icons-material/Widgets";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const menuItems = [
    { icon: <DashboardIcon />, path: "/", tooltip: "Dashboard" },
    { icon: <CategoryIcon />, path: "/categories", tooltip: "Categorías" },
  ];

  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: 80,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 80,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          py: 2,
        },
      }}
    >
      {/* Parte superior */}
      <Box>
        <Tooltip title="Inicio">
          <ListItem button onClick={() => navigate("/")}>
            <img
              src="/icons/Linker-icon-light.png"
              alt="Linker"
              style={{
                width: 40,
                height: 40
              }}
            />
          </ListItem>
        </Tooltip>
        </Box>
        <Divider sx={{ my: 2 }} />

        <List>
          {menuItems.map((item) => (
            <Tooltip key={item.path} title={item.tooltip} placement="right">
              <ListItem button onClick={() => navigate(item.path)}>
                {item.icon}
              </ListItem>
            </Tooltip>
          ))}
        </List>
      

      {/* Parte inferior */}
      <Box sx={{ mt: "auto" }}>
        <List>
          <Tooltip title="Perfil" placement="right">
            <ListItem button onClick={() => navigate("/profile")}>
              <AccountBoxIcon />
            </ListItem>
          </Tooltip>

          <Tooltip title="Cerrar sesión" placement="right">
            <ListItem button onClick={handleLogout}>
              <LogoutIcon />
            </ListItem>
          </Tooltip>
        </List>
      </Box>
    </Drawer>
  );
}
