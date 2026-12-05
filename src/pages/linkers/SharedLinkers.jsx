import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { useTheme } from "../../context/ThemeProvider";
import { useAppData } from "../../context/dataContext";
import { supabase } from "../../services/supabaseClient";
import { hasSpecialAccess } from "../../utils/linkerStatus";
import { ROLE_LABELS } from "../../utils/linkerPermissions";
import {
  acceptLinkerInvitation,
  declineLinkerInvitation,
  fetchCollaborativeLinkers,
  fetchMyPendingInvitations,
} from "../../services/collaborationService";
import LinkerCard from "../../components/linkers/LinkerCard";
import LinkerPeopleModal from "../../components/linkers/LinkerPeopleModal";
import QrShareModal from "../../components/ui/QrShareModal";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import UserAvatar from "../../components/ui/UserAvatar";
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
  const [peopleLinker, setPeopleLinker] = useState(null);

  const [currentUserId, setCurrentUserId] = useState(null);
  const [collaborativeLinkers, setCollaborativeLinkers] = useState([]);
  const [loadingCollab, setLoadingCollab] = useState(() =>
    Boolean(supabase?.auth?.getUser)
  );
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [actingInviteId, setActingInviteId] = useState(null);

  const loadCollaborationData = useCallback(async () => {
    try {
      const authResult = await supabase?.auth?.getUser?.();
      const uid = authResult?.data?.user?.id || null;
      setCurrentUserId(uid);

      if (!uid) {
        setCollaborativeLinkers([]);
        setPendingInvitations([]);
        return;
      }

      setLoadingCollab(true);

      const [collabList, invites] = await Promise.all([
        fetchCollaborativeLinkers(uid),
        fetchMyPendingInvitations(),
      ]);
      setCollaborativeLinkers(collabList);
      setPendingInvitations(invites);
    } catch (err) {
      console.error("Error cargando linkers colaborativos:", err);
    } finally {
      setLoadingCollab(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Linker | Linkers Compartidos";
    ensureLinkers();
    loadCollaborationData();
  }, [ensureLinkers, loadCollaborationData]);

  const isLoading =
    linkers === null ||
    loadingLinkers ||
    (activeFilter !== "special" && loadingCollab);

  const { specialAccessLinkers, visibleLinkers } = useMemo(() => {
    const owned = linkers || [];
    const special = owned.filter((linker) => hasSpecialAccess(linker));

    const byFilter = {
      all: [...special, ...collaborativeLinkers],
      special,
      collaborative: collaborativeLinkers,
    };

    return {
      specialAccessLinkers: special,
      visibleLinkers: byFilter[activeFilter] || [],
    };
  }, [linkers, collaborativeLinkers, activeFilter]);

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

  const handleAcceptInvite = async (invite) => {
    setActingInviteId(invite.id);
    try {
      await acceptLinkerInvitation(invite.token);
      await loadCollaborationData();
    } catch (err) {
      alert(err.message || "No se pudo aceptar la invitación.");
    } finally {
      setActingInviteId(null);
    }
  };

  const handleDeclineInvite = async (invite) => {
    setActingInviteId(invite.id);
    try {
      await declineLinkerInvitation(invite.id);
      setPendingInvitations((prev) => prev.filter((i) => i.id !== invite.id));
    } catch (err) {
      alert(err.message || "No se pudo rechazar la invitación.");
    } finally {
      setActingInviteId(null);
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

      {pendingInvitations.length > 0 && (
        <div className="shared-invitations-banner mb-4">
          <div className="d-flex align-items-center gap-2 fw-semibold small mb-2">
            <MailCheck size={16} />
            <span>Invitaciones pendientes ({pendingInvitations.length})</span>
          </div>
          <div className="d-flex flex-column gap-2">
            {pendingInvitations.map((inv) => (
              <div key={inv.id} className="shared-invitation-item">
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <UserAvatar
                    src={inv.inviter_photo}
                    alt={inv.inviter_name || "Usuario"}
                    size={32}
                  />
                  <div className="min-w-0">
                    <div className="fw-semibold small text-truncate">
                      {inv.linker_title}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {inv.inviter_name
                        ? `${inv.inviter_name} te invitó`
                        : "Invitación a colaborar"}{" "}
                      · Rol: {ROLE_LABELS[inv.role] || inv.role}
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={actingInviteId === inv.id}
                    onClick={() => handleAcceptInvite(inv)}
                  >
                    {actingInviteId === inv.id ? "..." : "Aceptar"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={actingInviteId === inv.id}
                    onClick={() => handleDeclineInvite(inv)}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
          {visibleLinkers.map((linker) => {
            const isCollab = Boolean(linker.isCollaborative);
            const canEditCollab =
              !isCollab ||
              linker.myRole === "admin" ||
              linker.myRole === "editor";

            return (
              <div key={linker.id} className="col">
                <LinkerCard
                  linker={linker}
                  theme={theme}
                  copiedId={copiedId}
                  onCopy={handleCopy}
                  onQr={(item) => setQrLinker(item)}
                  onPeople={(item) => setPeopleLinker(item)}
                  onEdit={(id) => navigate(`/linkers/${id}/edit`)}
                  onDelete={handleDelete}
                  canEdit={canEditCollab}
                  canDelete={!isCollab}
                />
              </div>
            );
          })}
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
        canManage={
          Boolean(peopleLinker) &&
          (!peopleLinker.isCollaborative || peopleLinker.myRole === "admin")
        }
        onMembershipChanged={loadCollaborationData}
      />
    </PageContainer>
  );
}
