import { Link } from "react-router-dom";
import {
  ArrowRight,
  ExternalLink,
  Layers,
  Lock,
  QrCode,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { useTheme } from "../../context/ThemeProvider";
import ThemeToggle from "../../components/ui/ThemeToggle";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";

const FEATURES = [
  {
    icon: Layers,
    title: "Linkers dinámicos y bloques ricos",
    description:
      "Conecta tus categorías en tiempo real o arma murales con tarjetas destacadas, separadores, notas y botones de contacto.",
  },
  {
    icon: Lock,
    title: "Privacidad y vigencia temporal",
    description:
      "Protege tus Linkers con PIN o contraseña y define fechas de inicio o expiración para campañas y eventos.",
  },
  {
    icon: Users,
    title: "Colaboración con permisos (RBAC)",
    description:
      "Invita colaboradores por correo o enlace de un solo uso con roles y permisos granulares por persona.",
  },
  {
    icon: QrCode,
    title: "Códigos QR y captura rápida",
    description:
      "Genera códigos QR en PNG/SVG, importa marcadores y guarda enlaces al instante con Ctrl+K o la extensión.",
  },
];

export default function Landing() {
  const { theme } = useTheme();

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <img
            src={
              theme === "dark"
                ? "/icons/Linker-icon-dark.png"
                : "/icons/Linker-icon-light.png"
            }
            alt="Linker"
            width="28"
            height="28"
          />
          <span>Linker</span>
        </Link>

        <div className="landing-nav-actions">
          <ThemeToggle placement="left" />
          <Link to="/login" className="btn btn-outline-secondary btn-sm px-3">
            Iniciar sesión
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm px-3">
            Crear cuenta
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <span className="landing-badge">
              <Sparkles size={14} aria-hidden="true" />
              <span>Acceso anticipado · Gratis</span>
            </span>

            <h1 className="landing-title">
              Organiza tus enlaces.{" "}
              <span className="landing-title-accent">
                Compártelos con estilo.
              </span>
            </h1>

            <p className="landing-subtitle">
              Guarda tus links por categorías, construye murales públicos o
              protegidos con PIN, genera códigos QR y colabora con tu equipo en
              un solo lugar.
            </p>

            <div className="landing-cta-group">
              <Link
                to="/register"
                className="btn btn-primary btn-lg px-4 d-inline-flex align-items-center gap-2"
              >
                <span>Comenzar gratis</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="btn btn-outline-secondary btn-lg px-4"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>

          <div className="landing-preview-wrap" aria-hidden="true">
            <div className="landing-preview-card">
              <div className="landing-preview-glow" />
              <div className="landing-preview-header">
                <div className="landing-preview-title">Recursos de Diseño</div>
                <div className="landing-preview-desc">
                  Herramientas, guías y referencias del equipo
                </div>
              </div>

              <div className="landing-preview-blocks">
                <div className="landing-preview-featured">
                  <span>★ Guía de Sistema de Diseño</span>
                  <ExternalLink size={13} />
                </div>
                <div className="landing-preview-link">
                  <span>Documentación UI</span>
                  <ExternalLink size={13} />
                </div>
                <div className="landing-preview-link">
                  <span>Repositorio en GitHub</span>
                  <ExternalLink size={13} />
                </div>
                <div className="landing-preview-meta">
                  <span>
                    <Zap size={12} /> Sincronización dinámica activa
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" aria-label="Funcionalidades">
          <div className="landing-section-head">
            <h2>Todo lo que necesitas para ordenar y compartir enlaces</h2>
            <p>
              Pensado para creadores, equipos y proyectos que comparten
              recursos todos los días.
            </p>
          </div>

          <div className="landing-features-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="landing-feature-card">
                  <div className="landing-feature-icon">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="landing-bottom-cta">
          <h2>Crea tu primer Linker en menos de un minuto</h2>
          <p>
            Regístrate gratis, organiza tus enlaces y compártelos con un link
            amigable o código QR.
          </p>
          <Link to="/register" className="btn btn-primary px-4 py-2 fw-semibold">
            Crear mi cuenta gratis
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
