import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ThemeToggle from "../../components/ui/ThemeToggle";
import PublicFooter from "../../components/ui/PublicFooter";
import "../../utils/public.css";

export default function TermsOfService() {
  useEffect(() => {
    document.title = "Linker | Términos de Uso";
  }, []);

  return (
    <div className="legal-page">
      <header className="landing-nav">
        <Link to="/" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1">
          <ArrowLeft size={15} />
          <span>Volver al inicio</span>
        </Link>
        <ThemeToggle placement="left" />
      </header>

      <main className="legal-container">
        <article className="legal-card">
          <h1>Términos y Condiciones de Uso</h1>
          <p className="legal-updated">Última actualización: Diciembre 2026</p>

          <section>
            <h2>1. Aceptación del servicio</h2>
            <p>
              Al registrarte o utilizar <strong>Linker</strong>, aceptas estos
              Términos de Uso. Linker es una herramienta para organizar,
              agrupar y compartir enlaces web propios o de terceros mediante
              murales compartibles.
            </p>
          </section>

          <section>
            <h2>2. Uso aceptable y contenido</h2>
            <p>
              Eres responsable de los enlaces, textos e imágenes que publiques o
              compartas en tus Linkers. Queda prohibido utilizar la plataforma
              para:
            </p>
            <ul>
              <li>
                Distribuir phishing, malware, estafas o enlaces maliciosos.
              </li>
              <li>
                Publicar contenido ilegal, difamatorio o que infrinja derechos
                de propiedad intelectual de terceros.
              </li>
              <li>
                Realizar abuso automatizado, scraping malicioso o intentos de
                vulnerar la seguridad de otras cuentas.
              </li>
            </ul>
            <p>
              Nos reservamos el derecho de deshabilitar Linkers o cuentas que
              incumplan estas normas.
            </p>
          </section>

          <section>
            <h2>3. Enlaces externos</h2>
            <p>
              Los Linkers redirigen a sitios web de terceros que no son
              operados ni controlados por Linker. No asumimos responsabilidad por
              el contenido, disponibilidad o prácticas de privacidad de dichos
              sitios externos.
            </p>
          </section>

          <section>
            <h2>4. Disponibilidad del servicio</h2>
            <p>
              Linker se ofrece &ldquo;tal cual&rdquo; y &ldquo;según
              disponibilidad&rdquo;, especialmente durante su etapa de acceso
              anticipado. Podemos actualizar, mejorar o modificar funcionalidades
              para garantizar la estabilidad y seguridad de la plataforma.
            </p>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
