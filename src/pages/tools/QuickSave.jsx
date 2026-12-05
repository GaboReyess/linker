import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { BookmarkPlus, CheckCircle2, Folder, Layers } from "lucide-react";
import { supabase } from "../../services/supabaseClient";
import { useAppData } from "../../context/dataContext";
import { fetchLinkMetadata, getFallbackFavicon, isValidHttpUrl } from "../../services/metadataService";
import AppCard from "../../components/ui/AppCard";
import ThemeToggle from "../../components/ui/ThemeToggle";

export default function QuickSave({ session }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    categories,
    linkers,
    ensureCategories,
    ensureLinkers,
    invalidateCategories,
    invalidateLinkers,
  } = useAppData();

  const initialUrl = searchParams.get("url") || "";
  const initialTitle = searchParams.get("title") || "";

  const [targetType, setTargetType] = useState("category"); // category | linker
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedLinkerId, setSelectedLinkerId] = useState("");
  const [name, setName] = useState(initialTitle);
  const [url, setUrl] = useState(initialUrl);
  const [description, setDescription] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = "Linker | Captura rápida";
  }, []);

  useEffect(() => {
    if (!session) return;
    ensureCategories();
    ensureLinkers();
  }, [session, ensureCategories, ensureLinkers]);

  useEffect(() => {
    if (categories?.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(String(categories[0].id));
    }
  }, [categories, selectedCategoryId]);

  useEffect(() => {
    if (linkers?.length > 0 && !selectedLinkerId) {
      setSelectedLinkerId(String(linkers[0].id));
    }
  }, [linkers, selectedLinkerId]);

  useEffect(() => {
    if (!session || !initialUrl) return;
    let active = true;
    setFetchingMeta(true);
    fetchLinkMetadata(initialUrl)
      .then((meta) => {
        if (!active || !meta) return;
        if (!initialTitle && meta.title) setName(meta.title);
        if (meta.description) setDescription(meta.description);
        if (meta.favicon_url) setFaviconUrl(meta.favicon_url);
        if (meta.og_image_url) setOgImageUrl(meta.og_image_url);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setFetchingMeta(false);
      });

    return () => {
      active = false;
    };
  }, [session, initialUrl, initialTitle]);

  if (!session) {
    const redirectTarget = encodeURIComponent(
      `${location.pathname}${location.search}`
    );
    return (
      <div
        className="d-flex justify-content-center align-items-center px-3"
        style={{ minHeight: "calc(100vh - 32px)" }}
      >
        <AppCard className="p-4 text-center" style={{ maxWidth: 420, width: "100%" }}>
          <BookmarkPlus size={28} className="mb-2" />
          <h4 className="mb-2">Inicia sesión para guardar</h4>
          <p className="text-muted small mb-3">
            Conéctate a tu cuenta de Linker para guardar este enlace en tus categorías o Linkers.
          </p>
          <Link
            to={`/login?redirect=${redirectTarget}`}
            className="btn btn-primary w-100"
          >
            Iniciar sesión
          </Link>
        </AppCard>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      setError("La URL es obligatoria.");
      return;
    }
    if (!isValidHttpUrl(url.trim())) {
      setError("Ingresa una URL válida que comience con http:// o https://.");
      return;
    }
    if (!name.trim()) {
      setError("El título es obligatorio.");
      return;
    }
    if (targetType === "category" && !selectedCategoryId) {
      setError("Selecciona una categoría.");
      return;
    }
    if (targetType === "linker" && !selectedLinkerId) {
      setError("Selecciona un Linker.");
      return;
    }

    setSaving(true);
    setError(null);

    const resolvedFavicon = faviconUrl || getFallbackFavicon(url.trim()) || null;

    if (targetType === "category") {
      const { error: insertError } = await supabase.from("links").insert({
        name: name.trim(),
        link: url.trim(),
        description: description.trim(),
        category: Number(selectedCategoryId),
        favicon_url: resolvedFavicon,
        og_image_url: ogImageUrl || null,
      });

      if (insertError) {
        setError("No se pudo guardar el enlace. Intenta nuevamente.");
        setSaving(false);
        return;
      }
      invalidateCategories();
    } else {
      const targetLinker = (linkers || []).find(
        (l) => String(l.id) === String(selectedLinkerId)
      );
      const { error: insertError } = await supabase.from("linker_items").insert({
        linker_id: selectedLinkerId,
        name: name.trim(),
        url: url.trim(),
        description: description.trim(),
        position: targetLinker?.itemCount ?? 0,
        favicon_url: resolvedFavicon,
        og_image_url: ogImageUrl || null,
        block_type: "link_button",
      });

      if (insertError) {
        setError("No se pudo agregar al Linker. Intenta nuevamente.");
        setSaving(false);
        return;
      }
      invalidateLinkers();
    }

    setSaving(false);
    setSaved(true);
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center px-3"
      style={{ minHeight: "calc(100vh - 32px)" }}
    >
      <AppCard
        className="p-4"
        style={{ maxWidth: 460, width: "100%", position: "relative" }}
      >
        <div style={{ position: "absolute", top: 14, right: 14 }}>
          <ThemeToggle placement="left" />
        </div>

        <div className="d-flex align-items-center gap-2 mb-3">
          <BookmarkPlus size={20} />
          <h4 className="mb-0">Captura rápida</h4>
        </div>

        {saved ? (
          <div className="text-center py-3">
            <CheckCircle2 size={36} className="text-success mb-2" />
            <h5>¡Enlace guardado!</h5>
            <p className="text-muted small mb-3">
              Se guardó correctamente en tu{" "}
              {targetType === "category" ? "categoría" : "Linker"}.
            </p>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary flex-fill"
                onClick={() => window.close()}
              >
                Cerrar ventana
              </button>
              <button
                type="button"
                className="btn btn-primary flex-fill"
                onClick={() =>
                  navigate(
                    targetType === "category"
                      ? `/categories/${selectedCategoryId}`
                      : "/linkers"
                  )
                }
              >
                Ver destino
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div className="btn-group btn-group-sm" role="group" aria-label="Destino">
              <button
                type="button"
                className={`btn ${
                  targetType === "category" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setTargetType("category")}
              >
                <Folder size={14} className="me-1" />
                En Categoría
              </button>
              <button
                type="button"
                className={`btn ${
                  targetType === "linker" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setTargetType("linker")}
              >
                <Layers size={14} className="me-1" />
                En Linker
              </button>
            </div>

            {targetType === "category" ? (
              <div>
                <label className="form-label small mb-1" htmlFor="qs-category">
                  Categoría *
                </label>
                <select
                  id="qs-category"
                  className="form-select form-select-sm"
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                >
                  {(categories || []).length === 0 ? (
                    <option value="">No tienes categorías aún</option>
                  ) : (
                    (categories || []).map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div>
                <label className="form-label small mb-1" htmlFor="qs-linker">
                  Linker *
                </label>
                <select
                  id="qs-linker"
                  className="form-select form-select-sm"
                  value={selectedLinkerId}
                  onChange={(e) => setSelectedLinkerId(e.target.value)}
                >
                  {(linkers || []).length === 0 ? (
                    <option value="">No tienes Linkers aún</option>
                  ) : (
                    (linkers || []).map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="form-label small mb-1" htmlFor="qs-url">
                URL *
              </label>
              <input
                id="qs-url"
                type="url"
                className="form-control form-control-sm"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                required
              />
            </div>

            <div>
              <label className="form-label small mb-1" htmlFor="qs-name">
                Título *
              </label>
              <input
                id="qs-name"
                type="text"
                className="form-control form-control-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre del enlace"
                required
              />
            </div>

            <div>
              <label className="form-label small mb-1" htmlFor="qs-desc">
                Descripción (opcional)
              </label>
              <textarea
                id="qs-desc"
                rows={2}
                className="form-control form-control-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  fetchingMeta ? "Obteniendo vista previa..." : "Breve nota..."
                }
              />
            </div>

            {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary w-100 fw-semibold"
              disabled={saving}
            >
              {saving ? "Guardando..." : "Guardar enlace"}
            </button>
          </form>
        )}
      </AppCard>
    </div>
  );
}
