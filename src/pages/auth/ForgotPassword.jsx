import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import ThemeToggle from "../../components/ui/ThemeToggle";

function mapRecoveryError(message = "") {
  const normalized = message.toLowerCase();
  if (normalized.includes("rate limit") || normalized.includes("too many requests") || normalized.includes("seconds")) {
    return "Por seguridad, espera unos momentos antes de solicitar otro correo.";
  }
  if (normalized.includes("invalid email")) {
    return "Ingresa un correo electrónico válido.";
  }
  if (normalized.includes("network") || normalized.includes("fetch")) {
    return "Error de conexión. Verifica tu internet e intenta nuevamente.";
  }
  return "No se pudo enviar el correo de recuperación. Intenta nuevamente.";
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    document.title = "Linker | Recuperar contraseña";
  }, []);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Ingresa tu correo electrónico.");
      return;
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      trimmedEmail,
      {
        redirectTo: `${window.location.origin}/resetpassword`,
      }
    );

    if (resetError) {
      setError(mapRecoveryError(resetError.message));
    } else {
      setMessage(
        "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña."
      );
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
          Recuperar contraseña
        </h2>
        <p
          className="text-center mb-4"
          style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}
        >
          Ingresa tu correo y te enviaremos un enlace para restablecer tu
          contraseña.
        </p>

        <form onSubmit={handleForgotPassword}>
          <div className="mb-3">
            <label htmlFor="forgot-email" className="form-label fw-medium">
              Correo electrónico
            </label>
            <input
              id="forgot-email"
              type="email"
              className="form-control"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2 app-fade-in" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="alert alert-success py-2 app-fade-in" role="status">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2 mt-2"
            disabled={loading}
          >
            {loading ? "Enviando..." : "Enviar enlace"}
          </button>
        </form>

        <p
          className="mt-4 mb-0 text-center"
          style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}
        >
          <Link to="/login" className="text-primary fw-bold text-decoration-none">
            Volver a iniciar sesión
          </Link>
        </p>
      </AppCard>
    </div>
  );
}
