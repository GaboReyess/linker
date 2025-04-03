import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { getTextColor } from "../utils/colorUtils";
import { supabase } from "../services/supabaseClient";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";

export default function CategoryCard({ category }) {
  const navigate = useNavigate();
  const textColor = getTextColor(category.color);
  const [hovered, setHovered] = useState(false);

  // Función para eliminar una categoría con confirmación
  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      `¿Seguro que deseas eliminar la categoría "${category.name}"?`
    );
    if (confirmDelete) {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", category.id);
      if (error) {
        alert("Error al eliminar la categoría.");
        console.error(error);
      } else {
        alert("Categoría eliminada con éxito.");
        window.location.reload(); // Recargar la página para actualizar la lista
      }
    }
  };

  return (
    <div className="col">
      <div
        className="card h-100 shadow category-card position-relative"
        style={{ backgroundColor: category.color, color: textColor, cursor: "pointer" }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => navigate(`/categories/${category.id}`)}
      >
        <div className={`card-body ${!category.description ? "centered-body" : ""}`}>
          <h5 className="card-title">{category.name}</h5>
          {category.description && <p className="card-text description">{category.description}</p>}
        </div>

        {/* Botones de Editar y Eliminar (solo aparecen al hacer hover) */}
        {hovered && (
          <div className="action-buttons">
            <button
              className="icon-btn edit-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/categories/${category.id}/edit`);
                }}
              >
                <FontAwesomeIcon icon={faEdit} />
              </button>
              <button
                className="icon-btn delete-btn"
                onClick={(e) => {
                e.stopPropagation();
                handleDelete();
                }}
                disabled={true}
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
              >
                <FontAwesomeIcon icon={faTrash} />
              </button>
              </div>
            )}
            </div>

            {/* Estilos personalizados */}
      <style>
        {`
          .category-card {
            transition: transform 0.2s, box-shadow 0.2s;
            padding-right: 50px; /* Espacio para los botones */
            display: flex;
            align-items: stretch; /* Hace que el contenido llene toda la altura */
          }
          .category-card:hover {
            transform: scale(1.05);
            box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
          }
          .card-body {
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            height: 100%;
          }
          .centered-body {
            justify-content: center; 
          }
          .description {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%;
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
            color: #007bff; /* Azul */
          }
          .delete-btn:hover {
            color: #dc3545; /* Rojo */
          }
        `}
      </style>
    </div>
  );
}
