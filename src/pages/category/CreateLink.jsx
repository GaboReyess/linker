import { useState, useEffect, useRef } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate, useParams } from "react-router-dom";
import { fetchLinkMetadata, isValidHttpUrl } from "../../services/metadataService";

export default function CreateLink() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    link: "",
    description: "",
    favicon_url: "",
    og_image_url: "",
  });
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const lastFetchedUrlRef = useRef("");

  const runMetadataFetch = async (urlValue, force = false) => {
    const trimmed = urlValue.trim();
    if (!isValidHttpUrl(trimmed)) return;
    if (!force && lastFetchedUrlRef.current === trimmed) return;

    lastFetchedUrlRef.current = trimmed;
    setFetchingMeta(true);
    const meta = await fetchLinkMetadata(trimmed);
    setFetchingMeta(false);

    setForm((prev) => ({
      ...prev,
      name: prev.name.trim() ? prev.name : meta.title.slice(0, 60),
      description: prev.description.trim()
        ? prev.description
        : meta.description.slice(0, 160),
      favicon_url: meta.favicon_url || prev.favicon_url,
      og_image_url: meta.og_image_url || prev.og_image_url,
    }));
  };

  useEffect(() => {
    const trimmed = form.link.trim();
    if (!isValidHttpUrl(trimmed)) return;
    const timer = setTimeout(() => {
      runMetadataFetch(trimmed, false);
    }, 650);
    return () => clearTimeout(timer);
  }, [form.link]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim() || !form.link.trim()) {
      setError("El nombre y el enlace son obligatorios.");
      return;
    }

    if (!isValidHttpUrl(form.link.trim())) {
      setError("Ingresa una URL válida que comience con http:// o https://.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      link: form.link.trim(),
      description: form.description,
      category: id,
      favicon_url: form.favicon_url || null,
      og_image_url: form.og_image_url || null,
    };

    const { error: insertError } = await supabase.from("links").insert(payload);

    if (insertError) {
      setError("Error al crear el enlace.");
    } else {
      setSuccess("Enlace creado con éxito.");
      setTimeout(() => navigate(`/categories/${id}`), 1000);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card custom-card p-4 shadow-lg" id="custom-card">
        <h2 className="mb-4 text-center">Crear nuevo enlace</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="link" className="form-label d-flex justify-content-between align-items-center">
              <span>Enlace</span>
              {fetchingMeta && (
                <small className="text-muted">Detectando información...</small>
              )}
            </label>
            <div className="input-group">
              <input
                type="url"
                name="link"
                id="link"
                className="form-control"
                placeholder="https://ejemplo.com"
                value={form.link}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={fetchingMeta || !isValidHttpUrl(form.link)}
                onClick={() => runMetadataFetch(form.link, true)}
                title="Autocompletar datos del enlace"
              >
                {fetchingMeta ? "..." : "Autocompletar"}
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="name" className="form-label">Nombre</label>
            <input
              type="text"
              name="name"
              id="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              maxLength={60}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">Descripción</label>
            <textarea
              name="description"
              id="description"
              className="form-control"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={160}
            />
            <small className="form-label">
              {160 - form.description.length} caracteres restantes
            </small>
          </div>

          {(form.favicon_url || form.og_image_url) && (
            <div className="mb-3 p-2 border rounded d-flex align-items-center gap-2 bg-body-tertiary">
              {form.favicon_url && (
                <img
                  src={form.favicon_url}
                  alt="Favicon"
                  style={{ width: 24, height: 24, borderRadius: 4, objectFit: "cover" }}
                />
              )}
              <small className="text-muted text-truncate">
                Vista previa del icono
              </small>
            </div>
          )}

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="d-flex justify-content-center mt-4">
            <button type="submit" className="btn btn-primary me-3 px-4">Crear</button>
            <button
              type="button"
              className="btn btn-outline-secondary px-4"
              onClick={() => navigate(`/categories/${id}`)}
            >
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
