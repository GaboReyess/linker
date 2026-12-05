import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";
import ThemeToggle from "../../components/ui/ThemeToggle";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingLink, setCheckingLink] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    document.title = "Linker | Restablecer contraseña";

    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasValidSession(true);
        setCheckingLink(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data?.session) {
        setHasValidSession(true);
        setCheckingLink(false);
      }
    });

    // Give Supabase a short window to exchange PKCE/hash recovery tokens on mount
    const fallbackTimer = setTimeout(() => {
      if (active) {
        setCheckingLink(false);
      }
    }, 1200);

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
      listener?.subscription.unsubscribe();
    };
  }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (loading) return;

    setMessage(null);
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData?.session) {
      setError("Tu enlace de recuperación expiró. Solicita uno nuevo.");
      setHasValidSession(false);
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError("No se pudo actualizar la contraseña. Intenta con una diferente.");
      setLoading(false);
      return;
    }

    setMessage("Contraseña actualizada correctamente. Redirigiendo...");
    setLoading(false);
    setTimeout(() => {
      navigate("/categories", { replace: true });
    }, 1400);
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
          Restablecer contraseña
        </h1>

        {checkingLink ? (
          <div className="text-center py-4">
            <div className="spinner-border spinner-border-sm mb-2" role="status" />
            <p className="mb-0" style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              Validando enlace de recuperación...
            </p>
          </div>
        ) : !hasValidSession ? (
          <div className="text-center mt-3 app-fade-in">
            <div className="alert alert-warning py-2" role="alert">
              El enlace de recuperación es inválido o ha expirado.
            </div>
            <Link
              to="/forgotpassword"
              className="btn btn-primary w-100 fw-bold py-2 mt-2 d-inline-flex align-items-center justify-content-center"
              style={{ minHeight: "44px" }}
            >
              Solicitar nuevo enlace
            </Link>
          </div>
        ) : (
          <>
            <p
              className="text-center mb-4"
              style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}
            >
              Ingresa y confirma tu nueva contraseña.
            </p>

            <form onSubmit={handleResetPassword}>
              <div className="mb-3">
                <label htmlFor="new-password" className="form-label fw-medium">
                  Nueva contraseña
                </label>
                <input
                  id="new-password"
                  type="password"
                  className="form-control"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="confirm-password" className="form-label fw-medium">
                  Confirmar nueva contraseña
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  className="form-control"
                  placeholder="Repite la contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                style={{ minHeight: "44px" }}
                disabled={loading}
              >
                {loading ? "Actualizando..." : "Actualizar contraseña"}
              </button>
            </form>
          </>
        )}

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
