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
import { Activity, ArrowLeft, Plus, QrCode } from "lucide-react";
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [qrLink, setQrLink] = useState(null);
  const [healthResults, setHealthResults] = useState({});
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [view, setView] = useState(
    localStorage.getItem("preferredView") || "cards"
  );

  const changeView = (newView) => {
    setView(newView);
    localStorage.setItem("preferredView", newView);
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
        setLinks((prev) => prev.filter((link) => link.id !== linkId));
      }
    }
  };

  const openQr = (e, linkId) => {
    e.preventDefault();
    e.stopPropagation();
    const found = links.find((l) => l.id === linkId);
    if (found) setQrLink(found);
  };

  const goToEdit = (e, linkId) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/categories/${id}/edit-link/${linkId}`);
  };

  const triggerDelete = (e, linkId) => {
    e.preventDefault();
    e.stopPropagation();
    handleDelete(linkId);
  };

  const renderActionsCard = (linkId) => (
    <div className="action-buttons">
      <button
        type="button"
        className="icon-btn"
        title="Código QR"
        aria-label="Código QR"
        onClick={(e) => openQr(e, linkId)}
      >
        <QrCode size={14} />
      </button>
      <button
        type="button"
        className="icon-btn edit-btn"
        title="Editar"
        aria-label="Editar enlace"
        onClick={(e) => goToEdit(e, linkId)}
      >
        <FontAwesomeIcon icon={faEdit} />
      </button>
      <button
        type="button"
        className="icon-btn delete-btn"
        title="Eliminar"
        aria-label="Eliminar enlace"
        onClick={(e) => triggerDelete(e, linkId)}
      >
        <FontAwesomeIcon icon={faTrash} />
      </button>
    </div>
  );

  const renderCardView = () => (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
      {links.map((link) => (
        <div key={link.id} className="col">
          <div className="card link-card position-relative h-100">
            <a
              href={link.link}
              className="card-body text-decoration-none d-flex align-items-center gap-3 h-100"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={link.favicon_url || getFaviconUrl(link.link)}
                alt="favicon"
                className="flex-shrink-0"
                style={{
                  width: 32,
                  height: 32,
                  padding: 4,
                  backgroundColor: "#f1f1f1",
                  borderRadius: 4,
                }}
              />
              <div className="min-w-0 w-100 d-flex flex-column justify-content-center">
                <h5 className="card-title mb-1 text-truncate" title={link.name}>
                  {link.name}
                </h5>
                {link.description && (
                  <p className="card-text small mb-0 link-card-desc">
                    {link.description}
                  </p>
                )}
                <div className="mt-1">
                  <LinkHealthBadge result={healthResults[link.link]} />
                </div>
              </div>
            </a>
            {renderActionsCard(link.id)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderActionsList = (linkId) => (
    <div className="d-flex flex-wrap gap-1 justify-content-end flex-shrink-0 link-list-actions">
      <button
        type="button"
        className="btn btn-sm btn-outline-info d-inline-flex align-items-center gap-1"
        title="Código QR"
        aria-label="Código QR"
        onClick={(e) => openQr(e, linkId)}
      >
        <QrCode size={14} />
        <span className="d-none d-md-inline">QR</span>
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
        title="Editar"
        aria-label="Editar enlace"
        onClick={(e) => goToEdit(e, linkId)}
      >
        <FontAwesomeIcon icon={faEdit} />
        <span className="d-none d-md-inline">Editar</span>
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
        title="Eliminar"
        aria-label="Eliminar enlace"
        onClick={(e) => triggerDelete(e, linkId)}
      >
        <FontAwesomeIcon icon={faTrash} />
        <span className="d-none d-md-inline">Eliminar</span>
      </button>
    </div>
  );

  const renderListView = () => (
    <ul className={`list-group ${theme === "dark" ? "dark-mode" : ""}`}>
      {links.map((link) => (
        <li
          key={link.id}
          className={`list-group-item link-list-item d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center justify-content-between gap-2 gap-sm-3 ${
            theme === "dark" ? "dark-mode-item" : ""
          }`}
        >
          <a
            href={link.link}
            className={`text-decoration-none flex-grow-1 min-w-0 ${
              theme === "dark" ? "text-light" : "text-dark"
            }`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="d-flex align-items-start align-items-sm-center gap-3 min-w-0">
              <img
                src={link.favicon_url || getFaviconUrl(link.link)}
                alt="favicon"
                className="flex-shrink-0"
                style={{
                  width: 32,
                  height: 32,
                  padding: 4,
                  backgroundColor: theme === "dark" ? "#444" : "#f1f1f1",
                  borderRadius: 4,
                }}
              />
              <div className="min-w-0 flex-grow-1">
                <div className="fw-bold text-truncate" title={link.name}>
                  {link.name}
                </div>
                {link.description && (
                  <div
                    className="small text-muted link-list-desc"
                    title={link.description}
                  >
                    {link.description}
                  </div>
                )}
                {healthResults[link.link] && (
                  <div className="mt-1">
                    <LinkHealthBadge result={healthResults[link.link]} />
                  </div>
                )}
              </div>
            </div>
          </a>
          {renderActionsList(link.id)}
        </li>
      ))}
    </ul>
  );

  const renderActionsCompact = (linkId) => (
    <div className="d-flex gap-1 justify-content-center mt-2 pt-2 border-top w-100 compact-actions">
      <button
        type="button"
        className="icon-btn"
        title="Código QR"
        aria-label="Código QR"
        onClick={(e) => openQr(e, linkId)}
      >
        <QrCode size={14} />
      </button>
      <button
        type="button"
        className="icon-btn edit-btn"
        title="Editar"
        aria-label="Editar enlace"
        onClick={(e) => goToEdit(e, linkId)}
      >
        <FontAwesomeIcon icon={faEdit} />
      </button>
      <button
        type="button"
        className="icon-btn delete-btn"
        title="Eliminar"
        aria-label="Eliminar enlace"
        onClick={(e) => triggerDelete(e, linkId)}
      >
        <FontAwesomeIcon icon={faTrash} />
      </button>
    </div>
  );

  const renderCompactView = () => (
    <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3">
      {links.map((link) => (
        <div key={link.id} className="col">
          <div
            className={`compact-card link-card border rounded p-3 h-100 d-flex flex-column align-items-center justify-content-between text-center ${
              theme === "dark" ? "dark-mode" : ""
            }`}
          >
            <a
              href={link.link}
              className="text-reset text-decoration-none d-flex flex-column align-items-center justify-content-center w-100 min-w-0 link-content"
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
              <span
                className="fw-semibold text-truncate link-text w-100"
                title={link.name}
              >
                {link.name}
              </span>
              {healthResults[link.link] && (
                <div className="mt-1">
                  <LinkHealthBadge result={healthResults[link.link]} />
                </div>
              )}
            </a>
            {renderActionsCompact(link.id)}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container mt-4 pb-4">
      <div className="row g-3 align-items-start mb-3">
        <div className="col-12 col-lg-7 min-w-0">
          {loading ? (
            <div className="skeleton skeleton-title"></div>
          ) : (
            <div>
              <h2
                className="mb-1"
                style={{ color: category?.color, overflowWrap: "anywhere" }}
              >
                {category?.name || "Categoría no encontrada"}
              </h2>
              {category?.description && (
                <p className="mb-0 text-muted">{category.description}</p>
              )}
            </div>
          )}
        </div>

        <div className="col-12 col-lg-5">
          <div className="d-flex flex-column align-items-stretch align-items-lg-end gap-2">
            <div className="d-flex flex-wrap gap-2 justify-content-start justify-content-lg-end category-links-toolbar">
              <Link
                to="/categories"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              >
                <ArrowLeft size={15} />
                <span>Volver</span>
              </Link>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                onClick={handleCheckHealth}
                disabled={checkingHealth || links.length === 0}
                title="Verificar si los enlaces responden correctamente"
              >
                <Activity size={15} />
                <span>
                  {checkingHealth ? "Verificando..." : "Verificar enlaces"}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                id="add-info"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus size={15} />
                <span>Agregar enlace</span>
              </button>
            </div>

            <div
              className="btn-group btn-group-sm align-self-start align-self-lg-end"
              role="group"
              aria-label="Cambiar vista de enlaces"
            >
              <button
                type="button"
                className={`btn ${theme === "dark" ? "btn-dark" : "btn-light"} ${
                  view === "cards" ? "active" : ""
                }`}
                onClick={() => changeView("cards")}
                title="Vista de tarjetas"
                aria-label="Vista de tarjetas"
              >
                <FontAwesomeIcon icon={faTh} />
              </button>
              <button
                type="button"
                className={`btn ${theme === "dark" ? "btn-dark" : "btn-light"} ${
                  view === "list" ? "active" : ""
                }`}
                onClick={() => changeView("list")}
                title="Vista de lista"
                aria-label="Vista de lista"
              >
                <FontAwesomeIcon icon={faList} />
              </button>
              <button
                type="button"
                className={`btn ${theme === "dark" ? "btn-dark" : "btn-light"} ${
                  view === "compact" ? "active" : ""
                }`}
                onClick={() => changeView("compact")}
                title="Vista compacta"
                aria-label="Vista compacta"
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
        <p
          className={`text-center w-100 ${theme === "dark" ? "text-light" : ""}`}
        >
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
