import { useMemo, useState } from "react";
import { Activity, Eye, ListOrdered, Lock, RefreshCw } from "lucide-react";
import LinkHealthBadge from "../ui/LinkHealthBadge";
import { checkLinksHealth } from "../../services/healthCheckService";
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
  categories = [],
  dynamicCategoryIds = [],
  isProtected,
  startsAt,
  expiresAt,
  canEditItem,
  canReorder = true,
  authorMap,
}) {
  const [activeTab, setActiveTab] = useState("order");
  const [healthResults, setHealthResults] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const dynamicCategories = useMemo(
    () =>
      dynamicCategoryIds
        .map((catId) => categories.find((c) => c.id === catId))
        .filter(Boolean),
    [categories, dynamicCategoryIds]
  );

  const dynamicLinksCount = useMemo(
    () =>
      dynamicCategories.reduce(
        (total, cat) => total + (cat.links?.length || 0),
        0
      ),
    [dynamicCategories]
  );

  const handleCheckHealth = async () => {
    const urls = selectedItems.map((i) => i.url).filter(Boolean);
    if (urls.length === 0 || checkingHealth) return;
    setCheckingHealth(true);
    try {
      const results = await checkLinksHealth(urls);
      setHealthResults(results);
    } catch {
      setHealthResults({});
    } finally {
      setCheckingHealth(false);
    }
  };

  const totalCount = selectedItems.length + dynamicLinksCount;

  return (
    <div className="col-md-6 linker-editor-sticky-col">
      <div className="app-card p-4 mb-3 w-100">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0 d-flex align-items-center">
            {panelTitle}
            <span className="badge bg-primary ms-2">{totalCount}</span>
          </h5>

          <div className="d-flex align-items-center gap-2">
            {selectedItems.some((i) => i.url) && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                onClick={handleCheckHealth}
                disabled={checkingHealth}
                title="Verificar salud de los enlaces"
              >
                <Activity size={13} />
                <span>{checkingHealth ? "..." : "Salud"}</span>
              </button>
            )}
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
        </div>

        {activeTab === "order" ? (
          totalCount === 0 && dynamicCategories.length === 0 ? (
            <p className="text-muted mb-0">{emptyText}</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {healthResults && Object.keys(healthResults).length > 0 && (
                <div className="d-flex flex-column gap-1 p-2 rounded border small">
                  <div className="fw-semibold">Resultado de salud de enlaces:</div>
                  {selectedItems
                    .filter((i) => i.url && healthResults[i.url])
                    .map((i) => (
                      <div key={i.tempId} className="d-flex justify-content-between align-items-center gap-2">
                        <span className="text-truncate">{i.name}</span>
                        <LinkHealthBadge result={healthResults[i.url]} />
                      </div>
                    ))}
                </div>
              )}

              {selectedItems.length > 0 && (
                <SortableBlocksList
                  items={selectedItems}
                  onReorder={onReorder}
                  onMove={onMove}
                  onRemove={onRemove}
                  onToggleFeatured={onToggleFeatured}
                  canEditItem={canEditItem}
                  canReorder={canReorder}
                  authorMap={authorMap}
                />
              )}

              {dynamicCategories.length > 0 && (
                <div className="linker-dynamic-panel">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <RefreshCw size={14} aria-hidden="true" />
                    <span className="fw-semibold small">
                      Categorías dinámicas ({dynamicCategories.length})
                    </span>
                  </div>
                  <p className="small text-muted mb-2 d-flex align-items-center gap-1">
                    <Lock size={12} aria-hidden="true" />
                    <span>
                      El orden propio de estos links no es modificable; se toma
                      el orden de la categoría.
                    </span>
                  </p>

                  <div className="d-flex flex-column gap-2">
                    {dynamicCategories.map((cat) => (
                      <div key={cat.id} className="linker-dynamic-group">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-semibold small">{cat.name}</span>
                          <span className="badge bg-secondary">
                            {cat.links?.length || 0}{" "}
                            {(cat.links?.length || 0) === 1 ? "link" : "links"}
                          </span>
                        </div>
                        {cat.links && cat.links.length > 0 ? (
                          <ul className="linker-dynamic-links-list mb-0">
                            {cat.links.map((link) => (
                              <li key={link.id} className="text-truncate">
                                {link.name}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="small text-muted mb-0">
                            Sin links en esta categoría aún.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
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
