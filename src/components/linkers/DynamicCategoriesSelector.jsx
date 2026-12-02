/**
 * Selector de categorías sincronizadas en modo Dinámico para un Linker.
 * Permite vincular categorías completas y ordenar su prioridad de aparición.
 */
export default function DynamicCategoriesSelector({
  categories = [],
  linkedCategoryIds = [],
  loading = false,
  onChange,
}) {
  const toggleCategory = (catId) => {
    if (linkedCategoryIds.includes(catId)) {
      onChange(linkedCategoryIds.filter((id) => id !== catId));
    } else {
      onChange([...linkedCategoryIds, catId]);
    }
  };

  const moveCategory = (index, direction) => {
    const next = [...linkedCategoryIds];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const linkedCategories = linkedCategoryIds
    .map((id) => categories.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <div className="app-card p-4 mb-4 w-100">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Categorías Dinámicas</h5>
        {linkedCategoryIds.length > 0 && (
          <span className="badge bg-success">{linkedCategoryIds.length} vinculadas</span>
        )}
      </div>
      <small className="form-text text-muted d-block mb-3">
        Vincula categorías completas. Si agregas, editas o eliminas links en ellas, el Linker se actualizará automáticamente.
      </small>

      {loading ? (
        <div className="d-flex align-items-center gap-2 text-muted small py-2">
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          />
          <span>Cargando categorías...</span>
        </div>
      ) : categories.length === 0 ? (
        <p className="text-muted small mb-0">No tienes categorías creadas aún.</p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {categories.map((cat) => {
            const isLinked = linkedCategoryIds.includes(cat.id);
            return (
              <label
                key={cat.id}
                className={`linker-link-option d-flex justify-content-between align-items-center ${isLinked ? "selected" : ""}`}
                style={{ cursor: "pointer" }}
              >
                <div className="d-flex align-items-center gap-2 overflow-hidden">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={isLinked}
                    onChange={() => toggleCategory(cat.id)}
                  />
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: cat.color || "#4F46E5",
                      flexShrink: 0,
                    }}
                  />
                  <span className="text-truncate">{cat.name}</span>
                </div>
                <span className="badge bg-secondary">{cat.links?.length || 0}</span>
              </label>
            );
          })}
        </div>
      )}

      {linkedCategories.length > 1 && (
        <div className="mt-3 pt-3 border-top">
          <small className="text-muted d-block mb-2">Orden de categorías dinámicas:</small>
          <div className="d-flex flex-column gap-1">
            {linkedCategories.map((cat, index) => (
              <div
                key={cat.id}
                className="d-flex align-items-center justify-content-between px-2 py-1 rounded border"
              >
                <span className="small text-truncate">
                  {index + 1}. {cat.name}
                </span>
                <div className="d-flex gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary py-0 px-2"
                    onClick={() => moveCategory(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary py-0 px-2"
                    onClick={() => moveCategory(index, 1)}
                    disabled={index === linkedCategories.length - 1}
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
