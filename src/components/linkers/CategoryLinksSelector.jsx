import { useMemo, useState } from "react";
import { Lock, Search, X } from "lucide-react";

const INITIAL_CATEGORIES_LIMIT = 6;
const INITIAL_LINKS_LIMIT = 8;

/**
 * Selector de links individuales agrupados por categoría para Crear/Editar Linker.
 * Deshabilita las categorías que ya están marcadas como Dinámicas,
 * incluye buscador (> 5 categorías) y botón "Ver más" respetando la paginación.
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
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [expandedAllLinksByCat, setExpandedAllLinksByCat] = useState({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) {
      return categories.map((cat) => ({ ...cat, matchedByLink: false }));
    }

    return categories
      .map((cat) => {
        const catMatches = cat.name.toLowerCase().includes(normalizedQuery);
        const matchingLinks = (cat.links || []).filter(
          (l) =>
            l.name?.toLowerCase().includes(normalizedQuery) ||
            l.link?.toLowerCase().includes(normalizedQuery)
        );
        if (matchingLinks.length > 0 && !catMatches) {
          return { ...cat, links: matchingLinks, matchedByLink: true };
        }
        if (catMatches) {
          return {
            ...cat,
            links: matchingLinks.length > 0 ? matchingLinks : cat.links || [],
            matchedByLink: false,
          };
        }
        return null;
      })
      .filter(Boolean);
  }, [categories, normalizedQuery]);

  const visibleCategories = showAllCategories
    ? filteredCategories
    : filteredCategories.slice(0, INITIAL_CATEGORIES_LIMIT);

  const remainingCategories =
    filteredCategories.length - visibleCategories.length;

  return (
    <div className="app-card p-4 mb-4 w-100">
      <h5 className="mb-3">{title}</h5>
      <small className="form-text text-muted d-block mb-3">{subtitle}</small>

      {!loading && categories.length > 5 && (
        <div className="input-group input-group-sm mb-3">
          <span className="input-group-text">
            <Search size={14} aria-hidden="true" />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar categoría o link..."
            aria-label="Buscar en Mis Links"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowAllCategories(false);
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                setSearchQuery("");
                setShowAllCategories(false);
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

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
      ) : filteredCategories.length === 0 ? (
        <p className="text-muted small mb-0">
          No se encontraron categorías o links para "{searchQuery}".
        </p>
      ) : (
        <>
          {visibleCategories.map((cat) => {
            const isDynamic = dynamicCategoryIds.includes(cat.id);
            const isExpanded =
              !isDynamic && (cat.matchedByLink || expandedCat === cat.id);
            const catLinks = cat.links || [];
            const showAllCatLinks = Boolean(expandedAllLinksByCat[cat.id]);
            const visibleLinks = showAllCatLinks
              ? catLinks
              : catLinks.slice(0, INITIAL_LINKS_LIMIT);
            const remainingLinks = catLinks.length - visibleLinks.length;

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
                    <span className="badge bg-secondary">{catLinks.length}</span>
                  </span>
                </button>

                {isDynamic && (
                  <small className="form-text text-muted d-block mt-1 ms-1">
                    Incluida automáticamente por sincronización dinámica.
                  </small>
                )}

                {isExpanded && (
                  <div className="linker-links-dropdown">
                    {catLinks.length === 0 ? (
                      <p className="text-muted small p-2 mb-0">Sin links</p>
                    ) : (
                      <>
                        {visibleLinks.map((link) => {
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
                        })}
                        {catLinks.length > INITIAL_LINKS_LIMIT && (
                          <button
                            type="button"
                            className="btn btn-link btn-sm w-100 text-decoration-none py-1"
                            onClick={() =>
                              setExpandedAllLinksByCat((prev) => ({
                                ...prev,
                                [cat.id]: !prev[cat.id],
                              }))
                            }
                          >
                            {showAllCatLinks
                              ? "Ver menos links"
                              : `Ver más (${remainingLinks} restantes)`}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filteredCategories.length > INITIAL_CATEGORIES_LIMIT && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100 mt-1"
              onClick={() => setShowAllCategories((prev) => !prev)}
            >
              {showAllCategories
                ? "Ver menos"
                : `Ver más (${remainingCategories} restantes)`}
            </button>
          )}
        </>
      )}
    </div>
  );
}
