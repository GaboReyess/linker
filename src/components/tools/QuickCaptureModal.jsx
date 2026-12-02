import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Copy } from "lucide-react";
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
      maxWidth={480}
    >
      <div className="d-flex flex-column gap-3">
        <div className="d-flex align-items-center gap-2">
          <Bookmark size={16} />
          <h6 className="mb-0 fw-bold">Bookmarklet de 1 clic</h6>
        </div>
        <p className="small text-muted mb-0">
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
    </AppModal>
  );
}
