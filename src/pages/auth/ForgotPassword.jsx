import { useState, useEffect } from "react";
import { Tooltip } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    document.title = "Linker | Recuperar contraseña";
  }, []);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://linker-math.vercel.app/resetpassword",
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "Se ha enviado un correo con instrucciones para restablecer tu contraseña."
      );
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

        <h2 className="mb-3 text-center">Recuperar contraseña</h2>
        <p className="text-center">
          Ingresa tu correo y te enviaremos un enlace para restablecer tu
          contraseña.
        </p>

        <form onSubmit={handleForgotPassword}>
          <div className="mb-3">
            <input
              type="email"
              className="form-control"
              placeholder="Tu correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold"
            disabled={loading}
          >
            {loading ? "Enviando..." : "Enviar enlace"}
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
      {/* Estilos personalizados */}
     
    </div>
  );
}
