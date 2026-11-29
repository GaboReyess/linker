import { useEffect, useState } from "react";
import { supabase } from "../../services/supabaseClient";
import CategoryCard from "../../components/CategoryCard";
import CreateCategoryModal from "../../components/category/CreateCategoryModal";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";

export default function Categories({ initialCreateOpen = false }) {
  const [categories, setCategories] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(initialCreateOpen);

  useEffect(() => {
    document.title = "Linker | Mis Categorías";
    const fetchUserAndCategories = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id);

      if (error) console.error("Error al obtener categorías:", error);
      else setCategories(data || []);

      setLoading(false);
    };

    fetchUserAndCategories();
  }, []);

  const handleCategoryCreated = (newCategory) => {
    if (!newCategory) return;
    setCategories((prev) => [...prev, newCategory]);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Mis Categorías"
        action={
          <button
            type="button"
            className="btn btn-outline-dark"
            id="add-info"
            onClick={() => setShowCreateModal(true)}
          >
            Crear Categoría
          </button>
        }
      />

      <div className="row row-cols-1 row-cols-md-4 g-4">
        {loading ? (
          [...Array(4)].map((_, index) => (
            <div key={index} className="col">
              <div className="skeleton skeleton-card">
                <div className="skeleton skeleton-title mb-2"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-button mt-3"></div>
              </div>
            </div>
          ))
        ) : categories.length === 0 ? (
          <div className="col-12 text-center py-5">
            <p className="text-muted mb-3">Aún no hay categorías creadas.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              Crear mi primera categoría
            </button>
          </div>
        ) : (
          categories.map((cat) => <CategoryCard key={cat.id} category={cat} />)
        )}
      </div>

      <CreateCategoryModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        userId={userId}
        onCreated={handleCategoryCreated}
      />
    </PageContainer>
  );
}
