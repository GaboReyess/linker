import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Copy, Download, Puzzle } from "lucide-react";
import AppModal from "../ui/AppModal";
import UserAvatar from "../ui/UserAvatar";
import { useTheme } from "../../context/ThemeProvider";
import { useProfile } from "../../context/profileContext";
import { buildBookmarkletHref } from "../../utils/quickCapture";

export default function QuickCaptureModal({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const [copied, setCopied] = useState(false);
  const bookmarkletRef = useRef(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const bookmarkletHref = buildBookmarkletHref(origin);

  const logoSrc =
    theme === "dark"
      ? "/icons/Linker-icon-dark.png"
      : "/icons/Linker-icon-light.png";

  const profileName = profile
    ? [profile.name, profile.lastname].filter(Boolean).join(" ") || "Tu cuenta"
    : "Tu cuenta";

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      return;
    }
    if (bookmarkletRef.current) {
      bookmarkletRef.current.setAttribute("href", bookmarkletHref);
    }
  }, [isOpen, bookmarkletHref]);

  const handleCopy = () => {
    navigator.clipboard.writeText(bookmarkletHref).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="Captura rápida"
      maxWidth={560}
    >
      <div className="d-flex flex-column gap-3">
        <p className="small mb-0">
          La <strong>Captura rápida</strong> te permite guardar cualquier página web en tus categorías o Linkers con un solo clic. Elige cualquiera de estas <strong>2 formas de usarla</strong>:
        </p>

        <div
          className="rounded-3 p-3"
          style={{
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-page)",
          }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <Bookmark size={16} />
            <h6 className="mb-0 fw-bold">Opción A: Bookmarklet de 1 clic</h6>
          </div>
          <p className="small text-muted mb-2">
            Sin instalar nada: arrastra este botón a tu barra de marcadores. Al pulsarlo en cualquier sitio web, abrirá Linker con la URL y título listos para guardar.
          </p>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <a
              ref={bookmarkletRef}
              href="#bookmarklet"
              onClick={(e) => e.preventDefault()}
              className="btn btn-sm btn-primary"
              title="Arrastra este enlace a tu barra de marcadores"
            >
              + Guardar en Linker
            </a>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={handleCopy}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "¡Copiado!" : "Copiar código"}</span>
            </button>
          </div>
        </div>

        <div
          className="rounded-3 p-3"
          style={{
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-page)",
          }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <img
                src={logoSrc}
                alt="Linker"
                style={{ width: 22, height: 22, objectFit: "contain" }}
              />
              <h6 className="mb-0 fw-bold d-flex align-items-center gap-1">
                <span>Opción B: Extensión Web</span>
                <Puzzle size={14} className="opacity-75" aria-hidden="true" />
              </h6>
            </div>

            <div
              className="d-flex align-items-center gap-2 px-2 py-1 rounded-pill"
              style={{
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
              }}
              title="Se conectará con tu sesión actual"
            >
              <UserAvatar src={profile?.photo_url} alt={profileName} size={22} />
              <span className="small fw-medium">{profileName}</span>
            </div>
          </div>

          <p className="small text-muted mb-2">
            Descarga la extensión oficial de Linker para Chrome, Brave o Edge e instálala en segundos:
          </p>

          <a
            href="/downloads/linker-extension.zip"
            download="linker-extension.zip"
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-2 mb-2"
          >
            <Download size={14} />
            <span>Descargar extensión (.zip)</span>
          </a>

          <ol className="small ps-3 mb-0 d-flex flex-column gap-1 text-muted">
            <li>Descomprime el archivo <code>linker-extension.zip</code> en una carpeta.</li>
            <li>
              Abre <code>chrome://extensions</code> (o <code>brave://extensions</code>) y activa <strong>Modo de desarrollador</strong>.
            </li>
            <li>
              Haz clic en <strong>Cargar descomprimida</strong> y selecciona la carpeta descomprimida.
            </li>
          </ol>
        </div>
      </div>
    </AppModal>
  );
}
