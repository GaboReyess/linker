import { useState, useEffect, useRef } from "react";
import { fetchLinkMetadata, isValidHttpUrl } from "../../services/metadataService";

/**
 * Formulario compacto para agregar un enlace nuevo a un Linker
 * con extracción automática de metadatos Open Graph.
 */
export default function QuickLinkInput({ onAdd, subtitle }) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [fetching, setFetching] = useState(false);
  const lastFetchedRef = useRef("");

  const loadMetadata = async (targetUrl, force = false) => {
    const trimmed = targetUrl.trim();
    if (!isValidHttpUrl(trimmed)) return;
    if (!force && lastFetchedRef.current === trimmed) return;

    lastFetchedRef.current = trimmed;
    setFetching(true);
    const meta = await fetchLinkMetadata(trimmed);
    setFetching(false);

    setName((prev) => (prev.trim() ? prev : meta.title.slice(0, 60)));
    setDescription((prev) => (prev.trim() ? prev : meta.description.slice(0, 140)));
    if (meta.favicon_url) setFaviconUrl(meta.favicon_url);
    if (meta.og_image_url) setOgImageUrl(meta.og_image_url);
  };

  useEffect(() => {
    const trimmed = url.trim();
    if (!isValidHttpUrl(trimmed)) return;
    const timer = setTimeout(() => {
      loadMetadata(trimmed, false);
    }, 650);
    return () => clearTimeout(timer);
  }, [url]);

  const handleAdd = () => {
    if (!name.trim() || !isValidHttpUrl(url.trim())) return;
    onAdd({
      name: name.trim(),
      url: url.trim(),
      description: description.trim(),
      category_name: categoryName.trim(),
      favicon_url: faviconUrl,
      og_image_url: ogImageUrl,
    });
    setUrl("");
    setName("");
    setDescription("");
    setCategoryName("");
    setFaviconUrl("");
    setOgImageUrl("");
    lastFetchedRef.current = "";
  };

  return (
    <div className="app-card p-4 mb-4 w-100">
      <h5 className="mb-2">Agregar link nuevo</h5>
      {subtitle && <small className="form-text text-muted d-block mb-3">{subtitle}</small>}

      <div className="mb-2">
        <div className="input-group input-group-sm">
          <input
            type="url"
            className="form-control"
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={fetching || !isValidHttpUrl(url)}
            onClick={() => loadMetadata(url, true)}
            title="Autocompletar datos del enlace"
          >
            {fetching ? "..." : "Autocompletar"}
          </button>
        </div>
        {fetching && <small className="text-muted">Detectando información...</small>}
      </div>

      <div className="mb-2">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Nombre del link"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="mb-2">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Descripción (opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="mb-2">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Categoría (opcional)"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="btn btn-sm btn-outline-primary w-100"
        onClick={handleAdd}
        disabled={!name.trim() || !url.trim()}
      >
        + Agregar al Linker
      </button>
    </div>
  );
}
