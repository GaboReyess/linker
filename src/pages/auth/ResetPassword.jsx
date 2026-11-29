import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import ThemeToggle from "../../components/ui/ThemeToggle";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    document.title = "Linker | Restablecer contraseña";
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

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) {
      setError("Error al obtener la sesión. Intenta de nuevo.");
      setLoading(false);
      return;
    }

    if (!sessionData?.session) {
      setError("No hay sesión activa.");
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage("Contraseña actualizada correctamente. Redirigiendo...");
      setTimeout(() => {
        navigate("/categories");
      }, 1500);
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
          Restablecer contraseña
        </h2>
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
            {loading ? "Actualizando..." : "Actualizar contraseña"}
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
