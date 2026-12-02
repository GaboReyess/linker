import { useState } from "react";
import { Eye, ListOrdered } from "lucide-react";
import SortableBlocksList from "./SortableBlocksList";
import LinkerLivePreview from "./LinkerLivePreview";

export default function LinkerRightPanel({
  panelTitle,
  emptyText,
  submitLabel,
  saving,
  error,
  onSave,
  selectedItems,
  onReorder,
  onMove,
  onRemove,
  onToggleFeatured,
  title,
  description,
  themeColor,
  categories,
  dynamicCategoryIds,
  isProtected,
  startsAt,
  expiresAt,
}) {
  const [activeTab, setActiveTab] = useState("order");

  return (
    <div className="col-md-6 linker-editor-sticky-col">
      <div className="app-card p-4 mb-3 w-100">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0 d-flex align-items-center">
            {panelTitle}
            <span className="badge bg-primary ms-2">{selectedItems.length}</span>
          </h5>

          <div
            className="btn-group btn-group-sm"
            role="tablist"
            aria-label="Modo de panel derecho"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "order"}
              className={`btn ${
                activeTab === "order" ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setActiveTab("order")}
            >
              <ListOrdered size={14} className="me-1" aria-hidden="true" />
              Ordenar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "preview"}
              className={`btn ${
                activeTab === "preview" ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setActiveTab("preview")}
            >
              <Eye size={14} className="me-1" aria-hidden="true" />
              Vista previa
            </button>
          </div>
        </div>

        {activeTab === "order" ? (
          selectedItems.length === 0 ? (
            <p className="text-muted mb-0">{emptyText}</p>
          ) : (
            <SortableBlocksList
              items={selectedItems}
              onReorder={onReorder}
              onMove={onMove}
              onRemove={onRemove}
              onToggleFeatured={onToggleFeatured}
            />
          )
        ) : (
          <LinkerLivePreview
            title={title}
            description={description}
            themeColor={themeColor}
            items={selectedItems}
            categories={categories}
            dynamicCategoryIds={dynamicCategoryIds}
            isProtected={isProtected}
            startsAt={startsAt}
            expiresAt={expiresAt}
          />
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <button
        type="button"
        className="btn btn-primary w-100 py-2 fw-bold"
        onClick={onSave}
        disabled={saving}
      >
        {saving ? "Guardando..." : submitLabel}
      </button>
    </div>
  );
}
