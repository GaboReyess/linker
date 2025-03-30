import { useNavigate } from "react-router-dom";
import React from "react";
import { useTheme } from "../context/ThemeProvider"; // Importa el contexto
import { supabase } from "../services/supabaseClient";
import { Box, Drawer, List, Divider, Tooltip } from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import CategoryIcon from "@mui/icons-material/Category";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";


export default function Sidebar() {
  const { theme, toggleTheme } = useTheme(); // Obtiene el tema global
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const menuItems = [
    { icon: <DashboardIcon />, path: "/", tooltip: "Dashboard" },
    { icon: <CategoryIcon />, path: "/categories", tooltip: "Categorías" },
  ];

  const buttonStyle = {
    width: "50px",
    height: "50px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background-color 0.3s",
  };

  const hoverStyle = {
    backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
  };

  const iconStyle = {
    color: theme === "dark" ? "#fff" : "#000",
  };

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
          backgroundColor: theme === "dark" ? "#121212" : "#fff",
          color: theme === "dark" ? "#fff" : "#000",
        },
      }}
    >
      {/* Logo */}
      <Box>
        <Tooltip title="Inicio">
          <div
            onClick={() => navigate("/")}
            style={{ display: "flex", justifyContent: "center", cursor: "pointer" }}
          >
            <img
              src={theme === "dark" ? "/icons/Linker-icon-dark.png" : "/icons/Linker-icon-light.png"}
              alt="Linker"
              style={{ width: 40, height: 40 }}
            />
          </div>
        </Tooltip>
      </Box>

      <Divider sx={{ my: 2, backgroundColor: theme === "dark" ? "#555" : "#ccc" }} />

      {/* Lista de botones */}
      <List>
        {menuItems.map((item) => (
          <Tooltip key={item.path} title={item.tooltip} placement="right">
            <div
              onClick={() => navigate(item.path)}
              style={{ ...buttonStyle }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              {React.cloneElement(item.icon, { style: iconStyle })}
            </div>
          </Tooltip>
        ))}
      </List>

      {/* Parte inferior */}
      <Box sx={{ mt: "auto", mb: 2 }}>
        <List>
          <Tooltip title="Perfil" placement="right">
            <div
              onClick={() => navigate("/profile")}
              style={{ ...buttonStyle }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <AccountBoxIcon style={iconStyle} />
            </div>
          </Tooltip>

          <Tooltip title="Cerrar sesión" placement="right">
            <div
              onClick={handleLogout}
              style={{ ...buttonStyle }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <LogoutIcon style={iconStyle} />
            </div>
          </Tooltip>
        </List>
      </Box>

      {/* Botón para cambiar el modo */}
<Tooltip title={theme === "dark" ? "Modo claro" : "Modo oscuro"} placement="right">
  <div
    onClick={toggleTheme}
    style={{ ...buttonStyle, marginBottom: "16px" }}
    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
  >
    {theme === "dark" ? <LightModeIcon style={iconStyle} /> : <DarkModeIcon style={iconStyle} />}
  </div>
</Tooltip>

    </Drawer>
  );
}
