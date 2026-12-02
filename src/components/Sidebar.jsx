import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Divider, Drawer, IconButton, Tooltip, useMediaQuery } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import DatasetLinkedIcon from "@mui/icons-material/DatasetLinked";
import ShareIcon from "@mui/icons-material/Share";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import { useTheme } from "../context/ThemeProvider";
import { useProfile } from "../context/profileContext";
import { supabase } from "../services/supabaseClient";
import ThemeToggle from "./ui/ThemeToggle";
import UserAvatar from "./ui/UserAvatar";

export default function Sidebar() {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width: 899px)");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (isMobile) setMobileOpen(false);
    navigate("/login");
  };

  const isActive = (prefix) =>
    location.pathname === prefix || location.pathname.startsWith(`${prefix}/`);

  const logoSrc =
    theme === "dark" ? "/icons/Linker-icon-dark.png" : "/icons/Linker-icon-light.png";

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: 2,
        px: 1,
        gap: 1,
      }}
    >
      <Tooltip title="Mis Categorías" placement="right">
        <button
          type="button"
          onClick={() => handleNavigate("/categories")}
          className="app-icon-btn"
          aria-label="Ir al inicio"
        >
          <img src={logoSrc} alt="Linker" style={{ width: 34, height: 34 }} />
        </button>
      </Tooltip>

      <Divider sx={{ width: "60%", my: 1, borderColor: "var(--border-subtle)" }} />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Tooltip title="Mis Categorías" placement="right">
          <button
            type="button"
            onClick={() => handleNavigate("/categories")}
            aria-label="Mis Categorías"
            className={`app-sidebar-item ${isActive("/categories") ? "is-active" : ""}`}
          >
            <DashboardIcon fontSize="small" />
          </button>
        </Tooltip>

        <Tooltip title="Mis Linkers" placement="right">
          <button
            type="button"
            onClick={() => handleNavigate("/linkers")}
            aria-label="Mis Linkers"
            className={`app-sidebar-item ${isActive("/linkers") ? "is-active" : ""}`}
          >
            <DatasetLinkedIcon fontSize="small" />
          </button>
        </Tooltip>

        <Tooltip title="Linkers Compartidos" placement="right">
          <button
            type="button"
            onClick={() => handleNavigate("/shared-linkers")}
            aria-label="Linkers Compartidos"
            className={`app-sidebar-item ${isActive("/shared-linkers") ? "is-active" : ""}`}
          >
            <ShareIcon fontSize="small" />
          </button>
        </Tooltip>

        <Tooltip title="Buscar (Ctrl + K)" placement="right">
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("linker:open-search"));
              if (isMobile) setMobileOpen(false);
            }}
            aria-label="Buscar"
            className="app-sidebar-item"
          >
            <SearchIcon fontSize="small" />
          </button>
        </Tooltip>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <ThemeToggle placement="right" />

      <Tooltip title="Mi Perfil" placement="right">
        <button
          type="button"
          onClick={() => handleNavigate("/profile")}
          aria-label="Mi Perfil"
          className={`app-sidebar-item ${isActive("/profile") ? "is-active" : ""}`}
          style={{ borderRadius: "50%", padding: 4 }}
        >
          <UserAvatar src={profile?.photo_url} alt="Foto de perfil" size={36} />
        </button>
      </Tooltip>

      <Tooltip title="Cerrar sesión" placement="right">
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          className="app-sidebar-item"
        >
          <LogoutIcon fontSize="small" />
        </button>
      </Tooltip>
    </Box>
  );

  const paperStyles = {
    width: 80,
    boxSizing: "border-box",
    backgroundColor: "var(--bg-surface)",
    color: "var(--text-primary)",
    borderRight: "1px solid var(--border-subtle)",
    transition: "background-color var(--duration-normal) var(--ease-smooth)",
  };

  return (
    <>
      {isMobile && (
        <Box
          component="header"
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: 58,
            zIndex: 1100,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            backgroundColor: "var(--bg-surface)",
            borderBottom: "1px solid var(--border-subtle)",
            backdropFilter: "blur(8px)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              sx={{ color: "var(--text-primary)" }}
            >
              <MenuIcon />
            </IconButton>
            <img
              src={logoSrc}
              alt="Linker"
              style={{ width: 28, height: 28, cursor: "pointer" }}
              onClick={() => handleNavigate("/categories")}
            />
            <span style={{ fontWeight: 600, fontSize: "1rem", color: "var(--text-primary)" }}>
              Linker
            </span>
          </Box>
          <ThemeToggle placement="bottom" />
        </Box>
      )}

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        anchor="left"
        sx={{
          width: 80,
          flexShrink: 0,
          "& .MuiDrawer-paper": paperStyles,
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}
