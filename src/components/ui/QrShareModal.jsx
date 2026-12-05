import { useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import AppModal from "./AppModal";
import {
  generateQrPngDataUrl,
  generateQrSvg,
  sanitizeFileName,
} from "../../utils/qrUtils";

const PRESET_COLORS = ["#111827", "#4F46E5", "#059669", "#DC2626"];

export default function QrShareModal({
  isOpen,
  onClose,
  url,
  title = "Linker",
  initialColor = "#111827",
}) {
  const [fgColor, setFgColor] = useState(initialColor || "#111827");
  const [showFrame, setShowFrame] = useState(true);
  const [label, setLabel] = useState(title || "");
  const [svgMarkup, setSvgMarkup] = useState("");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setFgColor(initialColor || "#111827");
    setShowFrame(true);
    setLabel(title || "");
    setCopied(false);
    setDownloading(false);
    if (!isOpen) {
      setSvgMarkup("");
    }
  }, [isOpen, initialColor, title]);

  useEffect(() => {
    if (!isOpen || !url) return;
    let active = true;
    generateQrSvg(url, {
      fgColor,
      size: 300,
      label,
      showFrame,
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch((err) => console.error("Error generando QR:", err));

    return () => {
      active = false;
    };
  }, [isOpen, url, fgColor, label, showFrame]);

  const handleCopy = () => {
    if (!url) return;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const triggerDownload = (href, filename) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = async () => {
    if (!url) return;
    setDownloading(true);
    try {
      const svg = await generateQrSvg(url, {
        fgColor,
        size: 512,
        label,
        showFrame,
      });
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      triggerDownload(blobUrl, `${sanitizeFileName(title)}.svg`);
      URL.revokeObjectURL(blobUrl);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!url) return;
    setDownloading(true);
    try {
      const dataUrl = await generateQrPngDataUrl(url, {
        fgColor,
        size: 1024,
        label,
        showFrame,
      });
      triggerDownload(dataUrl, `${sanitizeFileName(title)}.png`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="Compartir y código QR"
      maxWidth={520}
    >
      <div className="d-flex flex-column gap-3">
        <div>
          <label className="form-label small mb-1">Enlace</label>
          <div className="input-group input-group-sm">
            <input
              type="text"
              className="form-control"
              value={url || ""}
              disabled
              readOnly
              aria-label="Enlace para compartir"
              style={{ cursor: "default" }}
            />
            <button
              type="button"
              className="btn btn-outline-primary d-flex align-items-center gap-1"
              onClick={handleCopy}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "¡Copiado!" : "Copiar"}</span>
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-center py-2">
          {svgMarkup ? (
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`}
              alt={`Código QR de ${title}`}
              style={{ width: 320, maxWidth: "100%", height: "auto" }}
            />
          ) : (
            <div className="spinner-border spinner-border-sm" role="status" />
          )}
        </div>

        <div className="row g-2 align-items-center">
          <div className="col-sm-6">
            <label className="form-label small mb-1" htmlFor="qr-color-picker">
              Color principal
            </label>
            <div className="d-flex align-items-center gap-2">
              <input
                id="qr-color-picker"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                style={{
                  width: 36,
                  height: 32,
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              />
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Color ${color}`}
                  onClick={() => setFgColor(color)}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    backgroundColor: color,
                    border:
                      fgColor.toLowerCase() === color.toLowerCase()
                        ? "2px solid var(--text-primary)"
                        : "1px solid var(--border-subtle)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="col-sm-6">
            <div className="form-check mt-3">
              <input
                id="qr-frame-toggle"
                type="checkbox"
                className="form-check-input"
                checked={showFrame}
                onChange={(e) => setShowFrame(e.target.checked)}
              />
              <label className="form-check-label small" htmlFor="qr-frame-toggle">
                Marco, etiqueta e icono Linker
              </label>
            </div>
          </div>
        </div>

        {showFrame && (
          <div>
            <label className="form-label small mb-1" htmlFor="qr-label-input">
              Etiqueta del marco
            </label>
            <input
              id="qr-label-input"
              type="text"
              className="form-control form-control-sm"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={36}
              placeholder="Ej. Mi Portfolio"
            />
          </div>
        )}

        <div className="d-flex gap-2 pt-1">
          <button
            type="button"
            className="btn btn-primary flex-fill d-flex align-items-center justify-content-center gap-2"
            onClick={handleDownloadPng}
            disabled={downloading}
          >
            <Download size={16} />
            <span>Descargar PNG</span>
          </button>
          <button
            type="button"
            className="btn btn-outline-primary flex-fill d-flex align-items-center justify-content-center gap-2"
            onClick={handleDownloadSvg}
            disabled={downloading}
          >
            <Download size={16} />
            <span>Descargar SVG</span>
          </button>
        </div>
      </div>
    </AppModal>
  );
}
