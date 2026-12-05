import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ThemeToggle from "../../components/ui/ThemeToggle";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromRegister = searchParams.get("from") === "register";

  useEffect(() => {
    document.title = "Linker | Política de Privacidad";
  }, []);

  const handleBack = () => {
    if (fromRegister) {
      navigate("/register");
      return;
    }
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }
    navigate("/");
  };

  return (
    <div className="legal-page">
      <header className="landing-nav">
        <button
          type="button"
          onClick={handleBack}
          className="landing-btn landing-btn-secondary"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{fromRegister ? "Volver al registro" : "Volver al inicio"}</span>
        </button>
        <ThemeToggle placement="left" />
      </header>

      <main className="legal-container">
        <article className="legal-card">
          <h1>Política de Privacidad</h1>
          <p className="legal-updated">Última actualización: Diciembre 2026</p>

          <section>
            <h2>1. Información que recopilamos</h2>
            <p>
              Para operar Linker almacenamos únicamente los datos necesarios para
              tu cuenta y el funcionamiento del servicio:
            </p>
            <ul>
              <li>
                <strong>Datos de cuenta:</strong> correo electrónico y
                credenciales gestionadas mediante Supabase Auth.
              </li>
              <li>
                <strong>Perfil opcional:</strong> nombre, apellido, teléfono y
                foto de perfil que decidas cargar.
              </li>
              <li>
                <strong>Contenido creado:</strong> categorías, enlaces,
                descripciones, metadatos de vista previa, Linkers y
                configuraciones de colaboración.
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Visibilidad de Linkers públicos y privados</h2>
            <p>
              Los Linkers marcados como <strong>públicos</strong> (<code>/l/:slug</code>)
              pueden ser visualizados por cualquier persona que tenga el enlace o
              el código QR, mostrando el nombre y foto del creador y de sus
              colaboradores. Si proteges un Linker con PIN/contraseña o
              vigencia temporal, el servidor valida el acceso antes de entregar
              los enlaces.
            </p>
          </section>

          <section>
            <h2>3. Almacenamiento local y cookies</h2>
            <p>
              Linker utiliza almacenamiento local del navegador (<code>localStorage</code>)
              exclusivamente para mantener tu sesión autenticada y recordar tus
              preferencias de interfaz (como tema claro/oscuro o vista
              preferida). No utilizamos cookies publicitarias ni vendemos tus
              datos a terceros.
            </p>
          </section>

          <section>
            <h2>4. Seguridad y control de tus datos</h2>
            <p>
              Todas las tablas cuentan con políticas de seguridad a nivel de
              fila (RLS) en PostgreSQL (Supabase). Puedes editar o eliminar tus
              enlaces, categorías, Linkers y colaboraciones en cualquier momento
              desde la aplicación.
            </p>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
