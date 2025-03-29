import { useState, useEffect } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function CreateCategory() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    color: "#4F46E5",
  });
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!userId) {
      setError("No se pudo obtener el usuario actual.");
      return;
    }

    const { error } = await supabase.from("categories").insert({
      ...form,
      user: userId,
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
    <div className="container mt-5" style={{ maxWidth: "600px" }}>
      <h2 className="mb-4 text-center">Crear nueva categoría</h2>
      <form onSubmit={handleSubmit} className="p-4 shadow rounded bg-light">
        <div className="mb-3">
          <label htmlFor="name" className="form-label">Nombre</label>
          <input
            type="text"
            name="name"
            id="name"
            className="form-control"
            value={form.name}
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
          />
        </div>

        <div className="mb-3">
          <label htmlFor="color" className="form-label">Color</label>
          <input
            type="color"
            name="color"
            className="form-control form-control-color"
            value={form.color}
            onChange={handleChange}
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <button type="submit" className="btn btn-primary w-100 rounded-pill">
          Crear categoría
        </button>
      </form>
    </div>
  );
}
