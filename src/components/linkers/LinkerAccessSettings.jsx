import { useState } from "react";
import { CalendarClock, Eye, EyeOff, Globe, Lock } from "lucide-react";

export function toLocalDatetimeInput(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function localDatetimeToIso(localValue) {
  if (!localValue) return null;
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function validateAccessSettings({
  isProtected,
  wasProtected,
  pin,
  startsAt,
  expiresAt,
}) {
  if (isProtected) {
    const trimmed = (pin || "").trim();
    if (!wasProtected && trimmed.length < 4) {
      return "Ingresa un PIN o contraseña de al menos 4 caracteres.";
    }
    if (trimmed.length > 0 && trimmed.length < 4) {
      return "El nuevo PIN o contraseña debe tener al menos 4 caracteres.";
    }
  }

  if (startsAt && expiresAt) {
    const start = new Date(startsAt);
    const end = new Date(expiresAt);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end <= start) {
      return "La fecha de expiración debe ser posterior a la fecha de inicio.";
    }
  }

  return null;
}

export default function LinkerAccessSettings({
  isProtected,
  wasProtected = false,
  pin,
  startsAt,
  expiresAt,
  onChangeProtected,
  onChangePin,
  onChangeStartsAt,
  onChangeExpiresAt,
}) {
  const [showPin, setShowPin] = useState(false);

  const extendExpiration = (days) => {
    const base = expiresAt ? new Date(expiresAt) : new Date();
    const effectiveBase =
      Number.isNaN(base.getTime()) || base < new Date() ? new Date() : base;
    effectiveBase.setDate(effectiveBase.getDate() + days);
    onChangeExpiresAt(toLocalDatetimeInput(effectiveBase.toISOString()));
  };

  return (
    <div className="app-card p-4 mb-4 w-100">
      <div className="d-flex align-items-center gap-2 mb-1">
        <Lock size={18} aria-hidden="true" />
        <h5 className="mb-0">Privacidad y vigencia</h5>
        <span className="badge bg-secondary-subtle text-secondary-emphasis ms-auto">Opcional</span>
      </div>

      <small className="form-text text-muted d-block mb-3">
        Por defecto tu Linker es público y sin fecha límite. Configura esto solo si quieres pedir un PIN o ponerle fechas.
      </small>

      <div className="mb-3">
        <label className="form-label d-block">Visibilidad del Linker</label>
        <div className="btn-group w-100" role="group" aria-label="Visibilidad del Linker">
          <button
            type="button"
            className={`btn btn-sm ${!isProtected ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => {
              onChangeProtected(false);
              onChangePin("");
            }}
          >
            <Globe size={14} className="me-1" aria-hidden="true" />
            Público
          </button>
          <button
            type="button"
            className={`btn btn-sm ${isProtected ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => onChangeProtected(true)}
          >
            <Lock size={14} className="me-1" aria-hidden="true" />
            Privado (PIN / contraseña)
          </button>
        </div>
        <small className="form-text text-muted d-block mt-1">
          Público: cualquiera con el enlace puede verlo. Privado: pide un PIN o contraseña para entrar.
        </small>
      </div>

      {isProtected && (
        <div className="mb-3">
          <label className="form-label" htmlFor="linker-pin-input">
            {wasProtected ? "Cambiar PIN o contraseña (opcional)" : "PIN o contraseña *"}
          </label>
          <div className="input-group">
            <input
              id="linker-pin-input"
              type={showPin ? "text" : "password"}
              className="form-control"
              value={pin}
              onChange={(e) => onChangePin(e.target.value)}
              placeholder={
                wasProtected
                  ? "Deja vacío para mantener el actual"
                  : "Mínimo 4 caracteres (ej. 1234)"
              }
              maxLength={32}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowPin((prev) => !prev)}
              aria-label={showPin ? "Ocultar PIN" : "Mostrar PIN"}
            >
              {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <small className="form-text text-muted">
            Quien abra el enlace deberá ingresar esta clave antes de ver tus links.
          </small>
        </div>
      )}

      <hr className="my-3" />

      <div className="d-flex align-items-center gap-2 mb-2">
        <CalendarClock size={16} aria-hidden="true" />
        <span className="fw-semibold small">Vigencia temporal (opcional)</span>
      </div>
      <small className="form-text text-muted d-block mb-2">
        Define entre qué fechas estará visible el Linker. Si lo dejas vacío, nunca caduca.
      </small>

      <div className="row g-2 mb-2">
        <div className="col-sm-6">
          <label className="form-label small" htmlFor="linker-starts-at">
            Disponible desde
          </label>
          <input
            id="linker-starts-at"
            type="datetime-local"
            className="form-control form-control-sm"
            value={startsAt}
            onChange={(e) => onChangeStartsAt(e.target.value)}
          />
        </div>
        <div className="col-sm-6">
          <label className="form-label small" htmlFor="linker-expires-at">
            Expira el
          </label>
          <input
            id="linker-expires-at"
            type="datetime-local"
            className="form-control form-control-sm"
            value={expiresAt}
            onChange={(e) => onChangeExpiresAt(e.target.value)}
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => extendExpiration(7)}
        >
          +7 días
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => extendExpiration(30)}
        >
          +30 días
        </button>
        {(startsAt || expiresAt) && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => {
              onChangeStartsAt("");
              onChangeExpiresAt("");
            }}
          >
            Sin límite de fechas
          </button>
        )}
      </div>
    </div>
  );
}
