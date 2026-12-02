import { Lock } from "lucide-react";

/**
 * Selector de links individuales agrupados por categoría para Crear/Editar Linker.
 * Deshabilita las categorías que ya están marcadas como Dinámicas.
 */
export default function CategoryLinksSelector({
  title = "Mis Links",
  subtitle = "Selecciona links de tus categorías para agregarlos al Linker.",
  categories = [],
  loading = false,
  expandedCat,
  onToggleExpand,
  dynamicCategoryIds = [],
  isLinkSelected,
  onToggleLink,
}) {
  return (
    <div className="app-card p-4 mb-4 w-100">
      <h5 className="mb-3">{title}</h5>
      <small className="form-text text-muted d-block mb-3">{subtitle}</small>

      {loading ? (
        <div className="d-flex align-items-center gap-2 text-muted small py-2">
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          />
          <span>Cargando categorías y links...</span>
        </div>
      ) : categories.length === 0 ? (
        <p className="text-muted mb-0">No tienes categorías con links aún.</p>
      ) : (
        categories.map((cat) => {
          const isDynamic = dynamicCategoryIds.includes(cat.id);
          const isExpanded = !isDynamic && expandedCat === cat.id;

          return (
            <div key={cat.id} className="mb-2">
              <button
                type="button"
                disabled={isDynamic}
                className={`btn btn-sm w-100 text-start d-flex justify-content-between align-items-center ${
                  isDynamic
                    ? "btn-outline-secondary opacity-50"
                    : isExpanded
                      ? "btn-primary"
                      : "btn-outline-secondary"
                }`}
                onClick={() => onToggleExpand(isExpanded ? null : cat.id)}
                style={
                  !isExpanded
                    ? {
                        borderLeftColor: cat.color || "#4F46E5",
                        borderLeftWidth: 4,
                      }
                    : {}
                }
              >
                <span className="d-flex align-items-center gap-2 text-truncate">
                  {isDynamic && <Lock size={12} aria-hidden="true" />}
                  <span className="text-truncate">{cat.name}</span>
                </span>
                <span className="d-flex align-items-center gap-1 flex-shrink-0">
                  {isDynamic && (
                    <span className="badge bg-success">Dinámica</span>
                  )}
                  <span className="badge bg-secondary">
                    {cat.links?.length || 0}
                  </span>
                </span>
              </button>

              {isDynamic && (
                <small className="form-text text-muted d-block mt-1 ms-1">
                  Incluida automáticamente por sincronización dinámica.
                </small>
              )}

              {isExpanded && (
                <div className="linker-links-dropdown">
                  {!cat.links || cat.links.length === 0 ? (
                    <p className="text-muted small p-2 mb-0">Sin links</p>
                  ) : (
                    cat.links.map((link) => {
                      const selected = isLinkSelected(link);
                      return (
                        <div
                          key={link.id}
                          className={`linker-link-option ${
                            selected ? "selected" : ""
                          }`}
                          onClick={() => onToggleLink(link, cat.name)}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => {}}
                            className="form-check-input me-2"
                          />
                          <span className="text-truncate">{link.name}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
