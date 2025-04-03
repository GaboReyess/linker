import { useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { Tooltip } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const logout = async () => {
      await supabase.auth.signOut();
    };
    logout();
  }, []);

  
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);
  
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      setLoading(false);
      return;
    }
  
    // Obtener la sesión actual
    const { data: session, error: sessionError } = await supabase.auth.getSession();
  
    if (sessionError || !session || !session.user) {
      setError("No hay sesión activa. Intenta de nuevo.");
      setLoading(false);
      return;
    }
  
    // Actualizar la contraseña
    const { error } = await supabase.auth.updateUser({ password });
  
    if (error) {
      setError(error.message);
    } else {
      setMessage("Contraseña actualizada. Iniciando sesión...");
      setTimeout(() => navigate("/login"), 2000);
    }
  
    setLoading(false);
  };
  
  };
  const buttonStyle = {
    position: "absolute",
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
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div
        className="card p-4 shadow-lg"
        id="login-card"
        style={{ maxWidth: "400px", width: "100%", position: "relative" }}
      >
        {/* Botón de cambio de tema */}
        <Tooltip
          title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
          placement="right"
        >
          <div
            onClick={toggleTheme}
            style={{ ...buttonStyle }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                hoverStyle.backgroundColor)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            {theme === "dark" ? (
              <LightModeIcon style={iconStyle} />
            ) : (
              <DarkModeIcon style={iconStyle} />
            )}
          </div>
        </Tooltip>

        <div className="text-center mb-3">
          <img
            src={
              theme === "dark"
                ? "icons/Linker-icon-dark.png"
                : "icons/Linker-icon-light.png"
            }
            alt="Linker Logo"
            className="logo"
            onError={(e) => (e.target.style.visibility = "hidden")}
          />
        </div>
        <h2 className="fw-bold">Restablecer contraseña</h2>
        <p>Ingresa y confirma tu nueva contraseña.</p>

        <form onSubmit={handleResetPassword} className="mt-4">
          <div className="mb-3">
            <input
              type="password"
              className="form-control"
              placeholder="Nueva contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <input
              type="password"
              className="form-control"
              placeholder="Confirmar nueva contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Guardando..." : "Restablecer contraseña"}
          </button>
        </form>

        {message && <div className="alert alert-success mt-3">{message}</div>}
        {error && <div className="alert alert-danger mt-3">{error}</div>}
        <p className="mt-3 text-center">
          <a href="/login" className="text-primary fw-bold">
            Volver al inicio
          </a>
        </p>
      </div>
    </div>
  );
}
