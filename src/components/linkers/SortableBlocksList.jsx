import { useState } from "react";
import { Lock, RefreshCw } from "lucide-react";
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
 * Lista ordenable de bloques de un Linker con soporte Drag-and-Drop y botones ↑/↓.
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
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleDragStart = (index) => {
    if (!canReorder) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    if (!canReorder) return;
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (dropIndex) => {
    if (!canReorder) return;
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(draggedIndex, 1);
    next.splice(dropIndex, 0, moved);
    onReorder(next);
    setDraggedIndex(null);
    setDragOverIndex(null);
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

        return (
          <div
            key={item.tempId}
            className={`linker-selected-item ${
              dragOverIndex === index ? "border-primary" : ""
            }`}
            draggable={canReorder}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={() => handleDrop(index)}
            onDragEnd={() => {
              setDraggedIndex(null);
              setDragOverIndex(null);
            }}
            style={{
              cursor: canReorder ? "grab" : "default",
              opacity: draggedIndex === index ? 0.5 : 1,
            }}
          >
            <div className="d-flex align-items-center gap-2 flex-grow-1 overflow-hidden">
              {canReorder && (
                <span
                  className="text-muted"
                  title="Arrastra para reordenar"
                  style={{ userSelect: "none" }}
                >
                  ⋮⋮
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

            <div className="d-flex gap-1 align-items-center">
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
                  className={`btn btn-sm py-0 px-2 ${
                    blockType === "featured_card"
                      ? "btn-warning"
                      : "btn-outline-secondary"
                  }`}
                  onClick={() => onToggleFeatured(item.tempId)}
                  title={
                    blockType === "featured_card"
                      ? "Cambiar a enlace simple"
                      : "Destacar tarjeta"
                  }
                >
                  ★
                </button>
              )}
              {canReorder && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary py-0 px-2"
                    onClick={() => onMove(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary py-0 px-2"
                    onClick={() => onMove(index, 1)}
                    disabled={index === items.length - 1}
                  >
                    ↓
                  </button>
                </>
              )}
              {editable && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger py-0 px-2"
                  onClick={() => onRemove(item.tempId)}
                  title="Quitar bloque"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
