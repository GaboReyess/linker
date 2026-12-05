import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";
import ThemeToggle from "../../components/ui/ThemeToggle";
import TurnstileWidget from "../../components/ui/TurnstileWidget";

function mapRecoveryError(message = "") {
  const normalized = message.toLowerCase();
  if (normalized.includes("rate limit") || normalized.includes("too many requests") || normalized.includes("seconds")) {
    return "Por seguridad, espera unos momentos antes de solicitar otro correo.";
  }
  if (normalized.includes("invalid email")) {
    return "Ingresa un correo electrónico válido.";
  }
  if (normalized.includes("captcha")) {
    return "Verifica la validación de seguridad e intenta nuevamente.";
  }
  if (normalized.includes("network") || normalized.includes("fetch")) {
    return "Error de conexión. Verifica tu internet e intenta nuevamente.";
  }
  return "No se pudo enviar el correo de recuperación. Intenta nuevamente.";
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const turnstileEnabled = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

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

    if (turnstileEnabled && !turnstileToken) {
      setError("Completa la verificación de seguridad antes de continuar.");
      return;
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      trimmedEmail,
      {
        redirectTo: `${window.location.origin}/resetpassword`,
        ...(turnstileToken ? { captchaToken: turnstileToken } : {}),
      }
    );

    if (resetError) {
      setError(mapRecoveryError(resetError.message));
    } else {
      setMessage(
        "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña."
      );
    }

    setTurnstileReset((n) => n + 1);
    setLoading(false);
  };

  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center px-3 py-4"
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

        <h1
          className="mb-1 text-center fw-bold"
          style={{
            fontSize: "1.5rem",
            letterSpacing: "-0.02em",
            color: "var(--text-primary)",
          }}
        >
          Recuperar contraseña
        </h1>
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
              maxLength={120}
              required
            />
          </div>

          <TurnstileWidget
            action="forgot-password"
            theme={theme}
            resetSignal={turnstileReset}
            onTokenChange={setTurnstileToken}
          />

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
            style={{ minHeight: "44px" }}
            disabled={loading}
          >
            {loading ? "Enviando..." : "Enviar enlace"}
          </button>
        </form>

        <p
          className="mt-4 mb-0 text-center"
          style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}
        >
          <Link
            to="/login"
            className="fw-bold text-decoration-none"
            style={{ color: "var(--accent-primary)" }}
          >
            Volver a iniciar sesión
          </Link>
        </p>
      </AppCard>
      <PublicFooter compact />
    </div>
  );
}
