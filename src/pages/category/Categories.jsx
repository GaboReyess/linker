import { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import CategoryCard from '../../components/CategoryCard';
import { Link } from 'react-router-dom';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Linker | Categorías';
    const fetchUserAndCategories = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user', user.id);

      if (error) console.error('Error al obtener categorías:', error);
      else setCategories(data);

      setLoading(false);
    };

    fetchUserAndCategories();
  }, []);

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Tus Categorías</h2>
        <Link to="/categories/create" className="btn btn-outline-dark" id='add-info'>
          Crear Categoría
        </Link>
      </div>
      <div className="row row-cols-1 row-cols-md-4 g-4">
        {loading ? (
          [...Array(4)].map((_, index) => (
            <div key={index} className="col">
              <div className="card p-3 shadow-sm">
                <div className="skeleton skeleton-title mb-2"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-button mt-3"></div>
              </div>
            </div>
          ))
        ) : (
          categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))
        )}
      </div>
    </div>
  );
}
