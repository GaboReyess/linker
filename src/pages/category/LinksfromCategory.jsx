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

  useEffect(() => {
    if (category) {
      document.title = `${category.name} | Links`;
    }
  }, [category]);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        {loading ? (
          <div className="skeleton skeleton-title"></div>
        ) : (
          <h2 style={{ color: category?.color }}>
            {category?.name || "Categoría no encontrada"}
          </h2>
        )}
        <div>
          <Link to="/categories" className="btn btn-outline-secondary me-2">
            Volver
          </Link>
          <Link to={`/categories/${id}/create-link`} className="btn btn-outline-dark">
            Agregar Enlace
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="col">
              <div className="skeleton skeleton-card"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {links.length > 0 ? (
            links.map((link) => (
              <div key={link.id} className="col">
                <a href={link.link} className="card link-card text-decoration-none">
                  <div className="card-body">
                    <h5 className="card-title">{link.name}</h5>
                    <p className="card-text">{link.description}</p>
                  </div>
                </a>
              </div>
            ))
          ) : (
            <p className="text-center w-100">⚠️ No hay enlaces en esta categoría.</p>
          )}
        </div>
      )}
    </div>
  );
}
