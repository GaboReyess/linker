import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { CalendarClock, Clock, Lock } from "lucide-react";
import { supabase } from "../../services/supabaseClient";
import { fetchPublicCollaborators } from "../../services/collaborationService";
import { ROLE_LABELS } from "../../utils/linkerPermissions";
import { getTextColor } from "../../utils/colorUtils";
import UserAvatar from "../../components/ui/UserAvatar";
import "../../utils/linkers.css";
import LinkerBlockRenderer from "../../components/linkers/LinkerBlockRenderer";

function mergeLinkerItems(staticItems = [], dynamicData = []) {
  const existingUrls = new Set(staticItems.map((i) => i.url).filter(Boolean));
  const taggedStatic = staticItems.map((item, idx) => ({
    ...item,
    _sortOrder: typeof item.position === "number" ? item.position : idx,
    _seq: idx,
  }));

  const taggedDynamic = (dynamicData || [])
    .filter((d) => !existingUrls.has(d.url))
    .map((d, idx) => ({
      id: `dyn-${d.id}`,
      name: d.name,
      url: d.url,
      description: d.description,
      favicon_url: d.favicon_url,
      og_image_url: d.og_image_url,
      category_name: d.category_name,
      block_type: "link_button",
      _sortOrder:
        typeof d.sort_order === "number"
          ? d.sort_order
          : staticItems.length + idx,
      _seq: staticItems.length + idx,
    }));

  return [...taggedStatic, ...taggedDynamic].sort((a, b) => {
    if (a._sortOrder !== b._sortOrder) return a._sortOrder - b._sortOrder;
    return a._seq - b._seq;
  });
}

function formatDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ViewLinker() {
  const { slug } = useParams();
  const [linker, setLinker] = useState(null);
  const [items, setItems] = useState([]);
  const [owner, setOwner] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const [showCollabList, setShowCollabList] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [accessState, setAccessState] = useState("ok"); // ok | pin_required | scheduled | expired
  const [scheduleInfo, setScheduleInfo] = useState({ starts_at: null, expires_at: null });
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(null);
  const [verifyingPin, setVerifyingPin] = useState(false);

  useEffect(() => {
    const fetchLinker = async () => {
      const { data: linkerData, error: linkerError } = await supabase
        .from("linkers")
        .select("*")
        .eq("slug", slug)
        .single();

      if (linkerError || !linkerData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLinker(linkerData);
      document.title = `${linkerData.title} | Linker`;

      let profileData = null;
      const { data: publicProfile, error: publicProfileError } = await supabase
        .from("public_profiles")
        .select("name, lastname, photo_url")
        .eq("id", linkerData.user_id)
        .single();

      if (!publicProfileError && publicProfile) {
        profileData = publicProfile;
      } else {
        const { data: fallbackProfile } = await supabase
          .from("profiles")
          .select("name, lastname, photo_url")
          .eq("id", linkerData.user_id)
          .single();
        profileData = fallbackProfile;
      }
      if (profileData) setOwner(profileData);

      try {
        const collabList = await fetchPublicCollaborators(linkerData.id);
        setCollaborators(collabList);
      } catch {
        setCollaborators([]);
      }

      const { data: accessResult, error: accessError } = await supabase.rpc(
        "verify_linker_access",
        { p_slug: slug, p_pin: null }
      );

      if (!accessError && accessResult) {
        if (accessResult.status === "ok") {
          setAccessState("ok");
          setItems(mergeLinkerItems(accessResult.items, accessResult.dynamic_items));
        } else if (accessResult.status === "not_found") {
          setNotFound(true);
        } else {
          setAccessState(accessResult.status);
          setScheduleInfo({
            starts_at: accessResult.starts_at || linkerData.starts_at || null,
            expires_at: accessResult.expires_at || linkerData.expires_at || null,
          });
        }
        setLoading(false);
        return;
      }

      // Fallback si el RPC aún no está desplegado en Supabase
      const now = new Date();
      if (linkerData.starts_at && new Date(linkerData.starts_at) > now) {
        setAccessState("scheduled");
        setScheduleInfo({ starts_at: linkerData.starts_at, expires_at: linkerData.expires_at });
        setLoading(false);
        return;
      }
      if (linkerData.expires_at && new Date(linkerData.expires_at) <= now) {
        setAccessState("expired");
        setScheduleInfo({ starts_at: linkerData.starts_at, expires_at: linkerData.expires_at });
        setLoading(false);
        return;
      }
      if (linkerData.is_protected) {
        setAccessState("pin_required");
        setLoading(false);
        return;
      }

      const { data: itemsData } = await supabase
        .from("linker_items")
        .select("*")
        .eq("linker_id", linkerData.id)
        .order("position", { ascending: true });

      const { data: dynamicData } = await supabase.rpc("get_linker_dynamic_items", {
        p_linker_id: linkerData.id,
      });

      setItems(mergeLinkerItems(itemsData || [], dynamicData || []));
      setLoading(false);
    };

    fetchLinker();
  }, [slug]);

  const handleUnlockSubmit = async (e) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setPinError("Ingresa el PIN o contraseña.");
      return;
    }

    setVerifyingPin(true);
    setPinError(null);

    const { data: result, error } = await supabase.rpc("verify_linker_access", {
      p_slug: slug,
      p_pin: pinInput.trim(),
    });

    if (error || !result) {
      setPinError("No se pudo verificar el acceso. Intenta nuevamente.");
      setVerifyingPin(false);
      return;
    }

    if (result.status === "ok") {
      setItems(mergeLinkerItems(result.items, result.dynamic_items));
      setAccessState("ok");
      setPinInput("");
    } else if (result.status === "invalid_pin") {
      setPinError("PIN o contraseña incorrectos.");
    } else {
      setAccessState(result.status);
    }

    setVerifyingPin(false);
  };

  if (loading) {
    return (
      <div className="view-linker-loading">
        <div className="view-linker-spinner"></div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="view-linker-not-found">
        <h1>404</h1>
        <p>Este Linker no existe o fue eliminado.</p>
        <a href="/login">Ir a Linker</a>
      </div>
    );
  }

  const themeColor = linker.theme_color || "#4F46E5";
  const textColor = getTextColor(themeColor);

  const ownerName = owner
    ? [owner.name, owner.lastname].filter(Boolean).join(" ") || "Usuario"
    : null;

  return (
    <div
      className="view-linker-page"
      style={{ "--theme-color": themeColor, "--theme-text": textColor }}
    >
      <div className="view-linker-ambient" aria-hidden="true" />
      {/* owner pill outside animated container so position:fixed never jumps */}
        {owner && (
          <div className="view-linker-owner">
            <div className="view-linker-owner-info">
              <span className="view-linker-owner-label">creado por</span>
              <span className="view-linker-owner-name">
                {ownerName}
                {collaborators.length > 0 && (
                  <>
                    {" "}
                    <button
                      type="button"
                      className="view-linker-others-btn"
                      onClick={() => setShowCollabList((prev) => !prev)}
                      aria-expanded={showCollabList}
                    >
                      y otros
                    </button>
                  </>
                )}
              </span>
            </div>
            <UserAvatar
              src={owner.photo_url}
              alt={ownerName}
              size={40}
              className="view-linker-owner-photo"
            />
            {showCollabList && collaborators.length > 0 && (
          <div
            className="view-linker-collab-popover"
            role="dialog"
            aria-label="Colaboradores del Linker"
          >
            <div className="view-linker-collab-header">
              <span>Colaboradores ({collaborators.length})</span>
              <button
                type="button"
                className="btn-close btn-close-sm"
                aria-label="Cerrar"
                onClick={() => setShowCollabList(false)}
              />
            </div>
            <ul className="view-linker-collab-list">
              {collaborators.map((collab) => {
                const collabName =
                  [collab.name, collab.lastname]
                    .filter(Boolean)
                    .join(" ") || "Colaborador";
                return (
                  <li key={collab.user_id} className="view-linker-collab-item">
                    <UserAvatar
                      src={collab.photo_url}
                      alt={collabName}
                      size={28}
                    />
                    <div className="min-w-0 flex-grow-1">
                      <div className="view-linker-collab-name">
                        {collabName}
                      </div>
                      <div className="view-linker-collab-role">
                        {ROLE_LABELS[collab.role] || collab.role}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
          </div>
        )}

      <div className="view-linker-container">
        <div className="view-linker-header">
          <h1 className="view-linker-title">{linker.title}</h1>
          {linker.description && (
            <p className="view-linker-description">{linker.description}</p>
          )}
        </div>

        {accessState === "pin_required" && (
          <form className="view-linker-gate-card" onSubmit={handleUnlockSubmit}>
            <div className="view-linker-gate-icon">
              <Lock size={24} aria-hidden="true" />
            </div>
            <h2 className="view-linker-gate-title">Linker protegido</h2>
            <p className="view-linker-gate-text">
              Ingresa el PIN o contraseña para ver los enlaces.
            </p>
            <input
              type="password"
              className="form-control mb-2"
              placeholder="PIN o contraseña"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {pinError && (
              <div className="text-danger small mb-2">{pinError}</div>
            )}
            <button
              type="submit"
              className="btn btn-primary w-100 fw-semibold"
              disabled={verifyingPin}
            >
              {verifyingPin ? "Verificando..." : "Desbloquear"}
            </button>
          </form>
        )}

        {accessState === "scheduled" && (
          <div className="view-linker-gate-card">
            <div className="view-linker-gate-icon">
              <CalendarClock size={24} aria-hidden="true" />
            </div>
            <h2 className="view-linker-gate-title">Aún no disponible</h2>
            <p className="view-linker-gate-text">
              Este Linker estará disponible a partir del{" "}
              <strong>{formatDateTime(scheduleInfo.starts_at)}</strong>.
            </p>
          </div>
        )}

        {accessState === "expired" && (
          <div className="view-linker-gate-card">
            <div className="view-linker-gate-icon">
              <Clock size={24} aria-hidden="true" />
            </div>
            <h2 className="view-linker-gate-title">Enlace expirado</h2>
            <p className="view-linker-gate-text">
              La vigencia de este Linker finalizó el{" "}
              <strong>{formatDateTime(scheduleInfo.expires_at)}</strong>.
            </p>
          </div>
        )}

        {accessState === "ok" && (
          <div className="view-linker-links">
            {items.map((item) => (
              <LinkerBlockRenderer key={item.id} item={item} />
            ))}
          </div>
        )}

        <div className="view-linker-footer">
          <a href="/" className="view-linker-branding">
            <img
              src="/icons/Linker-icon-dark.png"
              alt="Linker"
              width="20"
              height="20"
            />
            <span>Hecho con <strong>Linker</strong></span>
          </a>
          <div className="d-flex justify-content-center gap-3 mt-2" style={{ fontSize: "0.75rem", opacity: 0.6 }}>
            <a href="/privacy" className="text-reset text-decoration-none">Privacidad</a>
            <a href="/terms" className="text-reset text-decoration-none">Términos</a>
          </div>
        </div>
      </div>
    </div>
  );
}
