import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import { useAppData } from "../../context/dataContext";
import { getTextColor } from "../../utils/colorUtils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faCopy, faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons";
import "../../utils/linkers.css";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";

export default function Linkers() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { linkers, loadingLinkers, ensureLinkers, removeLinker } = useAppData();
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    document.title = "Linker | Mis Linkers";
    ensureLinkers();
  }, [ensureLinkers]);

  const isLoading = linkers === null && loadingLinkers;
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
      <PageHeader title="Mis Linkers" action={<Link to="/linkers/create" className="btn btn-outline-dark" id="add-info">Crear Linker</Link>} />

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
          <p>Crea mi primer Linker para compartirlo fácilmente.</p>
          <Link to="/linkers/create" className="btn btn-primary px-4 py-2">
            Crear mi primer Linker
          </Link>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {list.map((linker) => (
            <div key={linker.id} className="col">
              <div className={`card linker-card h-100 ${theme === "dark" ? "bg-dark text-light" : ""}`}>
                <div
                  className="linker-card-header"
                  style={{
                    background: linker.theme_color || "#4F46E5",
                    color: getTextColor(linker.theme_color || "#4F46E5"),
                  }}
                >
                  <h5 className="mb-1 fw-bold">{linker.title}</h5>
                  <span className="linker-card-slug">/l/{linker.slug}</span>
                </div>
                <div className="linker-card-body">
                  {linker.description && <p className="small mb-2" style={{ opacity: 0.7 }}>{linker.description}</p>}
                  <span className="badge bg-secondary">
                    {linker.itemCount} {linker.itemCount === 1 ? "link" : "links"}
                  </span>
                </div>
                <div className="linker-card-actions">
                  <button className="btn btn-sm btn-outline-primary copy-link-btn" onClick={() => copyLink(linker.slug, linker.id)} title="Copiar link">
                    <FontAwesomeIcon icon={faCopy} />
                    {copiedId === linker.id && <span className="copy-link-tooltip">¡Copiado!</span>}
                  </button>
                  <a href={`/l/${linker.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-secondary" title="Ver Linker">
                    <FontAwesomeIcon icon={faExternalLinkAlt} />
                  </a>
                  <button className="btn btn-sm btn-outline-warning" onClick={() => navigate(`/linkers/${linker.id}/edit`)} title="Editar">
                    <FontAwesomeIcon icon={faEdit} />
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(linker.id, linker.title)} title="Eliminar">
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
