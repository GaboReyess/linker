import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import "../../utils/linkers.css";

function getFaviconUrl(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return null;
  }
}

export default function EditLinker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [originalSlug, setOriginalSlug] = useState("");
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#4F46E5");

  const [categories, setCategories] = useState([]);
  const [expandedCat, setExpandedCat] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);

  const [newLink, setNewLink] = useState({ name: "", url: "", category_name: "" });

  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Linker | Editar Linker";
    loadLinkerData();
  }, [id]);

  const loadLinkerData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: linkerData, error: linkerError } = await supabase
      .from("linkers").select("*").eq("id", id).eq("user_id", user.id).single();

    if (linkerError || !linkerData) {
      setError("No se encontró el Linker.");
      setLoading(false);
      return;
    }

    setTitle(linkerData.title);
    setSlug(linkerData.slug);
    setOriginalSlug(linkerData.slug);
    setDescription(linkerData.description || "");
    setThemeColor(linkerData.theme_color || "#4F46E5");

    const { data: itemsData } = await supabase
      .from("linker_items").select("*").eq("linker_id", id).order("position", { ascending: true });

    if (itemsData) {
      setSelectedItems(itemsData.map((item) => ({
        tempId: `existing-item-${item.id}`, dbId: item.id,
        name: item.name, url: item.url, description: item.description || "",
        category_name: item.category_name || "", isNew: false,
      })));
    }

    const { data: cats } = await supabase.from("categories").select("*").eq("user_id", user.id);
    if (cats) {
      const catsWithLinks = await Promise.all(
        cats.map(async (cat) => {
          const { data: links } = await supabase.from("links").select("*").eq("category", cat.id);
          return { ...cat, links: links || [] };
        })
      );
      setCategories(catsWithLinks);
    }

    setLoading(false);
  };

  const isLinkInSelected = (linkUrl, linkName) => selectedItems.some((item) => item.url === linkUrl && item.name === linkName);

  const toggleLink = (link, categoryName) => {
    const linkUrl = link.link;
    if (isLinkInSelected(linkUrl, link.name)) {
      setSelectedItems((prev) => prev.filter((item) => !(item.url === linkUrl && item.name === link.name)));
    } else {
      setSelectedItems((prev) => [...prev, {
        tempId: `add-${Date.now()}-${link.id}`, originalId: link.id,
        name: link.name, url: linkUrl, description: link.description || "",
        category_name: categoryName, isNew: true,
      }]);
    }
  };

  const addNewLink = () => {
    if (!newLink.name.trim() || !newLink.url.trim()) return;
    setSelectedItems((prev) => [...prev, {
      tempId: `new-${Date.now()}`, name: newLink.name, url: newLink.url,
      description: "", category_name: newLink.category_name, isNew: true,
    }]);
    setNewLink({ name: "", url: "", category_name: "" });
  };

  const removeItem = (tempId) => setSelectedItems((prev) => prev.filter((item) => item.tempId !== tempId));

  const moveItem = (index, direction) => {
    const newItems = [...selectedItems];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    setSelectedItems(newItems);
  };

  const handleSave = async () => {
    if (!title.trim()) { setError("El título es obligatorio."); return; }
    if (!slug.trim()) { setError("El slug es obligatorio."); return; }
    if (selectedItems.length === 0) { setError("Agrega al menos un link al Linker."); return; }

    setSaving(true);
    setError(null);

    const { error: linkerError } = await supabase
      .from("linkers").update({ title, slug, description, theme_color: themeColor }).eq("id", id);

    if (linkerError) {
      if (linkerError.code === "23505") setError("Ya existe un Linker con ese slug. Elige otro.");
      else setError("Error al actualizar: " + linkerError.message);
      setSaving(false);
      return;
    }

    await supabase.from("linker_items").delete().eq("linker_id", id);

    const itemsToInsert = selectedItems.map((item, index) => ({
      linker_id: id, name: item.name, url: item.url,
      description: item.description, position: index, category_name: item.category_name,
    }));

    const { error: itemsError } = await supabase.from("linker_items").insert(itemsToInsert);
    if (itemsError) { setError("Error al guardar los links: " + itemsError.message); setSaving(false); return; }

    navigate("/linkers");
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div
        className="d-flex justify-content-between align-items-center mb-4 py-3"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          backgroundColor: theme === "dark" ? "#272626" : "#f8f9fa",
          borderBottom: "1px solid rgba(128,128,128,0.2)",
        }}
      >
        <h2 className="mb-0">Editar Linker</h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate("/linkers")}>Volver</button>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card p-4 mb-4" id="custom-card">
            <h5 className="mb-3">Información del Linker</h5>
            <div className="mb-3">
              <label className="form-label">Título *</label>
              <input type="text" className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Mi Portfolio" maxLength={50} />
            </div>
            <div className="mb-3">
              <label className="form-label">Slug (URL)</label>
              <div className="input-group">
                <span className="input-group-text">/l/</span>
                <input type="text" className="form-control" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="mi-portfolio" />
              </div>
              <small className="form-text text-muted">Este será el link que compartirás</small>
            </div>
            <div className="mb-3">
              <label className="form-label">Descripción</label>
              <textarea className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={100} placeholder="Una breve descripción..." />
            </div>
            <div className="mb-3">
              <label className="form-label">Color del Linker</label>
              <div className="d-flex align-items-center gap-3">
                <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} style={{ width: 50, height: 40, border: "none", cursor: "pointer", borderRadius: 6 }} />
                <span className="form-text text-muted">{themeColor}</span>
              </div>
            </div>
          </div>

          <div className="card p-4 mb-4" id="custom-card">
            <h5 className="mb-3">Agregar más links</h5>
            <small className="form-text text-muted d-block mb-3">Selecciona links de tus categorías.</small>
            {categories.length === 0 ? (
              <p className="text-muted">No tienes categorías con links aún.</p>
            ) : (
              categories.map((cat) => (
                <div key={cat.id} className="mb-2">
                  <button
                    className={`btn btn-sm w-100 text-start d-flex justify-content-between align-items-center ${expandedCat === cat.id ? "btn-primary" : "btn-outline-secondary"}`}
                    onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                    style={expandedCat !== cat.id ? { borderLeftColor: cat.color, borderLeftWidth: 4 } : {}}
                  >
                    <span>{cat.name}</span>
                    <span className="badge bg-secondary">{cat.links.length}</span>
                  </button>
                  {expandedCat === cat.id && (
                    <div className="linker-links-dropdown">
                      {cat.links.length === 0 ? (
                        <p className="text-muted small p-2 mb-0">Sin links</p>
                      ) : (
                        cat.links.map((link) => (
                          <div key={link.id} className={`linker-link-option ${isLinkInSelected(link.link, link.name) ? "selected" : ""}`} onClick={() => toggleLink(link, cat.name)}>
                            <input type="checkbox" checked={isLinkInSelected(link.link, link.name)} onChange={() => {}} className="form-check-input me-2" />
                            <span className="text-truncate">{link.name}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="card p-4 mb-4" id="custom-card">
            <h5 className="mb-3">Agregar link nuevo</h5>
            <small className="form-text text-muted d-block mb-3">Este link solo se guardará en el Linker.</small>
            <div className="mb-2">
              <input type="text" className="form-control form-control-sm" placeholder="Nombre del link" value={newLink.name} onChange={(e) => setNewLink({ ...newLink, name: e.target.value })} />
            </div>
            <div className="mb-2">
              <input type="url" className="form-control form-control-sm" placeholder="https://..." value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} />
            </div>
            <div className="mb-2">
              <input type="text" className="form-control form-control-sm" placeholder="Categoría (opcional)" value={newLink.category_name} onChange={(e) => setNewLink({ ...newLink, category_name: e.target.value })} />
            </div>
            <button className="btn btn-sm btn-outline-primary w-100" onClick={addNewLink} disabled={!newLink.name.trim() || !newLink.url.trim()}>
              + Agregar al Linker
            </button>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-4 mb-4" id="custom-card">
            <h5 className="mb-3">
              Links del Linker
              <span className="badge bg-primary ms-2">{selectedItems.length}</span>
            </h5>
            {selectedItems.length === 0 ? (
              <p className="text-muted">No hay links. Agrega algunos de tus categorías o crea nuevos.</p>
            ) : (
              <div className="linker-selected-list">
                {selectedItems.map((item, index) => (
                  <div key={item.tempId} className="linker-selected-item">
                    <div className="d-flex align-items-center gap-2 flex-grow-1 overflow-hidden">
                      <span className="linker-position-badge">{index + 1}</span>
                      {getFaviconUrl(item.url) && <img src={getFaviconUrl(item.url)} alt="" width="20" height="20" style={{ borderRadius: 4 }} />}
                      <div className="overflow-hidden">
                        <div className="fw-semibold text-truncate">{item.name}</div>
                        {item.category_name && <small className="text-muted">{item.category_name}</small>}
                      </div>
                    </div>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => moveItem(index, -1)} disabled={index === 0}>↑</button>
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => moveItem(index, 1)} disabled={index === selectedItems.length - 1}>↓</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(item.tempId)}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <button className="btn btn-primary w-100 py-2 fw-bold" onClick={handleSave} disabled={saving}>
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
