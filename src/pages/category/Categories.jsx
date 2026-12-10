import { useEffect, useState } from "react";
import { supabase } from "../../services/supabaseClient";
import { useAppData } from "../../context/dataContext";
import CategoryCard from "../../components/CategoryCard";
import CreateCategoryModal from "../../components/category/CreateCategoryModal";
import QuickCaptureModal from "../../components/tools/QuickCaptureModal";
import ImportBookmarksModal from "../../components/tools/ImportBookmarksModal";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";

export default function Categories({ initialCreateOpen = false }) {
  const { categories, loadingCategories, ensureCategories, addCategory, invalidateCategories } = useAppData();
  const [userId, setUserId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(initialCreateOpen);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [showImportBookmarks, setShowImportBookmarks] = useState(false);

  useEffect(() => {
    document.title = "Linker | Mis Categorías";
    ensureCategories();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, [ensureCategories]);

  const isLoading = categories === null || loadingCategories;
  const list = categories || [];

  return (
    <PageContainer>
      <PageHeader
        title="Mis Categorías"
        subtitle="Tu biblioteca privada para guardar y ordenar enlaces por temas. Luego podrás usarlos en tus Linkers."
        action={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowImportBookmarks(true)}
            >
              Importar marcadores
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowQuickCapture(true)}
            >
              Captura rápida
            </button>
            <button
              type="button"
              className="btn btn-outline-dark"
              id="add-info"
              onClick={() => setShowCreateModal(true)}
            >
              Crear Categoría
            </button>
          </>
        }
      />

      <div className="row row-cols-1 row-cols-md-4 g-4">
        {isLoading ? (
          [...Array(4)].map((_, index) => (
            <div key={index} className="col">
              <div className="skeleton skeleton-card">
                <div className="skeleton skeleton-title mb-2"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-button mt-3"></div>
              </div>
            </div>
          ))
        ) : list.length === 0 ? (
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
          list.map((cat) => <CategoryCard key={cat.id} category={cat} />)
        )}
      </div>

      <ImportBookmarksModal
        isOpen={showImportBookmarks}
        onClose={() => setShowImportBookmarks(false)}
        userId={userId}
        existingCategories={list}
        onImported={async () => {
          invalidateCategories();
          await ensureCategories(true);
        }}
      />

      <QuickCaptureModal
        isOpen={showQuickCapture}
        onClose={() => setShowQuickCapture(false)}
      />

      <CreateCategoryModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        userId={userId}
        onCreated={addCategory}
      />
    </PageContainer>
  );
}
