import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCopy,
  faEdit,
  faExternalLinkAlt,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { QrCode, Users } from "lucide-react";
import { getTextColor } from "../../utils/colorUtils";
import { ROLE_LABELS } from "../../utils/linkerPermissions";
import LinkerStatusBadges from "./LinkerStatusBadges";

export default function LinkerCard({
  linker,
  theme,
  copiedId,
  onCopy,
  onQr,
  onPeople,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}) {
  const themeColor = linker.theme_color || "#4F46E5";

  return (
    <div
      className={`card linker-card h-100 ${
        theme === "dark" ? "bg-dark text-light" : ""
      }`}
    >
      <div
        className="linker-card-header"
        style={{
          background: themeColor,
          color: getTextColor(themeColor),
        }}
      >
        <h5 className="mb-1 fw-bold">{linker.title}</h5>
        <span className="linker-card-slug">/l/{linker.slug}</span>
      </div>

      <div className="linker-card-body">
        {linker.description && (
          <p className="small mb-2" style={{ opacity: 0.7 }}>
            {linker.description}
          </p>
        )}
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="badge bg-secondary">
            {linker.itemCount ?? 0}{" "}
            {(linker.itemCount ?? 0) === 1 ? "link" : "links"}
          </span>
          {linker.isCollaborative && linker.myRole && (
            <span className="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">
              {ROLE_LABELS[linker.myRole] || linker.myRole}
            </span>
          )}
          <LinkerStatusBadges linker={linker} />
        </div>
        {linker.isCollaborative && linker.ownerProfile && (
          <div className="small text-muted mt-2">
            De{" "}
            {[linker.ownerProfile.name, linker.ownerProfile.lastname]
              .filter(Boolean)
              .join(" ") || "Usuario"}
          </div>
        )}
      </div>

      <div className="linker-card-actions">
        <button
          type="button"
          className="btn btn-sm btn-outline-primary copy-link-btn"
          onClick={() => onCopy(linker.slug, linker.id)}
          title="Copiar link"
        >
          <FontAwesomeIcon icon={faCopy} />
          {copiedId === linker.id && (
            <span className="copy-link-tooltip">¡Copiado!</span>
          )}
        </button>

        {onQr && (
          <button
            type="button"
            className="btn btn-sm btn-outline-info"
            onClick={() => onQr(linker)}
            title="Compartir y código QR"
            aria-label="Compartir y código QR"
          >
            <QrCode size={14} />
          </button>
        )}

        {onPeople && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => onPeople(linker)}
            title="Personas y permisos"
            aria-label="Personas y permisos"
          >
            <Users size={14} />
          </button>
        )}

        <a
          href={`/l/${linker.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-outline-secondary"
          title="Ver Linker"
        >
          <FontAwesomeIcon icon={faExternalLinkAlt} />
        </a>

        {canEdit && onEdit && (
          <button
            type="button"
            className="btn btn-sm btn-outline-warning"
            onClick={() => onEdit(linker.id)}
            title="Editar"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
        )}

        {canDelete && onDelete && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => onDelete(linker.id, linker.title)}
            title="Eliminar"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        )}
      </div>
    </div>
  );
}
