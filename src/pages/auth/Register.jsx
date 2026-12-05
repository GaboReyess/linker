import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import AppCard from "../../components/ui/AppCard";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";
import ThemeToggle from "../../components/ui/ThemeToggle";
import TurnstileWidget from "../../components/ui/TurnstileWidget";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapRegisterError(message = "") {
  const normalized = message.toLowerCase();
  if (normalized.includes("user already registered")) {
    return "Ya existe una cuenta registrada con este correo electrónico.";
  }
  if (normalized.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (normalized.includes("invalid email")) {
    return "Ingresa un correo electrónico válido.";
  }
  if (normalized.includes("captcha")) {
    return "Verifica la validación de seguridad e intenta nuevamente.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Demasiados intentos. Espera unos minutos e intenta nuevamente.";
  }
  return "No se pudo completar el registro. Intenta nuevamente.";
}

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    lastname: "",
    phone_number: "",
  });
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const { theme } = useTheme();
  const navigate = useNavigate();
  const turnstileEnabled = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

  useEffect(() => {
    document.title = "Linker | Registro";
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading || completed) return;

    if (!acceptedPolicies) {
      setError(
        "Debes aceptar los Términos de uso y la Política de Privacidad para crear tu cuenta."
      );
      return;
    }

    const trimmedEmail = form.email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (form.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setError("Completa la verificación de seguridad antes de continuar.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error: signUpError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password: form.password,
      ...(turnstileToken ? { options: { captchaToken: turnstileToken } } : {}),
    });

    if (signUpError) {
      setError(mapRegisterError(signUpError.message));
      setTurnstileReset((n) => n + 1);
      setLoading(false);
      return;
    }

    const { data: loginData, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: form.password,
      });

    if (loginError || !loginData.session?.user) {
      setError(
        "Cuenta creada. Si tu correo requiere verificación, confírmalo e inicia sesión."
      );
      setLoading(false);
      return;
    }

    const userId = loginData.session.user.id;
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      name: form.name.trim().slice(0, 60),
      lastname: form.lastname.trim().slice(0, 60),
      phone_number: form.phone_number.trim().slice(0, 25),
    });

    if (profileError) {
      setError(
        "Cuenta creada, pero no pudimos guardar los datos de tu perfil. Puedes completarlos desde Mi Perfil."
      );
      setLoading(false);
      return;
    }

    setCompleted(true);
    setLoading(false);
    setSuccess("Registro confirmado. Redirigiendo a Mis Categorías...");
    setTimeout(() => navigate("/categories", { replace: true }), 1400);
  };

  const isBusy = loading || completed;

  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center px-3 py-4"
      style={{ minHeight: "calc(100vh - 32px)" }}
    >
      <AppCard
        className="p-4 p-sm-5"
        style={{ maxWidth: "480px", width: "100%", position: "relative" }}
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
          Crear cuenta
        </h1>
        <p
          className="text-center mb-4"
          style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}
        >
          Empieza a organizar y compartir tus enlaces
        </p>

        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label fw-medium">
              Correo electrónico *
            </label>
            <input
              id="email"
              type="email"
              name="email"
              className="form-control"
              placeholder="tu@correo.com"
              value={form.email}
              onChange={handleChange}
              disabled={isBusy}
              maxLength={120}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label fw-medium">
              Contraseña *
            </label>
            <input
              id="password"
              type="password"
              name="password"
              className="form-control"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              disabled={isBusy}
              minLength={6}
              maxLength={128}
              required
            />
          </div>

          <hr className="my-3" style={{ borderColor: "var(--border-subtle)" }} />

          <div className="row g-2 mb-3">
            <div className="col-sm-6">
              <label htmlFor="name" className="form-label fw-medium">
                Nombre
              </label>
              <input
                id="name"
                type="text"
                name="name"
                className="form-control"
                value={form.name}
                onChange={handleChange}
                disabled={isBusy}
                maxLength={60}
              />
            </div>
            <div className="col-sm-6">
              <label htmlFor="lastname" className="form-label fw-medium">
                Apellido
              </label>
              <input
                id="lastname"
                type="text"
                name="lastname"
                className="form-control"
                value={form.lastname}
                onChange={handleChange}
                disabled={isBusy}
                maxLength={60}
              />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="phone_number" className="form-label fw-medium">
              Teléfono
            </label>
            <input
              id="phone_number"
              type="text"
              name="phone_number"
              className="form-control"
              value={form.phone_number}
              onChange={handleChange}
              disabled={isBusy}
              maxLength={25}
            />
          </div>

          <div className="form-check d-flex align-items-start gap-2 mb-3 py-1">
            <input
              id="accept-policies"
              type="checkbox"
              className="form-check-input mt-1 flex-shrink-0"
              style={{ width: "18px", height: "18px", cursor: "pointer" }}
              checked={acceptedPolicies}
              onChange={(e) => {
                setAcceptedPolicies(e.target.checked);
                if (e.target.checked && error) setError(null);
              }}
              disabled={isBusy}
              required
            />
            <label
              htmlFor="accept-policies"
              className="form-check-label"
              style={{
                fontSize: "0.86rem",
                lineHeight: 1.45,
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              He leído y acepto los{" "}
              <Link
                to="/terms?from=register"
                target="_blank"
                rel="noopener noreferrer"
                className="fw-semibold text-decoration-underline"
                style={{ color: "var(--accent-primary)" }}
              >
                Términos de uso
              </Link>{" "}
              y la{" "}
              <Link
                to="/privacy?from=register"
                target="_blank"
                rel="noopener noreferrer"
                className="fw-semibold text-decoration-underline"
                style={{ color: "var(--accent-primary)" }}
              >
                Política de Privacidad
              </Link>
              . *
            </label>
          </div>

          <TurnstileWidget
            action="signup"
            theme={theme}
            resetSignal={turnstileReset}
            onTokenChange={setTurnstileToken}
          />

          {error && (
            <div className="alert alert-danger py-2 app-fade-in" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="alert alert-success py-2 app-fade-in" role="status">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2 mt-2"
            style={{ minHeight: "44px" }}
            disabled={isBusy}
          >
            {loading ? "Registrando..." : completed ? "Registro confirmado" : "Registrarse"}
          </button>
        </form>

        <p
          className="mt-4 mb-0 text-center"
          style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}
        >
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="fw-bold text-decoration-none"
            style={{ color: "var(--accent-primary)" }}
          >
            Inicia sesión
          </Link>
        </p>
      </AppCard>
      <PublicFooter compact />
    </div>
  );
}
