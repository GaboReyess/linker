import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Divider, Drawer, IconButton, Tooltip, useMediaQuery } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import DatasetLinkedIcon from "@mui/icons-material/DatasetLinked";
import MenuIcon from "@mui/icons-material/Menu";
import { useTheme } from "../context/ThemeProvider";
import { supabase } from "../services/supabaseClient";
import ThemeToggle from "./ui/ThemeToggle";

export default function Sidebar() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width: 899px)");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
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
      <Tooltip title="Categorías" placement="right">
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
        <Tooltip title="Categorías" placement="right">
          <button
            type="button"
            onClick={() => handleNavigate("/categories")}
            aria-label="Categorías"
            className={`app-sidebar-item ${isActive("/categories") ? "is-active" : ""}`}
          >
            <DashboardIcon fontSize="small" />
          </button>
        </Tooltip>

        <Tooltip title="Linkers" placement="right">
          <button
            type="button"
            onClick={() => handleNavigate("/linkers")}
            aria-label="Linkers"
            className={`app-sidebar-item ${isActive("/linkers") ? "is-active" : ""}`}
          >
            <DatasetLinkedIcon fontSize="small" />
          </button>
        </Tooltip>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <ThemeToggle placement="right" />

      <Tooltip title="Perfil" placement="right">
        <button
          type="button"
          onClick={() => handleNavigate("/profile")}
          aria-label="Perfil"
          className={`app-sidebar-item ${isActive("/profile") ? "is-active" : ""}`}
          style={{ borderRadius: "50%", padding: 4 }}
        >
          <img
            src={photoUrl || "/default-avatar.png"}
            alt="Foto de perfil"
            style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
          />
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
