import { useState, useEffect } from "react";
import { Tooltip } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider"; // Importa el contexto

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    document.title = "Linker | Iniciar sesión";
  }, []);
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      onLogin(data);
    }

    setLoading(false);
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
            style={{ ...buttonStyle,  }}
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

        <h2 className="mb-3 text-center">Linker - Iniciar sesión</h2>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              className="form-control "
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2 mt-3"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-3 text-center">
          ¿No tienes cuenta?{" "}
          <a href="/register" className="text-primary fw-bold">
            Regístrate aquí
          </a>
        </p>
        <p className="text-center">
  <Tooltip title="Esta función llegará en próximas actualizaciones">
    <span className=" fw-bold" style={{ cursor: "not-allowed", opacity: 0.6 }}>
      ¿Olvidaste tu contraseña?
    </span>
  </Tooltip>
</p>
      </div>
    </div>
  );
}
