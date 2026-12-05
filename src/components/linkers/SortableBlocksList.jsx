import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Lock,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { getFallbackFavicon } from "../../services/metadataService";

const BLOCK_BADGES = {
  link_button: "Enlace",
  featured_card: "Destacado",
  section_header: "Sección",
  text_block: "Texto",
  action_button: "Acción",
  dynamic_category: "Dinámica",
};

/**
 * Lista ordenable de bloques de un Linker con soporte Drag-and-Drop,
 * línea indicadora de inserción y botones ↑/↓.
 */
export default function SortableBlocksList({
  items,
  onReorder,
  onMove,
  onRemove,
  onToggleFeatured,
  canEditItem = () => true,
  canReorder = true,
  authorMap = {},
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dropTarget, setDropTarget] = useState(null); // { index, position: 'before' | 'after' }

  const handleDragStart = (e, index) => {
    if (!canReorder) return;
    setDraggedIndex(index);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
    }
  };

  const handleDragOver = (e, index) => {
    if (!canReorder || draggedIndex === null) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const position = e.clientY < rect.top + rect.height / 2 ? "before" : "after";
    if (
      !dropTarget ||
      dropTarget.index !== index ||
      dropTarget.position !== position
    ) {
      setDropTarget({ index, position });
    }
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    if (!canReorder || draggedIndex === null) {
      setDraggedIndex(null);
      setDropTarget(null);
      return;
    }

    const pos =
      dropTarget && dropTarget.index === index ? dropTarget.position : "before";
    let insertIndex = pos === "after" ? index + 1 : index;
    if (draggedIndex < insertIndex) {
      insertIndex -= 1;
    }

    if (insertIndex !== draggedIndex) {
      const next = [...items];
      const [moved] = next.splice(draggedIndex, 1);
      next.splice(insertIndex, 0, moved);
      onReorder(next);
    }

    setDraggedIndex(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDropTarget(null);
  };

  return (
    <div className="linker-selected-list">
      {items.map((item, index) => {
        const blockType = item.block_type || "link_button";
        const favicon =
          item.favicon_url || (item.url ? getFallbackFavicon(item.url) : "");
        const canToggleFeatured =
          blockType === "link_button" || blockType === "featured_card";
        const editable = canEditItem(item);
        const authorName =
          (item.created_by && authorMap[item.created_by]) ||
          item.authorName ||
          null;

        const isDragging = draggedIndex === index;
        const dropClass =
          dropTarget && dropTarget.index === index && draggedIndex !== index
            ? dropTarget.position === "before"
              ? "is-drop-before"
              : "is-drop-after"
            : "";

        return (
          <div
            key={item.tempId}
            className={`linker-selected-item ${
              isDragging ? "is-dragging" : ""
            } ${dropClass}`}
            draggable={canReorder}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            style={{
              cursor: canReorder ? "grab" : "default",
            }}
          >
            <div className="d-flex align-items-center gap-2 flex-grow-1 overflow-hidden">
              {canReorder && (
                <span
                  className="linker-drag-handle"
                  title="Arrastra para reordenar"
                  aria-hidden="true"
                >
                  <GripVertical size={16} />
                </span>
              )}
              <span className="linker-position-badge">{index + 1}</span>
              {blockType === "dynamic_category" ? (
                <RefreshCw
                  size={16}
                  className="text-primary flex-shrink-0"
                  aria-hidden="true"
                />
              ) : (
                favicon &&
                blockType !== "section_header" &&
                blockType !== "text_block" && (
                  <img
                    src={favicon}
                    alt=""
                    width="20"
                    height="20"
                    style={{ borderRadius: 4 }}
                  />
                )
              )}
              <div className="overflow-hidden">
                <div className="fw-semibold text-truncate">{item.name}</div>
                <div className="d-flex align-items-center gap-1 flex-wrap">
                  <span
                    className="badge bg-secondary"
                    style={{ fontSize: "0.65rem" }}
                  >
                    {BLOCK_BADGES[blockType] || "Enlace"}
                  </span>
                  {blockType === "dynamic_category" && (
                    <>
                      <small className="text-muted">
                        {item.links?.length ?? 0}{" "}
                        {(item.links?.length ?? 0) === 1 ? "link" : "links"} ·
                        Orden interno automático
                      </small>
                      {item.links && item.links.length > 0 && (
                        <small
                          className="text-muted text-truncate d-block w-100"
                          style={{ fontSize: "0.72rem" }}
                        >
                          {item.links.map((l, lIdx) => (
                            <span key={l.id || lIdx}>
                              {lIdx > 0 && " · "}
                              <span>{l.name}</span>
                            </span>
                          ))}
                        </small>
                      )}
                    </>
                  )}
                  {item.category_name && (
                    <small className="text-muted">{item.category_name}</small>
                  )}
                  {authorName && (
                    <span
                      className="badge bg-body-secondary text-body-secondary"
                      style={{ fontSize: "0.65rem", fontWeight: 500 }}
                      title={`Agregado por ${authorName}`}
                    >
                      Agregado por {authorName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="d-flex gap-1 align-items-center flex-shrink-0">
              {!editable && (
                <span
                  className="text-muted px-1"
                  title="Solo lectura (sin permiso para editar o quitar)"
                  aria-label="Solo lectura"
                >
                  <Lock size={13} />
                </span>
              )}
              {editable && canToggleFeatured && onToggleFeatured && (
                <button
                  type="button"
                  className={`linker-block-action-btn ${
                    blockType === "featured_card" ? "is-featured" : ""
                  }`}
                  onClick={() => onToggleFeatured(item.tempId)}
                  title={
                    blockType === "featured_card"
                      ? "Cambiar a enlace simple"
                      : "Destacar tarjeta"
                  }
                  aria-label={
                    blockType === "featured_card"
                      ? "Cambiar a enlace simple"
                      : "Destacar tarjeta"
                  }
                >
                  <Star
                    size={14}
                    fill={blockType === "featured_card" ? "currentColor" : "none"}
                  />
                </button>
              )}
              {canReorder && (
                <>
                  <button
                    type="button"
                    className="linker-block-action-btn"
                    onClick={() => onMove(index, -1)}
                    disabled={index === 0}
                    title="Subir"
                    aria-label="Subir"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="linker-block-action-btn"
                    onClick={() => onMove(index, 1)}
                    disabled={index === items.length - 1}
                    title="Bajar"
                    aria-label="Bajar"
                  >
                    <ArrowDown size={14} />
                  </button>
                </>
              )}
              {editable && (
                <button
                  type="button"
                  className="linker-block-action-btn is-danger"
                  onClick={() => onRemove(item.tempId)}
                  title="Quitar bloque"
                  aria-label="Quitar bloque"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
