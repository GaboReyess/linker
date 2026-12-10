/**
 * Mobile navigation tabs and guided bottom bar for CreateLinker / EditLinker.
 * Keeps desktop 2-column layout untouched while reducing mobile scroll.
 */
export function LinkerMobileTabs({
  activeTab,
  onChange,
  itemCount = 0,
  showInfoTab = true,
}) {
  const tabs = [
    ...(showInfoTab ? [{ id: "info", label: "1. Datos" }] : []),
    { id: "content", label: showInfoTab ? "2. Contenido" : "1. Contenido" },
    {
      id: "review",
      label: `${showInfoTab ? "3." : "2."} Revisar (${itemCount})`,
    },
  ];

  return (
    <div
      className="d-md-none linker-mobile-tabs mb-3"
      role="tablist"
      aria-label="Pasos del editor"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          className={`linker-mobile-tab-btn ${
            activeTab === tab.id ? "is-active" : ""
          }`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Compact source switcher shown on mobile inside the Contenido tab.
 */
export function LinkerContentSourcePills({ sources, activeSource, onChange }) {
  if (sources.length <= 1) return null;

  return (
    <div
      className="d-md-none linker-content-pills mb-3"
      role="tablist"
      aria-label="Tipo de contenido a agregar"
    >
      {sources.map((src) => (
        <button
          key={src.id}
          type="button"
          role="tab"
          aria-selected={activeSource === src.id}
          className={`linker-content-pill ${
            activeSource === src.id ? "is-active" : ""
          }`}
          onClick={() => onChange(src.id)}
        >
          {src.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Sticky bottom guided bar on mobile: shows "Siguiente" on early steps
 * and only reveals the final Save/Create action on the Revisar step.
 */
export function LinkerMobileSaveBar({
  activeTab = "review",
  onTabChange,
  showInfoTab = true,
  itemCount = 0,
  saving = false,
  submitLabel = "Guardar",
  error = null,
  onSave,
}) {
  const isReview = activeTab === "review";

  return (
    <div className="d-md-none linker-mobile-save-bar">
      {isReview && error && (
        <div className="alert alert-danger py-2 px-3 small mb-2 linker-mobile-error">
          {error}
        </div>
      )}

      {activeTab === "info" && showInfoTab ? (
        <div className="d-flex align-items-center justify-content-between gap-2">
          <span className="small text-muted">Paso 1 de 3</span>
          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={() => onTabChange?.("content")}
          >
            Siguiente: Contenido →
          </button>
        </div>
      ) : activeTab === "content" ? (
        <div className="d-flex align-items-center justify-content-between gap-2">
          {showInfoTab ? (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => onTabChange?.("info")}
            >
              ← Datos
            </button>
          ) : (
            <span className="small text-muted">Paso 1 de 2</span>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={() => onTabChange?.("review")}
          >
            Siguiente: Revisar ({itemCount}) →
          </button>
        </div>
      ) : (
        <div className="d-flex align-items-center justify-content-between gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => onTabChange?.("content")}
          >
            ← Contenido
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm px-4"
            disabled={saving}
            onClick={onSave}
          >
            {saving ? "Guardando..." : submitLabel}
          </button>
        </div>
      )}
    </div>
  );
}
