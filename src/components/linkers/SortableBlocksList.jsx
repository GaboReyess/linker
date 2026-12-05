import { useLayoutEffect, useRef, useState } from "react";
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
 * Lista ordenable de bloques de un Linker con reordenamiento en vivo,
 * animación FLIP suave al arrastrar/mover y botones ↑/↓.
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
  const [draggedTempId, setDraggedTempId] = useState(null);
  const itemRefs = useRef(new Map());
  const prevPositionsRef = useRef(new Map());

  const capturePositions = () => {
    const map = new Map();
    itemRefs.current.forEach((el, key) => {
      if (el) {
        map.set(key, el.getBoundingClientRect().top);
      }
    });
    prevPositionsRef.current = map;
  };

  useLayoutEffect(() => {
    if (prevPositionsRef.current.size === 0) return;

    itemRefs.current.forEach((el, key) => {
      if (!el || key === draggedTempId) return;
      const prevTop = prevPositionsRef.current.get(key);
      if (prevTop === undefined) return;
      const newTop = el.getBoundingClientRect().top;
      const deltaY = prevTop - newTop;
      if (Math.abs(deltaY) < 1) return;

      el.style.transition = "none";
      el.style.transform = `translateY(${deltaY}px)`;
      // Force reflow before animating back to natural position
      el.getBoundingClientRect();
      requestAnimationFrame(() => {
        el.style.transition =
          "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
    });

    prevPositionsRef.current.clear();
  }, [items, draggedTempId]);

  const handleDragStart = (e, item) => {
    if (!canReorder) return;
    setDraggedTempId(item.tempId);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", item.tempId);
    }
  };

  const handleDragOver = (e, targetIndex) => {
    e.preventDefault();
    if (!canReorder || !draggedTempId) return;

    const fromIndex = items.findIndex((i) => i.tempId === draggedTempId);
    if (fromIndex === -1 || fromIndex === targetIndex) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;

    // Only swap when pointer crosses midpoint in the direction of movement
    if (fromIndex < targetIndex && e.clientY < midY) return;
    if (fromIndex > targetIndex && e.clientY > midY) return;

    capturePositions();
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(targetIndex, 0, moved);
    onReorder(next);
  };

  const handleDragEnd = () => {
    setDraggedTempId(null);
    prevPositionsRef.current.clear();
  };

  const handleMoveAnimated = (index, direction) => {
    capturePositions();
    onMove(index, direction);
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

        const isDragging = draggedTempId === item.tempId;

        return (
          <div
            key={item.tempId}
            ref={(el) => {
              if (el) itemRefs.current.set(item.tempId, el);
              else itemRefs.current.delete(item.tempId);
            }}
            className={`linker-selected-item ${isDragging ? "is-dragging" : ""}`}
            draggable={canReorder}
            onDragStart={(e) => handleDragStart(e, item)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => e.preventDefault()}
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
                    onClick={() => handleMoveAnimated(index, -1)}
                    disabled={index === 0}
                    title="Subir"
                    aria-label="Subir"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="linker-block-action-btn"
                    onClick={() => handleMoveAnimated(index, 1)}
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
