import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light px-4">
      <Link className="navbar-brand" to="/">
        Linker
      </Link>
      <div className="collapse navbar-collapse">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/">
              Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/categories">
              Categorías
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/categories/create">
              + Nueva Categoría
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/perfil">
              Perfil
            </Link>
          </li>
          <li className="nav-item">
            <button
              className="btn btn-outline-danger ms-3"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
