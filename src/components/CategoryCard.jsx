import { Link } from 'react-router-dom'

export default function CategoryCard({ category }) {
  return (
    <div className="col-md-4 mb-4">
      <div
        className="card text-white h-100 shadow"
        style={{ backgroundColor: category.color }}
      >
        <div className="card-body">
          <h5 className="card-title">{category.name}</h5>
          <p className="card-text">{category.description}</p>
        </div>
        <div className="card-footer bg-transparent border-top-0">
          <Link to={`/categories/${category.id}`} className="btn btn-light btn-sm">
            Ver enlaces
          </Link>
        </div>
      </div>
    </div>
  )
}
