import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import "../../utils/linkers.css";

function generateSlug(title) {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function getFaviconUrl(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return null;
  }
}

export default function CreateLinker() {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#4F46E5");

  const [categories, setCategories] = useState([]);
  const [expandedCat, setExpandedCat] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);

  const [newLink, setNewLink] = useState({ name: "", url: "", category_name: "" });

  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newLinksToSave, setNewLinksToSave] = useState([]);

  useEffect(() => {
    document.title = "Linker | Crear Linker";
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!slugEdited) {
      setSlug(generateSlug(title));
    }
  }, [title, slugEdited]);

  const fetchCategories = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: cats } = await supabase.from("categories").select("*").eq("user_id", user.id);
    if (!cats) return;

    const catsWithLinks = await Promise.all(
      cats.map(async (cat) => {
        const { data: links } = await supabase.from("links").select("*").eq("category", cat.id);
        return { ...cat, links: links || [] };
      })
    );
    setCategories(catsWithLinks);
  };

  const isSelected = (linkId) => selectedItems.some((item) => item.originalId === linkId);

  const toggleLink = (link, categoryName) => {
    if (isSelected(link.id)) {
      setSelectedItems((prev) => prev.filter((item) => item.originalId !== link.id));
    } else {
      setSelectedItems((prev) => [
        ...prev,
        {
          tempId: `existing-${link.id}`,
          originalId: link.id,
          name: link.name,
          url: link.link,
          description: link.description || "",
          category_name: categoryName,
          isNew: false,
        },
      ]);
    }
  };

  const addNewLink = () => {
    if (!newLink.name.trim() || !newLink.url.trim()) return;
    setSelectedItems((prev) => [
      ...prev,
      {
        tempId: `new-${Date.now()}`,
        name: newLink.name,
        url: newLink.url,
        description: "",
        category_name: newLink.category_name,
        isNew: true,
      },
    ]);
    setNewLink({ name: "", url: "", category_name: "" });
  };

  const removeItem = (tempId) => {
    setSelectedItems((prev) => prev.filter((item) => item.tempId !== tempId));
  };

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

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Debes iniciar sesión."); setSaving(false); return; }

    const { data: linker, error: linkerError } = await supabase
      .from("linkers")
      .insert({ user_id: user.id, title, slug, description, theme_color: themeColor })
      .select()
      .single();

    if (linkerError) {
      if (linkerError.code === "23505") setError("Ya existe un Linker con ese slug. Elige otro.");
      else setError("Error al crear el Linker: " + linkerError.message);
      setSaving(false);
      return;
    }

    const itemsToInsert = selectedItems.map((item, index) => ({
      linker_id: linker.id, name: item.name, url: item.url,
      description: item.description, position: index, category_name: item.category_name,
    }));

    const { error: itemsError } = await supabase.from("linker_items").insert(itemsToInsert);
    if (itemsError) {
      setError("Error al guardar los links: " + itemsError.message);
      await supabase.from("linkers").delete().eq("id", linker.id);
      setSaving(false);
      return;
    }

    setSaving(false);

    const newItems = selectedItems.filter((item) => item.isNew);
    if (newItems.length > 0) {
      setNewLinksToSave(newItems.map((item) => ({
        name: item.name, url: item.url, description: "",
        categoryId: "", saved: false, saving: false,
      })));
      setShowSaveModal(true);
    } else {
      navigate("/linkers");
    }
  };

  const handleSaveLinkToCategory = async (index) => {
    const linkToSave = newLinksToSave[index];
    if (!linkToSave.categoryId) return;

    const updated = [...newLinksToSave];
    updated[index] = { ...updated[index], saving: true };
    setNewLinksToSave(updated);

    const { error } = await supabase.from("links").insert({
      name: linkToSave.name, link: linkToSave.url,
      description: linkToSave.description, category: linkToSave.categoryId,
    });

    const final = [...newLinksToSave];
    if (error) { final[index] = { ...final[index], saving: false }; alert("Error al guardar: " + error.message); }
    else { final[index] = { ...final[index], saved: true, saving: false }; }
    setNewLinksToSave(final);
  };

  const handleCloseModal = () => { setShowSaveModal(false); navigate("/linkers"); };

  const allSaved = newLinksToSave.every((l) => l.saved);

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
        <h2 className="mb-0">Crear Linker</h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate("/linkers")}>
          Volver
        </button>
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
                <input type="text" className="form-control" value={slug} onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")); setSlugEdited(true); }} placeholder="mi-portfolio" />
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
            <h5 className="mb-3">Tus Links</h5>
            <small className="form-text text-muted d-block mb-3">Selecciona links de tus categorías para agregarlos al Linker.</small>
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
                          <div key={link.id} className={`linker-link-option ${isSelected(link.id) ? "selected" : ""}`} onClick={() => toggleLink(link, cat.name)}>
                            <input type="checkbox" checked={isSelected(link.id)} onChange={() => {}} className="form-check-input me-2" />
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
            <small className="form-text text-muted d-block mb-3">Este link solo se guardará en el Linker, no en tus categorías.</small>
            <div className="mb-2">
              <input type="text" className="form-control form-control-sm" placeholder="Nombre del link" value={newLink.name} onChange={(e) => setNewLink({ ...newLink, name: e.target.value })} />
            </div>
            <div className="mb-2">
              <input type="url" className="form-control form-control-sm" placeholder="https://..." value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} />
            </div>
            <div className="mb-2">
              <input type="text" className="form-control form-control-sm" placeholder="Categoría (opcional, solo visual)" value={newLink.category_name} onChange={(e) => setNewLink({ ...newLink, category_name: e.target.value })} />
            </div>
            <button className="btn btn-sm btn-outline-primary w-100" onClick={addNewLink} disabled={!newLink.name.trim() || !newLink.url.trim()}>
              + Agregar al Linker
            </button>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-4 mb-4" id="custom-card">
            <h5 className="mb-3">
              Links seleccionados
              <span className="badge bg-primary ms-2">{selectedItems.length}</span>
            </h5>
            {selectedItems.length === 0 ? (
              <p className="text-muted">Selecciona links de tus categorías o agrega nuevos.</p>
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
                        {item.isNew && <span className="badge bg-info ms-1" style={{ fontSize: "0.65rem" }}>nuevo</span>}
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
            {saving ? "Guardando..." : "Crear Linker"}
          </button>
        </div>
      </div>

      {showSaveModal && (
        <div className="save-links-overlay">
          <div className="save-links-modal">
            <div className="save-links-modal-header">
              <h4>🔗 ¡Linker creado!</h4>
              <p>Agregaste links nuevos. ¿Quieres guardarlos también en tus categorías?</p>
            </div>
            <div className="save-links-modal-body">
              {newLinksToSave.map((link, index) => (
                <div key={index} className={`save-links-modal-item ${link.saved ? "saved" : ""}`}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    {getFaviconUrl(link.url) && <img src={getFaviconUrl(link.url)} alt="" width="20" height="20" style={{ borderRadius: 4 }} />}
                    <strong>{link.name}</strong>
                    {link.saved && <span className="badge bg-success ms-auto">✓ Guardado</span>}
                  </div>
                  <small className="text-muted d-block mb-2 text-truncate">{link.url}</small>
                  {!link.saved && (
                    <>
                      <div className="mb-2">
                        <select className="form-select form-select-sm" value={link.categoryId} onChange={(e) => { const updated = [...newLinksToSave]; updated[index] = { ...updated[index], categoryId: e.target.value }; setNewLinksToSave(updated); }}>
                          <option value="">Selecciona categoría...</option>
                          {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                      </div>
                      <div className="mb-2">
                        <input type="text" className="form-control form-control-sm" placeholder="Descripción (opcional)" value={link.description} onChange={(e) => { const updated = [...newLinksToSave]; updated[index] = { ...updated[index], description: e.target.value }; setNewLinksToSave(updated); }} maxLength={50} />
                      </div>
                      <button className="btn btn-sm btn-primary w-100" onClick={() => handleSaveLinkToCategory(index)} disabled={!link.categoryId || link.saving}>
                        {link.saving ? "Guardando..." : "Guardar en categoría"}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="save-links-modal-footer">
              <button className="btn btn-outline-secondary" onClick={handleCloseModal}>
                {allSaved ? "Listo" : "Omitir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
