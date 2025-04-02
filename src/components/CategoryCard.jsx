import { useNavigate } from 'react-router-dom';
import { getTextColor } from '../utils/colorUtils'; // Importamos la función

export default function CategoryCard({ category }) {
  const navigate = useNavigate();
  const textColor = getTextColor(category.color); // Determina si el texto debe ser negro o blanco

  return (
    <div className="col">
      <div 
        className="card h-100 shadow category-card"
        style={{ 
          backgroundColor: category.color, 
          color: textColor, // Aplica el color de texto dinámico
          cursor: 'pointer' 
        }}
        onClick={() => navigate(`/categories/${category.id}`)}
      >
        <div className="card-body">
          <h5 className="card-title">{category.name}</h5>
          <p className="card-text description">{category.description}</p> {/* Aplica la clase de truncado */}
        </div>
      </div>

      {/* Estilos personalizados */}
      <style>
        {`
          .category-card {
            transition: transform 0.2s, box-shadow 0.2s;
          }
          .category-card:hover {
            transform: scale(1.05);
            box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
          }
          .description {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%; /* Asegura que el texto no exceda el límite del contenedor */
          }
        `}
      </style>
    </div>
  );
}
