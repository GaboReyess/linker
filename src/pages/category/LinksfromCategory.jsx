import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";

export default function LinksfromCategory() {
  const { id } = useParams();
  const [links, setLinks] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log(`📡 Fetching data for category ID: ${id}`);

    const fetchLinksAndCategory = async () => {
      // Obtener la categoría
      const { data: categoryData, error: categoryError } = await supabase
        .from("categories")
        .select("*")
        .eq("id", id)
        .single();

      if (categoryError) {
        console.error("❌ Error al obtener la categoría:", categoryError);
        setLoading(false);
        return;
      }

      console.log("✅ Categoría obtenida:", categoryData);
      setCategory(categoryData);

      // Obtener los enlaces de la categoría
      const { data: linksData, error: linksError } = await supabase
        .from("links")
        .select("*")
        .eq("category", id);

      if (linksError) {
        console.error("❌ Error al obtener los enlaces:", linksError);
      }

      console.log("✅ Enlaces obtenidos:", linksData);
      setLinks(linksData || []);
      setLoading(false);
    };

    fetchLinksAndCategory();
  }, [id]);

  // Actualizar el título después de obtener la categoría
  useEffect(() => {
    if (category) {
      document.title = `${category.name} | Links`;
    }
  }, [category]);

  return (
    <div className="container mt-4">
      {loading ? (
        <p>⏳ Cargando...</p>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 style={{ color: category?.color }}>
              {category?.name || "Categoría no encontrada"}
            </h2>
            <div>
              <Link to="/categories" className="btn btn-outline-secondary me-2">
                Volver
              </Link>
              <Link to={`/categories/${id}/create-link`} className="btn btn-outline-dark" id="add-info">
                Agregar Enlace
              </Link>
            </div>
          </div>
          <div className="list-group">
            {links.length > 0 ? (
              links.map((link) => (
                <a key={link.id} href={link.link} className="list-group-item list-group-item-action">
                  <h5 className="mb-1">{link.name}</h5>
                  <p className="mb-1">{link.description}</p>
                </a>
              ))
            ) : (
              <p>⚠️ No hay enlaces en esta categoría.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
