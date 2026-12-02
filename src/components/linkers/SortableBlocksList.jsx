import { useState } from "react";
import { getFallbackFavicon } from "../../services/metadataService";

const BLOCK_BADGES = {
  link_button: "Enlace",
  featured_card: "Destacado",
  section_header: "Sección",
  text_block: "Texto",
  action_button: "Acción",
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
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (dropIndex) => {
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
        const favicon = item.favicon_url || (item.url ? getFallbackFavicon(item.url) : "");
        const canToggleFeatured = blockType === "link_button" || blockType === "featured_card";

        return (
          <div
            key={item.tempId}
            className={`linker-selected-item ${dragOverIndex === index ? "border-primary" : ""}`}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={() => handleDrop(index)}
            onDragEnd={() => {
              setDraggedIndex(null);
              setDragOverIndex(null);
            }}
            style={{
              cursor: "grab",
              opacity: draggedIndex === index ? 0.5 : 1,
            }}
          >
            <div className="d-flex align-items-center gap-2 flex-grow-1 overflow-hidden">
              <span className="text-muted" title="Arrastra para reordenar" style={{ userSelect: "none" }}>
                ⋮⋮
              </span>
              <span className="linker-position-badge">{index + 1}</span>
              {favicon && blockType !== "section_header" && blockType !== "text_block" && (
                <img src={favicon} alt="" width="20" height="20" style={{ borderRadius: 4 }} />
              )}
              <div className="overflow-hidden">
                <div className="fw-semibold text-truncate">{item.name}</div>
                <div className="d-flex align-items-center gap-1 flex-wrap">
                  <span className="badge bg-secondary" style={{ fontSize: "0.65rem" }}>
                    {BLOCK_BADGES[blockType] || "Enlace"}
                  </span>
                  {item.category_name && (
                    <small className="text-muted">{item.category_name}</small>
                  )}
                </div>
              </div>
            </div>

            <div className="d-flex gap-1 align-items-center">
              {canToggleFeatured && onToggleFeatured && (
                <button
                  type="button"
                  className={`btn btn-sm py-0 px-2 ${
                    blockType === "featured_card" ? "btn-warning" : "btn-outline-secondary"
                  }`}
                  onClick={() => onToggleFeatured(item.tempId)}
                  title={blockType === "featured_card" ? "Cambiar a enlace simple" : "Destacar tarjeta"}
                >
                  ★
                </button>
              )}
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
              <button
                type="button"
                className="btn btn-sm btn-outline-danger py-0 px-2"
                onClick={() => onRemove(item.tempId)}
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
