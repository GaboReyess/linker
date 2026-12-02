import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useAppData } from "../../context/dataContext";
import "../../utils/linkers.css";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import QuickLinkInput from "../../components/linkers/QuickLinkInput";
import DynamicCategoriesSelector from "../../components/linkers/DynamicCategoriesSelector";
import RichBlockBuilder from "../../components/linkers/RichBlockBuilder";
import SortableBlocksList from "../../components/linkers/SortableBlocksList";
import LinkerAccessSettings, {
  localDatetimeToIso,
  toLocalDatetimeInput,
  validateAccessSettings,
} from "../../components/linkers/LinkerAccessSettings";

export default function EditLinker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invalidateLinkers } = useAppData();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#4F46E5");

  const [isProtected, setIsProtected] = useState(false);
  const [wasProtected, setWasProtected] = useState(false);
  const [pin, setPin] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [categories, setCategories] = useState([]);
  const [expandedCat, setExpandedCat] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [dynamicCategoryIds, setDynamicCategoryIds] = useState([]);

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
    setDescription(linkerData.description || "");
    setThemeColor(linkerData.theme_color || "#4F46E5");
    setIsProtected(Boolean(linkerData.is_protected));
    setWasProtected(Boolean(linkerData.is_protected));
    setStartsAt(toLocalDatetimeInput(linkerData.starts_at));
    setExpiresAt(toLocalDatetimeInput(linkerData.expires_at));

    const { data: itemsData } = await supabase
      .from("linker_items").select("*").eq("linker_id", id).order("position", { ascending: true });

    if (itemsData) {
      setSelectedItems(itemsData.map((item) => ({
        tempId: `existing-item-${item.id}`, dbId: item.id,
        name: item.name, url: item.url, description: item.description || "",
        category_name: item.category_name || "", favicon_url: item.favicon_url || "", og_image_url: item.og_image_url || "",
        block_type: item.block_type || "link_button", metadata: item.metadata || {}, isNew: false,
      })));
    }

    const { data: dynLinks } = await supabase
      .from("linker_category_links")
      .select("category_id, sort_order")
      .eq("linker_id", id)
      .order("sort_order", { ascending: true });
    if (dynLinks) {
      setDynamicCategoryIds(dynLinks.map((d) => d.category_id));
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
        category_name: categoryName, favicon_url: link.favicon_url || "", og_image_url: link.og_image_url || "", isNew: true,
      }]);
    }
  };

  const addRichBlock = (blockData) => {
    setSelectedItems((prev) => [...prev, { tempId: `block-${Date.now()}`, ...blockData, isNew: true }]);
  };

  const toggleFeaturedBlock = (tempId) => {
    setSelectedItems((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId) return item;
        const current = item.block_type || "link_button";
        return { ...item, block_type: current === "featured_card" ? "link_button" : "featured_card" };
      })
    );
  };

  const addQuickLink = (linkData) => {
    setSelectedItems((prev) => [...prev, {
      tempId: `new-${Date.now()}`, name: linkData.name, url: linkData.url,
      description: linkData.description || "", category_name: linkData.category_name || "",
      favicon_url: linkData.favicon_url || "", og_image_url: linkData.og_image_url || "", isNew: true,
    }]);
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
    if (selectedItems.length === 0 && dynamicCategoryIds.length === 0) {
      setError("Agrega al menos un link o vincula una categoría dinámica.");
      return;
    }

    const accessError = validateAccessSettings({
      isProtected,
      wasProtected,
      pin,
      startsAt,
      expiresAt,
    });
    if (accessError) {
      setError(accessError);
      return;
    }

    setSaving(true);
    setError(null);

    const { error: linkerError } = await supabase
      .from("linkers")
      .update({
        title,
        slug,
        description,
        theme_color: themeColor,
        is_protected: isProtected,
        starts_at: localDatetimeToIso(startsAt),
        expires_at: localDatetimeToIso(expiresAt),
      })
      .eq("id", id);

    if (linkerError) {
      if (linkerError.code === "23505") setError("Ya existe un Linker con ese slug. Elige otro.");
      else setError("Error al actualizar: " + linkerError.message);
      invalidateLinkers();
      setSaving(false);
      return;
    }

    if ((wasProtected && !isProtected) || (isProtected && pin.trim().length > 0)) {
      const { error: pinError } = await supabase.rpc("set_linker_pin", {
        p_linker_id: id,
        p_pin: isProtected ? pin.trim() : "",
      });
      if (pinError) {
        setError("Error al actualizar el PIN de acceso: " + pinError.message);
        setSaving(false);
        return;
      }
    }

    await supabase.from("linker_items").delete().eq("linker_id", id);

    const itemsToInsert = selectedItems.map((item, index) => ({
      linker_id: id, name: item.name, url: item.url,
      description: item.description, position: index, category_name: item.category_name,
      favicon_url: item.favicon_url || null, og_image_url: item.og_image_url || null,
      block_type: item.block_type || "link_button", metadata: item.metadata || {},
    }));

    if (itemsToInsert.length > 0) {
      const { error: itemsError } = await supabase.from("linker_items").insert(itemsToInsert);
      if (itemsError) { setError("Error al guardar los links: " + itemsError.message); setSaving(false); return; }
    }

    await supabase.from("linker_category_links").delete().eq("linker_id", id);
    if (dynamicCategoryIds.length > 0) {
      const dynamicRows = dynamicCategoryIds.map((catId, idx) => ({
        linker_id: id, category_id: catId, sync_mode: "dynamic", sort_order: idx,
      }));
      const { error: dynError } = await supabase.from("linker_category_links").insert(dynamicRows);
      if (dynError) { setError("Error al guardar categorías dinámicas: " + dynError.message); setSaving(false); return; }
    }
    invalidateLinkers();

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
    <PageContainer>
      <PageHeader title="Editar Linker" sticky action={<button className="btn btn-outline-secondary" onClick={() => navigate("/linkers")}>Volver</button>} />

      <div className="row g-4 align-items-start">
        <div className="col-md-6">
          <div className="app-card p-4 mb-4 w-100">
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

          <LinkerAccessSettings
            isProtected={isProtected}
            wasProtected={wasProtected}
            pin={pin}
            startsAt={startsAt}
            expiresAt={expiresAt}
            onChangeProtected={setIsProtected}
            onChangePin={setPin}
            onChangeStartsAt={setStartsAt}
            onChangeExpiresAt={setExpiresAt}
          />

          <div className="app-card p-4 mb-4 w-100">
            <h5 className="mb-3">Agregar más links</h5>
            <small className="form-text text-muted d-block mb-3">Selecciona links de mis categorías.</small>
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

          <DynamicCategoriesSelector
            categories={categories}
            linkedCategoryIds={dynamicCategoryIds}
            onChange={setDynamicCategoryIds}
          />

          <QuickLinkInput
            onAdd={addQuickLink}
            subtitle="Este link solo se guardará en el Linker."
          />

          <RichBlockBuilder onAdd={addRichBlock} />
        </div>

        <div className="col-md-6 linker-editor-sticky-col">
          <div className="app-card p-4 mb-4 w-100">
            <h5 className="mb-3">
              Links del Linker
              <span className="badge bg-primary ms-2">{selectedItems.length}</span>
            </h5>
            {selectedItems.length === 0 ? (
              <p className="text-muted">No hay links. Agrega algunos de mis categorías o crea nuevos.</p>
            ) : (
              <SortableBlocksList
                items={selectedItems}
                onReorder={setSelectedItems}
                onMove={moveItem}
                onRemove={removeItem}
                onToggleFeatured={toggleFeaturedBlock}
              />
            )}
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <button className="btn btn-primary w-100 py-2 fw-bold" onClick={handleSave} disabled={saving}>
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </div>
    </PageContainer>
  );
}
