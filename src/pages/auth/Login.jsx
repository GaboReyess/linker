import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@mui/material";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import ThemeToggle from "../../components/ui/ThemeToggle";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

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

  return (
    <div
      className="d-flex justify-content-center align-items-center px-3"
      style={{ minHeight: "calc(100vh - 32px)" }}
    >
      <AppCard
        className="p-4 p-sm-5"
        style={{ maxWidth: "420px", width: "100%", position: "relative" }}
      >
        <div style={{ position: "absolute", top: "16px", right: "16px" }}>
          <ThemeToggle placement="left" />
        </div>

        <div className="text-center mb-3 mt-1">
          <img
            src={
              theme === "dark"
                ? "/icons/Linker-icon-dark.png"
                : "/icons/Linker-icon-light.png"
            }
            alt="Linker Logo"
            className="logo"
            onError={(e) => (e.target.style.visibility = "hidden")}
          />
        </div>

        <h2
          className="mb-1 text-center fw-bold"
          style={{ fontSize: "1.5rem", color: "var(--text-primary)" }}
        >
          Iniciar sesión
        </h2>
        <p
          className="text-center mb-4"
          style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}
        >
          Accede a tus categorías y Linkers
        </p>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label fw-medium">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label fw-medium">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2 app-fade-in" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2 mt-2"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <p
          className="mt-4 mb-2 text-center"
          style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}
        >
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="text-primary fw-bold text-decoration-none">
            Regístrate aquí
          </Link>
        </p>

        <p className="mb-0 text-center" style={{ fontSize: "0.88rem" }}>
          <Tooltip title="Esta función llegará en próximas actualizaciones">
            <span style={{ cursor: "not-allowed", opacity: 0.65, color: "var(--text-muted)" }}>
              ¿Olvidaste tu contraseña?
            </span>
          </Tooltip>
        </p>
      </AppCard>
    </div>
  );
}
