import { useNavigate } from 'react-router-dom';

export default function CategoryCard({ category }) {
  const navigate = useNavigate();

  return (
    <div className="col">
      <div 
        className="card text-white h-100 shadow category-card"
        style={{ backgroundColor: category.color, cursor: 'pointer' }}
        onClick={() => navigate(`/categories/${category.id}`)}
      >
        <div className="card-body">
          <h5 className="card-title">{category.name}</h5>
          <p className="card-text">{category.description}</p>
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
        `}
      </style>
    </div>
  );
}
