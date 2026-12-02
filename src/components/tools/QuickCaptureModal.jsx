import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Copy, Download, Puzzle } from "lucide-react";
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
      <div className="d-flex flex-column gap-3">
        <p className="small mb-1">
          La <strong>Captura rápida</strong> te permite guardar cualquier página web en tus categorías o Linkers con un solo clic. Elige cualquiera de estas <strong>2 formas de usarla</strong>:
        </p>

        <div>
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

        <hr className="my-1" />

        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <Puzzle size={16} />
            <h6 className="mb-0 fw-bold">Opción B: Extensión Web (Chrome / Brave / Edge)</h6>
          </div>
          <p className="small text-muted mb-2">
            Descarga la extensión oficial de Linker e instálala en segundos en tu navegador:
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
