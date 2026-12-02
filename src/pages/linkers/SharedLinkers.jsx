import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeProvider";
import { useAppData } from "../../context/dataContext";
import { supabase } from "../../services/supabaseClient";
import { hasSpecialAccess } from "../../utils/linkerStatus";
import LinkerCard from "../../components/linkers/LinkerCard";
import QrShareModal from "../../components/ui/QrShareModal";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import "../../utils/linkers.css";

const FILTERS = [
  { id: "all", label: "Todos" },
  { id: "special", label: "Acceso especial" },
  { id: "collaborative", label: "Compartidos conmigo" },
];

export default function SharedLinkers() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { linkers, loadingLinkers, ensureLinkers, removeLinker } = useAppData();
  const [activeFilter, setActiveFilter] = useState("all");
  const [copiedId, setCopiedId] = useState(null);
  const [qrLinker, setQrLinker] = useState(null);

  useEffect(() => {
    document.title = "Linker | Linkers Compartidos";
    ensureLinkers();
  }, [ensureLinkers]);

  const isLoading = linkers === null && loadingLinkers;

  const { specialAccessLinkers, collaborativeLinkers, visibleLinkers } =
    useMemo(() => {
      const owned = linkers || [];
      const special = owned.filter((linker) => hasSpecialAccess(linker));
      // Collaborative linkers (Package 7 / linker_members) will populate here once enabled.
      const collaborative = [];

      const byFilter = {
        all: [...special, ...collaborative],
        special,
        collaborative,
      };

      return {
        specialAccessLinkers: special,
        collaborativeLinkers: collaborative,
        visibleLinkers: byFilter[activeFilter] || [],
      };
    }, [linkers, activeFilter]);

  const counts = {
    all: specialAccessLinkers.length + collaborativeLinkers.length,
    special: specialAccessLinkers.length,
    collaborative: collaborativeLinkers.length,
  };

  const handleCopy = (slug, linkerId) => {
    const url = `${window.location.origin}/l/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(linkerId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleDelete = async (linkerId, title) => {
    const confirmDelete = window.confirm(
      `¿Seguro que deseas eliminar el Linker "${title}"? Esto no se puede deshacer.`
    );
    if (!confirmDelete) return;
    const { error } = await supabase.from("linkers").delete().eq("id", linkerId);
    if (error) {
      alert("Error al eliminar el Linker.");
      console.error(error);
    } else {
      removeLinker(linkerId);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Linkers Compartidos"
        subtitle="Linkers propios con acceso protegido o vigencia temporal, y espacios donde colaboras."
        action={
          <Link to="/linkers" className="btn btn-outline-dark">
            Ver Mis Linkers
          </Link>
        }
      />

      <div
        className="shared-filter-pills mb-4"
        role="tablist"
        aria-label="Filtrar Linkers compartidos"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={activeFilter === filter.id}
            className={`shared-filter-pill ${
              activeFilter === filter.id ? "is-active" : ""
            }`}
            onClick={() => setActiveFilter(filter.id)}
          >
            <span>{filter.label}</span>
            <span className="shared-filter-count">{counts[filter.id]}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="col">
              <div
                className="skeleton skeleton-card"
                style={{ height: 180 }}
              ></div>
            </div>
          ))}
        </div>
      ) : visibleLinkers.length === 0 ? (
        <div className="linker-empty-state">
          <h3>
            {activeFilter === "collaborative"
              ? "Aún no tienes Linkers compartidos contigo"
              : "No hay Linkers en esta sección"}
          </h3>
          <p>
            {activeFilter === "collaborative"
              ? "Cuando otros usuarios te inviten a colaborar en un Linker, aparecerá aquí."
              : "Aquí verás tus Linkers con PIN o fecha de expiración y los Linkers donde participas como colaborador."}
          </p>
          <Link to="/linkers" className="btn btn-primary px-4 py-2">
            Ir a Mis Linkers
          </Link>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {visibleLinkers.map((linker) => (
            <div key={linker.id} className="col">
              <LinkerCard
                linker={linker}
                theme={theme}
                copiedId={copiedId}
                onCopy={handleCopy}
                onQr={(item) => setQrLinker(item)}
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
    </PageContainer>
  );
}
