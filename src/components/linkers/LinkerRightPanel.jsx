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
  className = "",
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

  const displayItems = useMemo(() => {
    const hasEmbeddedDynamic = selectedItems.some((i) => i.isDynamicCategory);
    if (hasEmbeddedDynamic) {
      return selectedItems.map((item) => {
        if (!item.isDynamicCategory) return item;
        const cat = categories.find((c) => c.id === item.category_id);
        return cat
          ? { ...item, name: cat.name, links: cat.links || [] }
          : item;
      });
    }
    return [
      ...selectedItems,
      ...dynamicCategories.map((cat) => ({
        tempId: `dyn-cat-${cat.id}`,
        isDynamicCategory: true,
        block_type: "dynamic_category",
        category_id: cat.id,
        name: cat.name,
        links: cat.links || [],
      })),
    ];
  }, [selectedItems, dynamicCategories, categories]);

  const handleCheckHealth = async () => {
    const urls = selectedItems
      .filter((i) => !i.isDynamicCategory && i.url)
      .map((i) => i.url);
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

  const staticCount = selectedItems.filter((i) => !i.isDynamicCategory).length;
  const embeddedDynamicCount = selectedItems
    .filter((i) => i.isDynamicCategory)
    .reduce((total, item) => total + (item.links?.length || 0), 0);
  const totalCount =
    staticCount +
    (selectedItems.some((i) => i.isDynamicCategory)
      ? embeddedDynamicCount
      : dynamicLinksCount);

  return (
    <div className={`col-md-6 linker-editor-sticky-col ${className}`.trim()}>
      <div className="app-card p-4 mb-3 w-100">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0 d-flex align-items-center">
            {panelTitle}
            <span className="badge bg-primary ms-2">{totalCount}</span>
          </h5>

          <div className="d-flex align-items-center gap-2">
            {selectedItems.some((i) => !i.isDynamicCategory && i.url) && (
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
                  activeTab === "preview"
                    ? "btn-primary"
                    : "btn-outline-secondary"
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
          displayItems.length === 0 ? (
            <p className="text-muted mb-0">{emptyText}</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {healthResults && Object.keys(healthResults).length > 0 && (
                <div className="d-flex flex-column gap-1 p-2 rounded border small">
                  <div className="fw-semibold">
                    Resultado de salud de enlaces:
                  </div>
                  {selectedItems
                    .filter((i) => !i.isDynamicCategory && i.url && healthResults[i.url])
                    .map((i) => (
                      <div
                        key={i.tempId}
                        className="d-flex justify-content-between align-items-center gap-2"
                      >
                        <span className="text-truncate">{i.name}</span>
                        <LinkHealthBadge result={healthResults[i.url]} />
                      </div>
                    ))}
                </div>
              )}

              {displayItems.length > 0 && (
                <SortableBlocksList
                  items={displayItems}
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
                  <p className="small text-muted mb-0 d-flex align-items-center gap-1">
                    <Lock size={12} aria-hidden="true" />
                    <span>
                      Puedes mover la categoría de lugar arriba; el orden propio de
                      estos links no es modificable.
                    </span>
                  </p>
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

      {error && <div className="alert alert-danger d-none d-md-block">{error}</div>}

      <button
        type="button"
        className="btn btn-primary w-100 py-2 fw-bold d-none d-md-block"
        onClick={onSave}
        disabled={saving}
      >
        {saving ? "Guardando..." : submitLabel}
      </button>
    </div>
  );
}
