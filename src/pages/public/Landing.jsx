import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ExternalLink,
  KeyRound,
  Layers,
  Lock,
  QrCode,
  ShieldCheck,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { useTheme } from "../../context/ThemeProvider";
import ThemeToggle from "../../components/ui/ThemeToggle";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";

const PREVIEW_MODES = [
  {
    id: "public",
    label: "Mural público",
    slug: "linker.app/m/recursos-ui",
    status: "Sincronización en vivo",
    title: "Recursos de Diseño UI",
    description: "Guías, componentes y referencias actualizadas del equipo",
    badge: "Público",
    featured: "Guía del Sistema de Diseño",
    links: [
      { label: "Documentación de componentes", tag: "Categoría" },
      { label: "Tokens y accesibilidad WCAG", tag: "Enlace" },
    ],
  },
  {
    id: "pin",
    label: "Con PIN",
    slug: "linker.app/m/lanzamiento-q4",
    status: "Vigente hasta 30 nov",
    title: "Kit de Lanzamiento Q4",
    description: "Material de prensa y activos protegidos con PIN de 4 dígitos",
    badge: "PIN requerido",
    featured: "Carpeta de prensa y capturas",
    links: [
      { label: "Notas de versión y roadmap", tag: "Privado" },
      { label: "Logos vectoriales en SVG", tag: "Activo" },
    ],
  },
  {
    id: "team",
    label: "Equipo RBAC",
    slug: "linker.app/m/onboarding-dev",
    status: "3 colaboradores activos",
    title: "Onboarding Ingeniería",
    description: "Accesos compartidos con roles de editor y lector por persona",
    badge: "Solo equipo",
    featured: "Arquitectura y variables de entorno",
    links: [
      { label: "Guía de despliegue y CI", tag: "Editor" },
      { label: "Tablero de incidencias", tag: "Lector" },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Guarda y ordena al instante",
    description:
      "Importa tus marcadores HTML o captura cualquier enlace en segundos con Ctrl+K dentro de categorías claras.",
  },
  {
    step: "02",
    title: "Arma murales vivos",
    description:
      "Conecta categorías completas para que se actualicen solas o combina tarjetas destacadas, notas y botones.",
  },
  {
    step: "03",
    title: "Comparte con reglas reales",
    description:
      "Publica un enlace corto o código QR, limita el acceso con PIN o fecha de expiración e invita con permisos.",
  },
];

const FEATURES = [
  {
    icon: Layers,
    tag: "Sincronización y bloques",
    title: "Linkers dinámicos y bloques ricos",
    description:
      "Conecta tus categorías en tiempo real o construye murales a medida con tarjetas destacadas, separadores, notas y enlaces de contacto.",
  },
  {
    icon: Lock,
    tag: "PIN y vigencia",
    title: "Privacidad y control temporal",
    description:
      "Protege cualquier Linker con PIN o contraseña y define fechas de inicio o expiración automática para eventos y campañas.",
  },
  {
    icon: Users,
    tag: "Permisos por rol",
    title: "Colaboración granular (RBAC)",
    description:
      "Invita colaboradores por correo o enlace de un solo uso asignando permisos específicos de lectura o edición por persona.",
  },
  {
    icon: QrCode,
    tag: "PNG, SVG y Ctrl+K",
    title: "Códigos QR y captura rápida",
    description:
      "Descarga códigos QR listos para imprimir en PNG o SVG, importa marcadores existentes y guarda enlaces sin perder el foco.",
  },
];

export default function Landing() {
  const { theme } = useTheme();
  const [activeModeId, setActiveModeId] = useState("public");

  const activeMode =
    PREVIEW_MODES.find((mode) => mode.id === activeModeId) || PREVIEW_MODES[0];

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

        <nav className="landing-nav-actions" aria-label="Navegación principal">
          <ThemeToggle placement="left" />
          <Link to="/login" className="landing-btn landing-btn-ghost">
            Iniciar sesión
          </Link>
          <Link to="/register" className="landing-btn landing-btn-primary">
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow">
              <span className="landing-eyebrow-dot" aria-hidden="true" />
              <span>Gestor de enlaces y murales compartidos</span>
            </div>

            <h1 className="landing-title">
              Organiza tus enlaces.
              <span className="landing-title-subline">
                Compártelos en murales vivos.
              </span>
            </h1>

            <p className="landing-subtitle">
              Agrupa tus links por categorías, publícalos en Linkers públicos o
              protegidos con PIN, genera códigos QR y colabora con tu equipo en
              un mismo espacio.
            </p>

            <div className="landing-cta-group">
              <Link
                to="/register"
                className="landing-btn landing-btn-primary landing-btn-lg"
              >
                <span>Comenzar gratis</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="landing-btn landing-btn-secondary landing-btn-lg"
              >
                Ya tengo cuenta
              </Link>
            </div>

            <ul className="landing-assurance" aria-label="Ventajas iniciales">
              <li>
                <Check size={15} aria-hidden="true" />
                <span>Gratis para empezar</span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>Importa marcadores en segundos</span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>Control de privacidad por enlace</span>
              </li>
            </ul>
          </div>

          <div className="landing-preview-wrap">
            <div
              className="landing-preview-shell"
              role="region"
              aria-label="Vista previa interactiva de un mural Linker"
            >
              <div className="landing-preview-tabs" role="tablist" aria-label="Modos de Linker">
                {PREVIEW_MODES.map((mode) => {
                  const isActive = mode.id === activeMode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`landing-preview-tab ${isActive ? "is-active" : ""}`}
                      onClick={() => setActiveModeId(mode.id)}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <div className="landing-preview-card">
                <div className="landing-preview-topbar">
                  <span className="landing-preview-slug">{activeMode.slug}</span>
                  <span className="landing-preview-pill">
                    {activeMode.id === "pin" && (
                      <KeyRound size={12} aria-hidden="true" />
                    )}
                    {activeMode.id === "team" && (
                      <ShieldCheck size={12} aria-hidden="true" />
                    )}
                    <span>{activeMode.badge}</span>
                  </span>
                </div>

                <div className="landing-preview-header">
                  <div className="landing-preview-title">{activeMode.title}</div>
                  <div className="landing-preview-desc">
                    {activeMode.description}
                  </div>
                </div>

                <div className="landing-preview-blocks">
                  <div className="landing-preview-featured">
                    <span className="landing-preview-item-label">
                      <Star size={14} aria-hidden="true" />
                      <span>{activeMode.featured}</span>
                    </span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </div>

                  {activeMode.links.map((item) => (
                    <div key={item.label} className="landing-preview-link">
                      <span className="landing-preview-item-label">
                        <span>{item.label}</span>
                      </span>
                      <span className="landing-preview-link-right">
                        <span className="landing-preview-tag">{item.tag}</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="landing-preview-footer">
                  <span className="landing-preview-status">
                    <Zap size={13} aria-hidden="true" />
                    <span>{activeMode.status}</span>
                  </span>
                  <span className="landing-preview-shortcuts">
                    <kbd>Ctrl+K</kbd>
                    <span>QR listo</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-workflow" aria-label="Cómo funciona">
          <div className="landing-section-head">
            <h2>De marcadores dispersos a un enlace listo para compartir</h2>
            <p>
              Un flujo directo para capturar, organizar y publicar recursos sin
              fricción.
            </p>
          </div>

          <div className="landing-workflow-grid">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="landing-workflow-step">
                <span className="landing-step-num">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-features" aria-label="Funcionalidades">
          <div className="landing-section-head">
            <h2>Todo lo que necesitas para ordenar y compartir enlaces</h2>
            <p>
              Diseñado para creadores, desarrolladores y equipos que comparten
              recursos todos los días.
            </p>
          </div>

          <div className="landing-features-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="landing-feature-card">
                  <div className="landing-feature-top">
                    <div className="landing-feature-icon">
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <span className="landing-feature-tag">{feat.tag}</span>
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="landing-bottom-cta">
          <div className="landing-bottom-cta-copy">
            <h2>Crea tu primer Linker en menos de un minuto</h2>
            <p>
              Regístrate gratis, organiza tus enlaces por categorías y
              compártelos con un link corto o código QR.
            </p>
          </div>
          <div className="landing-bottom-cta-actions">
            <Link
              to="/register"
              className="landing-btn landing-btn-primary landing-btn-lg"
            >
              <span>Crear mi cuenta gratis</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="landing-btn landing-btn-secondary landing-btn-lg"
            >
              Iniciar sesión
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
