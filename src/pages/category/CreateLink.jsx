import { useState, useEffect } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate, useParams } from "react-router-dom";

export default function CreateLink() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    link: "",
    description: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    console.log(`📌 ID de la categoría recibida: ${id}`);
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    console.log(`✏️ Cambiando campo ${name}:`, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim() || !form.link.trim()) {
      setError("El nombre y el enlace son obligatorios.");
      return;
    }

    console.log("📤 Enviando datos:", { ...form, category: id });

    const { error } = await supabase.from("links").insert({
      ...form,
      category: id,
    });

    if (error) {
      console.error("❌ Error al crear enlace:", error);
      setError("Error al crear el enlace.");
    } else {
      console.log("✅ Enlace creado con éxito.");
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
            <label htmlFor="name" className="form-label">Nombre</label>
            <input
              type="text"
              name="name"
              id="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              maxLength={25}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="link" className="form-label">Enlace</label>
            <input
              type="url"
              name="link"
              className="form-control"
              value={form.link}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">Descripción</label>
            <textarea
              name="description"
              className="form-control"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={50}
            />
            <small className="form-label">
              {50 - form.description.length} caracteres restantes
            </small>
          </div>

          {/* Mensajes de error o éxito */}
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Botones */}
          <div className="d-flex justify-content-center mt-4">
            <button type="submit" className="btn btn-primary me-3 px-4">Crear</button>
            <button type="button" className="btn btn-outline-secondary px-4" onClick={() => navigate(`/categories/${id}`)}>
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
