import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeProvider";

export default function PublicFooter({ compact = false }) {
  const { theme } = useTheme();
  const year = new Date().getFullYear();

  return (
    <footer
      className={`public-footer ${compact ? "public-footer--compact" : ""}`}
    >
      <div className="public-footer-inner">
        <Link to="/" className="public-footer-brand">
          <img
            src={
              theme === "dark"
                ? "/icons/Linker-icon-dark.png"
                : "/icons/Linker-icon-light.png"
            }
            alt="Linker"
            width="20"
            height="20"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <span>Linker</span>
          <span className="public-footer-year">© {year}</span>
        </Link>

        <nav
          className="public-footer-links"
          aria-label="Enlaces legales y generales"
        >
          <Link to="/terms">Términos de uso</Link>
          <Link to="/privacy">Privacidad</Link>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/register">Crear cuenta</Link>
        </nav>
      </div>
    </footer>
  );
}
