import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Copy, Puzzle } from "lucide-react";
import AppModal from "../ui/AppModal";
import { buildBookmarkletHref } from "../../utils/quickCapture";

export default function QuickCaptureModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const bookmarkletRef = useRef(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const bookmarkletHref = buildBookmarkletHref(origin);

  useEffect(() => {
    if (isOpen && bookmarkletRef.current) {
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
      maxWidth={540}
    >
      <div className="d-flex flex-column gap-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <Bookmark size={16} />
            <h6 className="mb-0 fw-bold">1. Bookmarklet de 1 clic</h6>
          </div>
          <p className="small text-muted mb-2">
            Arrastra este botón a tu barra de marcadores. Al hacer clic desde cualquier sitio web, abrirá Linker con la URL y título listos para guardar.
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

        <hr className="my-0" />

        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <Puzzle size={16} />
            <h6 className="mb-0 fw-bold">2. Extensión Web (Manifest V3)</h6>
          </div>
          <p className="small text-muted mb-2">
            Para instalar el popup en Chrome, Brave o Edge en modo desarrollador:
          </p>
          <ol className="small ps-3 mb-0 d-flex flex-column gap-1">
            <li>
              Abre <code>chrome://extensions</code> y activa el <strong>Modo de desarrollador</strong>.
            </li>
            <li>
              Haz clic en <strong>Cargar descomprimida</strong> y selecciona la carpeta <code>codebase/extension</code>.
            </li>
            <li>
              Fija <strong>Linker — Captura Rápida</strong> en tu barra para guardar la pestaña activa en 1 clic.
            </li>
          </ol>
        </div>
      </div>
    </AppModal>
  );
}
