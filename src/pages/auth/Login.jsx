import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";
import ThemeToggle from "../../components/ui/ThemeToggle";
import TurnstileWidget from "../../components/ui/TurnstileWidget";
import { getSafeRedirectPath } from "../../utils/quickCapture";

function mapLoginError(message = "") {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) {
    return "Correo electrónico o contraseña incorrectos.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Debes confirmar tu correo electrónico antes de iniciar sesión.";
  }
  if (normalized.includes("captcha")) {
    return "Verifica la validación de seguridad e intenta nuevamente.";
  }
  if (normalized.includes("too many requests") || normalized.includes("rate limit")) {
    return "Demasiados intentos. Espera unos minutos e intenta nuevamente.";
  }
  if (normalized.includes("network") || normalized.includes("fetch")) {
    return "Error de conexión. Verifica tu internet e intenta de nuevo.";
  }
  return "No se pudo iniciar sesión. Verifica tus datos e intenta nuevamente.";
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = getSafeRedirectPath(searchParams.get("redirect"));
  const turnstileEnabled = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

  useEffect(() => {
    document.title = "Linker | Iniciar sesión";
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setError("Completa la verificación de seguridad antes de continuar.");
      return;
    }

    setLoading(true);
    setError(null);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
      ...(turnstileToken ? { options: { captchaToken: turnstileToken } } : {}),
    });

    if (authError) {
      setError(mapLoginError(authError.message));
      setTurnstileReset((n) => n + 1);
      setLoading(false);
      return;
    }

    navigate(redirectPath, { replace: true });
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
          Iniciar sesión
        </h1>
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
              disabled={loading}
              maxLength={120}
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
              disabled={loading}
              maxLength={128}
              required
            />
          </div>

          <TurnstileWidget
            action="login"
            theme={theme}
            resetSignal={turnstileReset}
            onTokenChange={setTurnstileToken}
          />

          {error && (
            <div className="alert alert-danger py-2 app-fade-in" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2 mt-2"
            style={{ minHeight: "44px" }}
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
          <Link
            to="/register"
            className="fw-bold text-decoration-none"
            style={{ color: "var(--accent-primary)" }}
          >
            Regístrate aquí
          </Link>
        </p>

        <p className="mb-0 text-center" style={{ fontSize: "0.88rem" }}>
          <Link
            to="/forgotpassword"
            className="text-decoration-none fw-medium"
            style={{ color: "var(--accent-primary)" }}
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
      </AppCard>
      <PublicFooter compact />
    </div>
  );
}
