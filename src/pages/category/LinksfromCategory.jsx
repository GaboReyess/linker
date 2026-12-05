import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { useTheme } from "../../context/ThemeProvider";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faTh,
  faList,
  faGripHorizontal,
} from "@fortawesome/free-solid-svg-icons";
import "../../utils/linksfromcategory.css";
import CreateLinkModal from "../../components/category/CreateLinkModal";
import QrShareModal from "../../components/ui/QrShareModal";
import { Activity, QrCode } from "lucide-react";
import LinkHealthBadge from "../../components/ui/LinkHealthBadge";
import { checkLinksHealth } from "../../services/healthCheckService";

function getFaviconUrl(link) {
  try {
    const url = new URL(link);
    return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=64`;
  } catch {
    return "https://www.google.com/s2/favicons?domain=example.com&sz=64";
  }
}

export default function LinksfromCategory() {
  const { id } = useParams();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredLink, setHoveredLink] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [qrLink, setQrLink] = useState(null);
  const [healthResults, setHealthResults] = useState({});
  const [checkingHealth, setCheckingHealth] = useState(false);
 const [view, setView] = useState(
    localStorage.getItem('preferredView') || 'cards'
  );
    const changeView = (newView) => {
    setView(newView);
    localStorage.setItem('preferredView', newView);
  };

  useEffect(() => {
    const fetchLinksAndCategory = async () => {
      setLoading(true);
      const { data: categoryData, error: categoryError } = await supabase
        .from("categories")
        .select("*")
        .eq("id", id)
        .single();

      if (categoryError) {
        console.error("❌ Error al obtener la categoría:", categoryError);
        setLoading(false);
        return;
      }

      setCategory(categoryData);

      const { data: linksData, error: linksError } = await supabase
        .from("links")
        .select("*")
        .eq("category", id);

      if (linksError) {
        console.error("❌ Error al obtener los enlaces:", linksError);
      }

      setLinks(linksData || []);
      setLoading(false);
    };

    fetchLinksAndCategory();
  }, [id]);

  useEffect(() => {
    if (category) {
      document.title = `${category.name} | Links`;
    }
  }, [category]);
//Eliminación de enlaces
  const handleCheckHealth = async () => {
    if (links.length === 0 || checkingHealth) return;
    setCheckingHealth(true);
    try {
      const results = await checkLinksHealth(links.map((l) => l.link));
      setHealthResults(results);
    } catch (err) {
      alert(err?.message || "No se pudo verificar el estado de los enlaces.");
    } finally {
      setCheckingHealth(false);
    }
  };

  const handleDelete = async (linkId) => {
    const confirmDelete = window.confirm(
      "¿Seguro que deseas eliminar este enlace?"
    );
    if (confirmDelete) {
      const { error } = await supabase.from("links").delete().eq("id", linkId);
      if (error) {
        alert("Error al eliminar el enlace.");
        console.error(error);
      } else {
        alert("Enlace eliminado con éxito.");
        setLinks(links.filter((link) => link.id !== linkId));
      }
    }
  };
//Renderizado de enlaces en vista de card
  const renderCardView = () => (
    <div className="row row-cols-1 row-cols-md-3 g-3">
      {links.map((link) => (
        <div
          key={link.id}
          className="col"
          onMouseEnter={() => setHoveredLink(link.id)}
          onMouseLeave={() => setHoveredLink(null)}
        >
          <div className="card link-card position-relative">
            <a
              href={link.link}
              className="card-body text-decoration-none d-flex align-items-center gap-3"
              target="_blank"
              rel="noopener noreferrer"
              style={{ height: "100%" }}
            >
              <img
                src={link.favicon_url || getFaviconUrl(link.link)}
                alt="favicon"
                style={{
                  width: 32,
                  height: 32,
                  padding: 4,
                  backgroundColor: "#f1f1f1",
                  borderRadius: 4,
                }}
              />
              <div className="overflow-hidden w-100 d-flex flex-column justify-content-center">
                <h5 className="card-title mb-1 text-truncate" title={link.name}>
                  {link.name.length > 25
                    ? link.name.slice(0, 25) + "..."
                    : link.name}
                </h5>
                {link.description && (
                  <p className="card-text small mb-0 text-wrap">
                    {link.description}
                  </p>
                )}
                <div className="mt-1"><LinkHealthBadge result={healthResults[link.link]} /></div>
              </div>
            </a>
            {hoveredLink === link.id && renderActionsCard(link.id)}
          </div>
        </div>
      ))}
    </div>
  );
  //Acciones de edición y eliminación en vista de card
  const renderActionsCard = (linkId) => (
    <div className="action-buttons">
      <button
        className="icon-btn"
        title="Código QR"
        aria-label="Código QR"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const found = links.find((l) => l.id === linkId);
          if (found) setQrLink(found);
        }}
      >
        <QrCode size={14} />
      </button>
      <button
        className="icon-btn edit-btn"
        id="btn-edit"
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/categories/${id}/edit-link/${linkId}`);
        }}
      >
        <FontAwesomeIcon icon={faEdit} />
      </button>
      <button
        className="icon-btn delete-btn"
        id="btn-delete"
        onClick={(e) => {
          e.stopPropagation();
          handleDelete(linkId);
        }}
      >
        <FontAwesomeIcon icon={faTrash} />
      </button>
    </div>
  );
//Renderizado de enlaces en vista de lista
  const renderListView = () => (
    <ul className={`list-group ${theme === "dark" ? "dark-mode" : ""}`}>
      {links.map((link) => (
        <li
          key={link.id}
          className={`list-group-item d-flex align-items-center justify-content-between ${
            theme === "dark" ? "dark-mode-item" : ""
          }`}
          onMouseEnter={() => setHoveredLink(link.id)}
          onMouseLeave={() => setHoveredLink(null)}
        >
          <a
            href={link.link}
            className={`text-decoration-none w-100 ${
              theme === "dark" ? "text-light" : "text-dark"
            }`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="d-flex align-items-center gap-4 w-100">
              <img
                src={link.favicon_url || getFaviconUrl(link.link)}
                alt="favicon"
                style={{
                  width: 32,
                  height: 32,
                  padding: 4,
                  backgroundColor: theme === "dark" ? "#444" : "#f1f1f1",
                  borderRadius: 4,
                }}
              />
              <span
                className="text-truncate-ellipsis fw-bold"
                title={link.name}
              >
                {link.name}
              </span>
              <span
                
                title={link.description}
              >
                {link.description || ""}
              </span>
              <LinkHealthBadge result={healthResults[link.link]} />
            </div>
          </a>
          {hoveredLink === link.id && renderActionsList(link.id)}
        </li>
      ))}
    </ul>
  );
  //Acciones de edición y eliminación en vista de lista
  const renderActionsList = (linkId) => (
    <div className="d-flex gap-2">
      <button
        className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
        title="Código QR"
        aria-label="Código QR"
        onClick={(e) => {
          e.stopPropagation();
          const found = links.find((l) => l.id === linkId);
          if (found) setQrLink(found);
        }}
      >
        <QrCode size={14} />
        <span>QR</span>
      </button>
      <button
        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/categories/${id}/edit-link/${linkId}`);
        }}
      >
        <FontAwesomeIcon icon={faEdit} />
        <span>Editar</span>
      </button>
      <button
        className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
        onClick={(e) => {
          e.stopPropagation();
          handleDelete(linkId);
        }}
      >
        <FontAwesomeIcon icon={faTrash} />
        <span>Eliminar</span>
      </button>
    </div>
  );
//Renderizado de enlaces en vista compacta
const renderCompactView = () => (
  <div className="d-flex flex-wrap gap-3 justify-content-center">
    {links.map((link) => (
      <div
        key={link.id}
        className={`compact-card link-card border rounded p-3 d-flex flex-column align-items-center justify-content-center text-center ${
          theme === "dark" ? "dark-mode" : ""
        }`}
        onMouseEnter={() => setHoveredLink(link.id)}
        onMouseLeave={() => setHoveredLink(null)}
        style={{
          width: "180px",
          minHeight: "150px",
        }}
      >
        <a
  href={link.link}
  className="text-reset text-decoration-none d-flex flex-column align-items-center justify-content-center link-content"
  target="_blank"
  rel="noopener noreferrer"
>
<img
    src={link.favicon_url || getFaviconUrl(link.link)}
    alt="favicon"
    style={{
      width: 32,
      height: 32,
      marginBottom: 8,
      backgroundColor: theme === "dark" ? "#444" : "#f1f1f1",
      borderRadius: 4,
    }}
  />
           <span className="fw-semibold text-truncate link-text" style={{ maxWidth: "100%" }}>
    {link.name}
  </span>
  <div className="mt-1">
    <LinkHealthBadge result={healthResults[link.link]} />
  </div>
</a>
{hoveredLink === link.id && (
  <div className="compact-actions animate-fade-in">
    {renderActionsCompact(link.id)}
  </div>
)}
      </div>
    ))}
  </div>
);

//Acciones de edición y eliminación en vista compacta
const renderActionsCompact = (linkId) => (
  <div className="d-flex gap-2 justify-content-center mt-2">
    <button
      className="icon-btn"
      title="Código QR"
      aria-label="Código QR"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const found = links.find((l) => l.id === linkId);
        if (found) setQrLink(found);
      }}
    >
      <QrCode size={14} />
    </button>
    <button
      className="icon-btn edit-btn"
      title="Editar"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/categories/${id}/edit-link/${linkId}`);
      }}
    >
      <FontAwesomeIcon icon={faEdit} />
    </button>
    <button
      className="icon-btn delete-btn"
      title="Eliminar"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleDelete(linkId);
      }}
    >
      <FontAwesomeIcon icon={faTrash} />
    </button>
  </div>
);

//Renderizado del componente
  return (
    <div className="container mt-4">
      <div className="row mb-3">
        {/* Columna izquierda - Título y descripción */}
        <div className="col-md-8">
          {loading ? (
            <div className="skeleton skeleton-title"></div>
          ) : (
            <div>
              <h2 style={{ color: category?.color }}>
                {category?.name || "Categoría no encontrada"}
              </h2>
              {category?.description && <p className="mb-0">{category.description}</p>}
            </div>
          )}
        </div>
  
        {/* Columna derecha - Botones */}
        <div className="col-md-4">
          <div className="d-flex flex-column align-items-end">
            {/* Grupo de botones superiores */}
            <div className="d-flex mb-2">
              <Link to="/categories" className="btn btn-outline-secondary me-2">
                Volver
              </Link>
              <button
                type="button"
                className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                onClick={handleCheckHealth}
                disabled={checkingHealth || links.length === 0}
                title="Verificar si los enlaces responden correctamente"
              >
                <Activity size={15} />
                <span>{checkingHealth ? "Verificando..." : "Verificar enlaces"}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline-dark"
                id="add-info"
                onClick={() => setShowCreateModal(true)}
              >
                Agregar Enlace
              </button>
            </div>
  
            {/* Grupo de botones de vista */}
            <div className="btn-group" role="group">
              <button
                className={`btn ${theme === 'dark' ? 'btn-dark' : 'btn-light'} ${view === 'cards' ? 'active' : ''}`}
                onClick={() => changeView("cards")}
                title="Vista de tarjetas"
              >
                <FontAwesomeIcon icon={faTh} />
              </button>
              <button
                className={`btn ${theme === 'dark' ? 'btn-dark' : 'btn-light'} ${view === 'list' ? 'active' : ''}`}
                onClick={() => changeView("list")}
                title="Vista de lista"
              >
                <FontAwesomeIcon icon={faList} />
              </button>
              <button
                className={`btn ${theme === 'dark' ? 'btn-dark' : 'btn-light'} ${view === 'compact' ? 'active' : ''}`}
                onClick={() => changeView("compact")}
                title="Vista compacta"
              >
                <FontAwesomeIcon icon={faGripHorizontal} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <hr />
      {loading ? (
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="col">
              <div className="skeleton skeleton-card"></div>
            </div>
          ))}
        </div>
      ) : links.length > 0 ? (
        (() => {
          switch (view) {
            case "cards":
              return renderCardView();
            case "list":
              return renderListView();
            default:
              return renderCompactView();
          }
        })()
      ) : (
        <p className={`text-center w-100 ${theme === 'dark' ? 'text-light' : ''}`}>
          No hay enlaces en esta categoría.
        </p>
      )}

      <QrShareModal
        isOpen={Boolean(qrLink)}
        onClose={() => setQrLink(null)}
        url={qrLink?.link || ""}
        title={qrLink?.name || ""}
        initialColor={category?.color || "#4F46E5"}
      />

      <CreateLinkModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        categoryId={id}
        categoryName={category?.name}
        onCreated={(newLink) => setLinks((prev) => [...prev, newLink])}
      />
    </div>
  );
}
