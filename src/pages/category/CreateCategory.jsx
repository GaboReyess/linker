import { useState, useEffect } from "react";
import { SketchPicker } from "react-color";
import { supabase } from "../../services/supabaseClient";
import { useNavigate } from "react-router-dom";
import { getTextColor } from "../../utils/colorUtils";

export default function CreateCategory() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    color: "#4F46E5",
  });

  const [previewColor, setPreviewColor] = useState(form.color); // Estado temporal para la preview
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleColorChange = (color) => {
    setPreviewColor(color.hex); // Solo afecta la preview, no el form real
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (!userId) {
      setError("No se pudo obtener el usuario actual.");
      return;
    }

    // Se guarda el color seleccionado en el formulario
    const { error } = await supabase.from("categories").insert({
      ...form,
      color: previewColor, // Guardamos el color de la preview
      user_id: userId,
    });

    if (error) {
      console.error("❌ Error al crear categoría:", error);
      setError("Error al crear la categoría.");
    } else {
      setSuccess("Categoría creada con éxito.");
      setTimeout(() => navigate("/categories"), 1000);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="card p-5 shadow-lg" id="category-card">
        <h2 className="mb-4 text-center">Crear nueva categoría</h2>

        <form onSubmit={handleSubmit}>
          <div className="row">
            {/* Columna izquierda (Nombre y Descripción) */}
            <div className="col-md-7">
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Nombre
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={25}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Descripción
                </label>
                <textarea
                  name="description"
                  className="form-control"
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                  maxLength={50}
                />
              </div>
              <small className="form-label">
              {50 - form.description.length} caracteres restantes
            </small>
            </div>

            {/* Columna derecha (Selector de Color) */}
            <div className="col-md-5 d-flex flex-column align-items-center">
              <label htmlFor="color" className="form-label">
                Color
              </label>
              <SketchPicker
                color={previewColor} // Usamos el estado temporal
                onChange={handleColorChange}
                disableAlpha
              />
            </div>
          </div>

           {/* Vista previa de la categoría */}
           <div className="preview-container mt-4">
            <h5 className="text-center">Vista previa</h5>
            <div
              className="white shadow category-preview"
              style={{ 
                backgroundColor: previewColor,
                  color: getTextColor(previewColor), // 
                  fontWeight: "bold",
                  border: "1px solid #ccc",
                  borderRadius: "5px",
              }}
            >
              <div className="card-body text-center">
                <h5 className="card-title">
                  {form.name || "Nombre de categoría"}
                </h5>
                {form.description && (
                  <p className="card-text">{form.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Mensajes de error o éxito */}
          {error && <div className="alert alert-danger mt-3">{error}</div>}
          {success && <div className="alert alert-success mt-3">{success}</div>}

          {/* Botones */}
          <div className="d-flex justify-content-center mt-4">
            <button type="submit" className="btn btn-primary me-3 px-4">
              Crear
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary px-4"
              onClick={() => navigate("/categories")}
            >
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
