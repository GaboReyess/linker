import { useEffect, useState } from "react";
import { SketchPicker } from "react-color";
import { supabase } from "../../services/supabaseClient";
import { getTextColor } from "../../utils/colorUtils";
import AppModal from "../ui/AppModal";

const DEFAULT_COLOR = "#4F46E5";

/**
 * Modal para crear una nueva categoría sobre la vista de Categorías.
 * Bloquea el cierre y acciones repetidas mientras se guarda en Supabase.
 */
export default function CreateCategoryModal({
  isOpen,
  onClose,
  userId,
  onCreated,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [previewColor, setPreviewColor] = useState(DEFAULT_COLOR);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
      setPreviewColor(DEFAULT_COLOR);
      setError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("El nombre es obligatorio.");
      return;
    }

    let resolvedUserId = userId;
    if (!resolvedUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      resolvedUserId = user?.id ?? null;
    }

    if (!resolvedUserId) {
      setError("No se pudo obtener el usuario actual.");
      return;
    }

    setSubmitting(true);
    const { data, error: insertError } = await supabase
      .from("categories")
      .insert({
        name: trimmedName,
        description: description.trim(),
        color: previewColor,
        user_id: resolvedUserId,
      })
      .select()
      .single();

    if (insertError) {
      console.error("❌ Error al crear categoría:", insertError);
      setError("Error al crear la categoría. Intenta nuevamente.");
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
      title="Crear nueva categoría"
      subtitle="Organiza tus enlaces con un color y descripción personalizados"
      maxWidth="720px"
    >
      <form id="create-category-form" onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-md-6">
            <div className="mb-3">
              <label htmlFor="cat-name" className="form-label fw-medium">
                Nombre *
              </label>
              <input
                type="text"
                id="cat-name"
                className="form-control"
                placeholder="Ej. Desarrollo Web"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
                required
                maxLength={25}
                autoFocus
              />
            </div>

            <div className="mb-2">
              <label htmlFor="cat-description" className="form-label fw-medium">
                Descripción
              </label>
              <textarea
                id="cat-description"
                className="form-control"
                placeholder="Breve descripción de la categoría..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
                rows={4}
                maxLength={50}
              />
              <small className="text-muted">
                {50 - description.length} caracteres restantes
              </small>
            </div>
          </div>

          <div className="col-md-6 d-flex flex-column align-items-center">
            <label className="form-label fw-medium">Color</label>
            <div style={{ pointerEvents: submitting ? "none" : "auto", opacity: submitting ? 0.7 : 1 }}>
              <SketchPicker
                color={previewColor}
                onChange={(c) => setPreviewColor(c.hex)}
                disableAlpha
              />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div
            className="text-center mb-2 fw-medium"
            style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}
          >
            Vista previa
          </div>
          <div
            className="category-preview p-3 text-center"
            style={{
              backgroundColor: previewColor,
              color: getTextColor(previewColor),
              border: "1px solid var(--border-subtle)",
            }}
          >
            <h5 className="mb-1 fw-bold">{name.trim() || "Nombre de categoría"}</h5>
            {description.trim() && (
              <p className="mb-0" style={{ fontSize: "0.9rem", opacity: 0.9 }}>
                {description.trim()}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger mt-3 mb-0 py-2 app-fade-in" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 mt-4 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <button
            type="button"
            className="btn btn-outline-secondary px-4"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary px-4 fw-medium"
            disabled={submitting || !name.trim()}
          >
            {submitting ? "Creando..." : "Crear categoría"}
          </button>
        </div>
      </form>
    </AppModal>
  );
}
