import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import { useAppData } from "../../context/dataContext";
import "../../utils/linkers.css";
import LinkerCard from "../../components/linkers/LinkerCard";
import LinkerPeopleModal from "../../components/linkers/LinkerPeopleModal";
import QrShareModal from "../../components/ui/QrShareModal";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";

export default function Linkers() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { linkers, loadingLinkers, ensureLinkers, removeLinker } = useAppData();
  const [copiedId, setCopiedId] = useState(null);
  const [qrLinker, setQrLinker] = useState(null);
  const [peopleLinker, setPeopleLinker] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    document.title = "Linker | Mis Linkers";
    ensureLinkers();
    supabase?.auth?.getUser?.().then((res) => {
      setCurrentUserId(res?.data?.user?.id || null);
    });
  }, [ensureLinkers]);

  const isLoading = linkers === null || loadingLinkers;
  const list = linkers || [];

  const handleDelete = async (linkerId, title) => {
    const confirmDelete = window.confirm(`¿Seguro que deseas eliminar el Linker "${title}"? Esto no se puede deshacer.`);
    if (!confirmDelete) return;
    const { error } = await supabase.from("linkers").delete().eq("id", linkerId);
    if (error) { alert("Error al eliminar el Linker."); console.error(error); }
    else { removeLinker(linkerId); }
  };

  const copyLink = (slug, linkerId) => {
    const url = `${window.location.origin}/l/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(linkerId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Mis Linkers"
        subtitle="Páginas públicas o con PIN (/l/...) para compartir colecciones de tus enlaces con quien quieras."
        action={<Link to="/linkers/create" className="btn btn-primary" id="add-info">Crear Linker</Link>}
      />

      {isLoading ? (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="col">
              <div className="skeleton skeleton-card" style={{ height: 180 }}></div>
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="linker-empty-state">
          <h3>Aún no hay Linkers</h3>
          <p>Crea tu primer Linker para compartirlo fácilmente.</p>
          <Link to="/linkers/create" className="btn btn-primary px-4 py-2">
            Crear mi primer Linker
          </Link>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {list.map((linker) => (
            <div key={linker.id} className="col">
              <LinkerCard
                linker={linker}
                theme={theme}
                copiedId={copiedId}
                onCopy={copyLink}
                onQr={(item) => setQrLinker(item)}
                onPeople={(item) => setPeopleLinker(item)}
                onEdit={(id) => navigate(`/linkers/${id}/edit`)}
                onDelete={handleDelete}
              />
            </div>
          ))}
        </div>
      )}
      <QrShareModal
        isOpen={Boolean(qrLinker)}
        onClose={() => setQrLinker(null)}
        url={qrLinker ? window.location.origin + "/l/" + qrLinker.slug : ""}
        title={qrLinker?.title || ""}
        initialColor={qrLinker?.theme_color || "#4F46E5"}
      />
      <LinkerPeopleModal
        isOpen={Boolean(peopleLinker)}
        onClose={() => setPeopleLinker(null)}
        linker={peopleLinker}
        currentUserId={currentUserId}
        canManage={true}
      />
    </PageContainer>
  );
}
