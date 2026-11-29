import { useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeProvider"; // Contexto de tema
import { supabase } from "../services/supabaseClient";
import { Box, Drawer, List, Divider, Tooltip } from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import DatasetLinkedIcon from '@mui/icons-material/DatasetLinked';

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme(); // Tema global
  const navigate = useNavigate();
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from("profiles")
          .select("photo_url")
          .eq("id", user.id)
          .single();
        if (!error && data) {
          setPhotoUrl(data.photo_url);
        }
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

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
      {/* Icono del sistema */}
      <Box>
        <Tooltip title="Categorías">
          <div
            onClick={() => navigate("/categories")}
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

      {/* Botón de Categorías */}
      <List>
        <Tooltip title="Categorías" placement="right">
          <div
            onClick={() => navigate("/categories")}
            style={{ ...buttonStyle }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <DashboardIcon style={iconStyle} />
          </div>
        </Tooltip>
        <Tooltip title="Linkers" placement="right">
          <div
            onClick={() => navigate("/linkers")}
            style={{ ...buttonStyle }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <DatasetLinkedIcon style={iconStyle} />
          </div>
        </Tooltip>
      </List>

      {/* Espacio vacío */}
      <Box sx={{ flexGrow: 1 }} />

      {/* Botón para cambiar el tema */}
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

      {/* Foto de perfil */}
      <Tooltip title="Perfil" placement="right">
        <div
          onClick={() => navigate("/profile")}
          style={{ ...buttonStyle, borderRadius: "50%", overflow: "hidden", marginBottom: "16px" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverStyle.backgroundColor)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
        >
          <img
            src={photoUrl || "/default-avatar.png"}
            alt="Foto de perfil"
            style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
          />
        </div>
      </Tooltip>

      {/* Botón de Logout */}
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
    </Drawer>
  );
}
