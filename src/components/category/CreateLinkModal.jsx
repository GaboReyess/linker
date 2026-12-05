import { useState, useEffect, useRef } from "react";
import { supabase } from "../../services/supabaseClient";
import { fetchLinkMetadata, isValidHttpUrl } from "../../services/metadataService";
import AppModal from "../ui/AppModal";

/**
 * Modal para crear un nuevo enlace dentro de una categoría,
 * superpuesto con fondo difuminado y detección automática de datos.
 */
export default function CreateLinkModal({
  isOpen,
  onClose,
  categoryId,
  categoryName,
  onCreated,
}) {
  const [form, setForm] = useState({
    name: "",
    link: "",
    description: "",
    favicon_url: "",
    og_image_url: "",
  });
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const lastFetchedUrlRef = useRef("");

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: "",
        link: "",
        description: "",
        favicon_url: "",
        og_image_url: "",
      });
      setFetchingMeta(false);
      setSubmitting(false);
      setError(null);
      lastFetchedUrlRef.current = "";
    }
  }, [isOpen]);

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
    if (!isOpen) return;
    const trimmed = form.link.trim();
    if (!isValidHttpUrl(trimmed)) return;
    const timer = setTimeout(() => {
      runMetadataFetch(trimmed, false);
    }, 650);
    return () => clearTimeout(timer);
  }, [form.link, isOpen]);

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!form.name.trim() || !form.link.trim()) {
      setError("El nombre y el enlace son obligatorios.");
      return;
    }

    if (!isValidHttpUrl(form.link.trim())) {
      setError("Ingresa una URL válida que comience con http:// o https://.");
      return;
    }

    setSubmitting(true);
    const { data, error: insertError } = await supabase
      .from("links")
      .insert({
        name: form.name.trim(),
        link: form.link.trim(),
        description: form.description,
        category: categoryId,
        favicon_url: form.favicon_url || null,
        og_image_url: form.og_image_url || null,
      })
      .select()
      .single();

    if (insertError) {
      setError("Error al crear el enlace. Intenta nuevamente.");
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onCreated?.(data);
    onClose?.();
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={handleClose}
      disableClose={submitting}
      title="Agregar nuevo enlace"
      subtitle={categoryName ? `Categoría: ${categoryName}` : "Guarda un enlace en esta categoría"}
      maxWidth="540px"
    >
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="modal-link-url" className="form-label fw-medium d-flex justify-content-between align-items-center">
            <span>Enlace *</span>
            {fetchingMeta && <small className="text-muted">Detectando información...</small>}
          </label>
          <div className="input-group">
            <input
              type="url"
              name="link"
              id="modal-link-url"
              className="form-control"
              placeholder="https://ejemplo.com"
              value={form.link}
              onChange={handleChange}
              disabled={submitting}
              required
              autoFocus
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={submitting || fetchingMeta || !isValidHttpUrl(form.link)}
              onClick={() => runMetadataFetch(form.link, true)}
              title="Autocompletar datos del enlace"
            >
              {fetchingMeta ? "..." : "Autocompletar"}
            </button>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="modal-link-name" className="form-label fw-medium">
            Nombre *
          </label>
          <input
            type="text"
            name="name"
            id="modal-link-name"
            className="form-control"
            placeholder="Ej. Repositorio del proyecto"
            value={form.name}
            onChange={handleChange}
            disabled={submitting}
            maxLength={60}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="modal-link-description" className="form-label fw-medium">
            Descripción
          </label>
          <textarea
            name="description"
            id="modal-link-description"
            className="form-control"
            placeholder="Breve descripción del enlace..."
            value={form.description}
            onChange={handleChange}
            disabled={submitting}
            rows={3}
            maxLength={160}
          />
          <small className="text-muted">
            {160 - form.description.length} caracteres restantes
          </small>
        </div>

        {form.favicon_url && (
          <div className="mb-3 p-2 border rounded d-flex align-items-center gap-2 bg-body-tertiary">
            <img
              src={form.favicon_url}
              alt="Favicon"
              style={{ width: 24, height: 24, borderRadius: 4, objectFit: "cover" }}
            />
            <small className="text-muted text-truncate">
              Vista previa del icono
            </small>
          </div>
        )}

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary px-4" disabled={submitting}>
            {submitting ? "Guardando..." : "Crear enlace"}
          </button>
        </div>
      </form>
    </AppModal>
  );
}
