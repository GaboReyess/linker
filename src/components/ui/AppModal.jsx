import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const EXIT_DURATION_MS = 190;

/**
 * Reusable accessible modal with blurred backdrop, smooth enter/exit animation,
 * theme-token support, and outside-click guidance (does not close on backdrop click).
 */
export default function AppModal({
  isOpen,
  onClose,
  title,
  subtitle,
  disableClose = false,
  maxWidth = "680px",
  children,
  footer,
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isEntering, setIsEntering] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const [showNudgeHint, setShowNudgeHint] = useState(false);
  const hintTimerRef = useRef(null);
  const pulseTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsEntering(true);
      setIsClosing(false);
      setShowNudgeHint(false);
      setIsPulsing(false);
      const enterTimer = setTimeout(() => setIsEntering(false), 280);
      return () => clearTimeout(enterTimer);
    }

    if (shouldRender) {
      setIsEntering(false);
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, EXIT_DURATION_MS);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (!shouldRender) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !disableClose && !isClosing) {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldRender, disableClose, isClosing, onClose]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const triggerOutsideClickHint = () => {
    if (isClosing) return;

    setIsPulsing(false);
    requestAnimationFrame(() => setIsPulsing(true));
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setIsPulsing(false), 300);

    setShowNudgeHint(true);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setShowNudgeHint(false);
    }, 2600);
  };

  if (!shouldRender) return null;

  return createPortal(
    <div
      className={`app-modal-backdrop ${isClosing ? "is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "app-modal-title" : undefined}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          triggerOutsideClickHint();
        }
      }}
    >
      <div
        className={`app-modal-panel ${isEntering ? "is-entering" : ""} ${
          isClosing ? "is-closing" : ""
        } ${isPulsing && !isClosing ? "is-nudged" : ""}`}
        style={{ maxWidth }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {(title || !disableClose) && (
          <div className="app-modal-header">
            <div>
              {title && (
                <h3 id="app-modal-title" className="app-modal-title">
                  {title}
                </h3>
              )}
              {subtitle && <p className="app-modal-subtitle">{subtitle}</p>}
            </div>
            <button
              type="button"
              className={`app-icon-btn ${showNudgeHint && !disableClose ? "app-modal-close-hint" : ""}`}
              onClick={() => !disableClose && !isClosing && onClose?.()}
              disabled={disableClose || isClosing}
              aria-label="Cerrar modal"
              style={{
                opacity: disableClose ? 0.4 : 1,
                cursor: disableClose ? "not-allowed" : "pointer",
              }}
            >
              ✕
            </button>
          </div>
        )}

        {showNudgeHint && !isClosing && (
          <p className="app-modal-nudge-banner" role="status">
            {disableClose
              ? "Guardando cambios... espera un momento."
              : "Este modal sigue abierto. Para cerrarlo, haz clic en ✕ o en Cancelar."}
          </p>
        )}

        <div className="app-modal-body">{children}</div>

        {footer && <div className="app-modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
