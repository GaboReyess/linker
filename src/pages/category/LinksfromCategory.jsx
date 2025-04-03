import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";

export default function LinksfromCategory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredLink, setHoveredLink] = useState(null);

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

  const handleDelete = async (linkId) => {
    const confirmDelete = window.confirm("¿Seguro que deseas eliminar este enlace?");
    if (confirmDelete) {
      const { error } = await supabase.from("links").delete().eq("id", linkId);
      if (error) {
        alert("Error al eliminar el enlace.");
        console.error(error);
      } else {
        alert("Enlace eliminado con éxito.");
        setLinks(links.filter((link) => link.id !== linkId));
      }
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        {loading ? (
          <div className="skeleton skeleton-title"></div>
        ) : (
          <div>
            <h2 style={{ color: category?.color }}>{category?.name || "Categoría no encontrada"}</h2>
            {category?.description && <p>{category.description}</p>}
          </div>
        )}
        <div>
          <Link to="/categories" className="btn btn-outline-secondary me-2">
            Volver
          </Link>
          <Link
            to={`/categories/${id}/create-link`}
            className="btn btn-outline-dark"
            id="add-info"
          >
            Agregar Enlace
          </Link>
        </div>
      </div>

      <hr />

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
              <div
                key={link.id}
                className="col"
                onMouseEnter={() => setHoveredLink(link.id)}
                onMouseLeave={() => setHoveredLink(null)}
              >
                <div className="card link-card position-relative">
                  <a href={link.link} className="card-body text-decoration-none" target="_blank">
                    <h5 className="card-title">{link.name}</h5>
                    <p className="card-text">{link.description}</p>
                  </a>

                  {hoveredLink === link.id && (
                    <div className="action-buttons">
                      <button
                        className="icon-btn edit-btn"
                        id="btn-edit"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/categories/${id}/edit-link/${link.id}`);
                        }}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        className="icon-btn delete-btn"
                        id="btn-delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(link.id);
                        }}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-center w-100">⚠️ No hay enlaces en esta categoría.</p>
          )}
        </div>
      )}

      <style>
        {`
          .link-card {
            position: relative;
            padding-right: 50px;
            transition: transform 0.2s, box-shadow 0.2s;
          }
          .link-card:hover {
            transform: scale(1.05);
            box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
          }
          .action-buttons {
            position: absolute;
            top: 50%;
            right: 10px;
            transform: translateY(-50%);
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          .icon-btn {
            background: transparent;
            border: none;
            color: inherit;
            font-size: 1.2rem;
            cursor: pointer;
            transition: transform 0.2s, color 0.2s;
          }
          .icon-btn:hover {
            transform: scale(1.2);
          }
          .edit-btn:hover {
            color: #007bff;
          }
          .delete-btn:hover {
            color: #dc3545;
          }
        `}
      </style>
    </div>
  );
}
