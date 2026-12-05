import { useState, useEffect } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate, useParams } from "react-router-dom";
import { fetchLinkMetadata, isValidHttpUrl } from "../../services/metadataService";

export default function EditLink() {
  const { id, linkId } = useParams();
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLink = async () => {
      const { data, error: fetchError } = await supabase
        .from("links")
        .select("*")
        .eq("id", linkId)
        .single();

      if (fetchError) {
        setError("No se pudo cargar el enlace.");
      } else {
        setForm({
          name: data.name || "",
          link: data.link || "",
          description: data.description || "",
          favicon_url: data.favicon_url || "",
          og_image_url: data.og_image_url || "",
        });
      }
      setLoading(false);
    };

    fetchLink();
  }, [linkId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRefreshMetadata = async () => {
    if (!isValidHttpUrl(form.link)) return;
    setFetchingMeta(true);
    const meta = await fetchLinkMetadata(form.link);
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

    const { error: updateError } = await supabase
      .from("links")
      .update({
        name: form.name.trim(),
        link: form.link.trim(),
        description: form.description,
        favicon_url: form.favicon_url || null,
        og_image_url: form.og_image_url || null,
      })
      .eq("id", linkId);

    if (updateError) {
      setError("Error al actualizar el enlace.");
    } else {
      setSuccess("Enlace actualizado con éxito.");
      setTimeout(() => navigate(`/categories/${id}`), 1000);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card custom-card p-4 shadow-lg" id="custom-card">
        <h2 className="mb-4 text-center">Editar enlace</h2>

        {loading ? (
          <p className="text-center">Cargando...</p>
        ) : (
          <form onSubmit={handleSubmit}>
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
              <label htmlFor="link" className="form-label d-flex justify-content-between align-items-center">
                <span>Enlace</span>
                {fetchingMeta && <small className="text-muted">Detectando información...</small>}
              </label>
              <div className="input-group">
                <input
                  type="url"
                  name="link"
                  id="link"
                  className="form-control"
                  value={form.link}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={fetchingMeta || !isValidHttpUrl(form.link)}
                  onClick={handleRefreshMetadata}
                >
                  {fetchingMeta ? "..." : "Autocompletar"}
                </button>
              </div>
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

            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="d-flex justify-content-center mt-4">
              <button type="submit" className="btn btn-primary me-3 px-4">Guardar</button>
              <button
                type="button"
                className="btn btn-outline-secondary px-4"
                onClick={() => navigate(`/categories/${id}`)}
              >
                Volver
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
