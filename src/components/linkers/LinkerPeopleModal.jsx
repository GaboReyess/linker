import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Link2,
  Mail,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import AppModal from "../ui/AppModal";
import UserAvatar from "../ui/UserAvatar";
import {
  DEFAULT_PERMISSIONS_BY_ROLE,
  EDITOR_PRESETS,
  PERMISSION_LABELS,
  ROLE_LABELS,
  detectEditorPreset,
  resolveMemberPermissions,
} from "../../utils/linkerPermissions";
import {
  createLinkerInvitation,
  fetchLinkerInvitations,
  fetchLinkerMembers,
  removeLinkerMember,
  revokeLinkerInvitation,
  updateLinkerMember,
} from "../../services/collaborationService";
import { supabase } from "../../services/supabaseClient";

export default function LinkerPeopleModal({
  isOpen,
  onClose,
  linker,
  currentUserId,
  canManage = false,
  onMembershipChanged,
}) {
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [ownerProfile, setOwnerProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Invite form state
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [invitePermissions, setInvitePermissions] = useState(
    DEFAULT_PERMISSIONS_BY_ROLE.editor
  );
  const [showInvitePerms, setShowInvitePerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [generatedInvite, setGeneratedInvite] = useState(null);
  const [copiedToken, setCopiedToken] = useState(null);

  // Expanded permission editor for an existing member
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [savingMemberId, setSavingMemberId] = useState(null);

  const loadData = useCallback(async () => {
    if (!linker?.id) return;
    setLoading(true);
    setError(null);
    try {
      const [membersData, ownerRes, invitesData] = await Promise.all([
        fetchLinkerMembers(linker.id),
        supabase
          .from("public_profiles")
          .select("id, name, lastname, photo_url")
          .eq("id", linker.user_id)
          .maybeSingle(),
        canManage ? fetchLinkerInvitations(linker.id) : Promise.resolve([]),
      ]);

      setMembers(membersData);
      setOwnerProfile(ownerRes.data || null);
      setInvitations(invitesData);
    } catch {
      setError("No se pudo cargar la lista de colaboradores. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }, [linker?.id, linker?.user_id, canManage]);

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setRole("editor");
      setInvitePermissions(DEFAULT_PERMISSIONS_BY_ROLE.editor);
      setShowInvitePerms(false);
      setGeneratedInvite(null);
      setCopiedToken(null);
      setError(null);
      setEditingMemberId(null);
      return;
    }

    if (linker?.id) {
      setEmail("");
      setRole("editor");
      setInvitePermissions(DEFAULT_PERMISSIONS_BY_ROLE.editor);
      setShowInvitePerms(false);
      setGeneratedInvite(null);
      setCopiedToken(null);
      setError(null);
      setEditingMemberId(null);
      loadData();
    }
  }, [isOpen, linker?.id, loadData]);

  const handleRoleChangeForInvite = (nextRole) => {
    setRole(nextRole);
    setInvitePermissions(
      DEFAULT_PERMISSIONS_BY_ROLE[nextRole] || DEFAULT_PERMISSIONS_BY_ROLE.editor
    );
    if (nextRole !== "editor") {
      setShowInvitePerms(false);
    }
  };

  const handlePresetChangeForInvite = (presetId) => {
    const preset = EDITOR_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setInvitePermissions({ ...preset.permissions });
    }
  };

  const handleCreateInvitation = async (e, forceLinkOnly = false) => {
    e?.preventDefault();
    if (!linker?.id) return;
    setSubmitting(true);
    setError(null);
    setGeneratedInvite(null);

    try {
      const targetEmail = forceLinkOnly ? null : email.trim() || null;
      const result = await createLinkerInvitation({
        linkerId: linker.id,
        email: targetEmail,
        role,
        permissions: resolveMemberPermissions(role, invitePermissions),
      });
      setGeneratedInvite(result);
      if (!forceLinkOnly) setEmail("");
      await loadData();
      onMembershipChanged?.();
    } catch {
      setError("No se pudo crear la invitación. Verifica los datos e intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyInviteUrl = async (token) => {
    const url = `${window.location.origin}/invite/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2000);
    } catch {
      setError("No se pudo copiar el enlace al portapapeles.");
    }
  };

  const handleRevokeInvite = async (invitationId) => {
    setError(null);
    try {
      await revokeLinkerInvitation(invitationId);
      setInvitations((prev) => prev.filter((i) => i.id !== invitationId));
      if (generatedInvite?.id === invitationId) {
        setGeneratedInvite(null);
      }
    } catch (err) {
      setError(err.message || "No se pudo revocar la invitación.");
    }
  };

  const handleMemberRoleChange = async (member, nextRole) => {
    setSavingMemberId(member.id);
    setError(null);
    const nextPerms =
      DEFAULT_PERMISSIONS_BY_ROLE[nextRole] || DEFAULT_PERMISSIONS_BY_ROLE.editor;
    try {
      await updateLinkerMember({
        memberId: member.id,
        role: nextRole,
        permissions: nextPerms,
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id ? { ...m, role: nextRole, permissions: nextPerms } : m
        )
      );
      if (nextRole !== "editor" && editingMemberId === member.id) {
        setEditingMemberId(null);
      }
      onMembershipChanged?.();
    } catch (err) {
      setError(err.message || "No se pudo actualizar el rol.");
    } finally {
      setSavingMemberId(null);
    }
  };

  const handleMemberPermissionChange = async (member, nextPermissions) => {
    setSavingMemberId(member.id);
    setError(null);
    try {
      await updateLinkerMember({
        memberId: member.id,
        role: member.role,
        permissions: nextPermissions,
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id ? { ...m, permissions: nextPermissions } : m
        )
      );
      onMembershipChanged?.();
    } catch (err) {
      setError(err.message || "No se pudieron actualizar los permisos.");
    } finally {
      setSavingMemberId(null);
    }
  };

  const handleRemoveMember = async (member) => {
    const isSelf = member.user_id === currentUserId;
    const memberName =
      [member.name, member.lastname].filter(Boolean).join(" ") ||
      member.email ||
      "este colaborador";
    const confirmed = window.confirm(
      isSelf
        ? `¿Seguro que deseas salir de "${linker?.title}"?`
        : `¿Seguro que deseas quitar a ${memberName} de este Linker?`
    );
    if (!confirmed) return;

    setSavingMemberId(member.id);
    setError(null);
    try {
      await removeLinkerMember(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      onMembershipChanged?.();
      if (isSelf) {
        onClose?.();
      }
    } catch (err) {
      setError(err.message || "No se pudo quitar al colaborador.");
    } finally {
      setSavingMemberId(null);
    }
  };

  const ownerDisplayName = ownerProfile
    ? [ownerProfile.name, ownerProfile.lastname].filter(Boolean).join(" ") ||
      "Dueño"
    : "Dueño";

  const invitePresetId = detectEditorPreset(invitePermissions);

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="Personas y permisos"
      subtitle={linker ? `Colaboradores en "${linker.title}"` : ""}
      maxWidth="720px"
    >
      {error && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {error}
        </div>
      )}

      {canManage && (
        <form
          onSubmit={(e) => handleCreateInvitation(e, false)}
          className="people-invite-box mb-4"
        >
          <div className="d-flex align-items-center gap-2 mb-2 fw-semibold small">
            <UserPlus size={16} />
            <span>Invitar colaborador</span>
          </div>

          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-6">
              <label className="form-label small mb-1" htmlFor="invite-email-input">
                Correo electrónico (opcional)
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text">
                  <Mail size={14} />
                </span>
                <input
                  id="invite-email-input"
                  type="email"
                  className="form-control"
                  placeholder="persona@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label small mb-1" htmlFor="invite-role-select">
                Rol
              </label>
              <select
                id="invite-role-select"
                className="form-select form-select-sm"
                value={role}
                onChange={(e) => handleRoleChangeForInvite(e.target.value)}
              >
                <option value="editor">Editor</option>
                <option value="admin">Administrador</option>
                <option value="viewer">Lector</option>
              </select>
            </div>

            <div className="col-6 col-md-3 d-grid">
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={submitting}
              >
                {submitting
                  ? "Generando..."
                  : email.trim()
                  ? "Enviar invitación"
                  : "Enlace 1 uso"}
              </button>
            </div>
          </div>

          {role === "editor" && (
            <div className="mt-2 pt-2 border-top">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="small text-muted">Perfil de editor:</span>
                  <select
                    className="form-select form-select-sm w-auto"
                    value={invitePresetId}
                    onChange={(e) => handlePresetChangeForInvite(e.target.value)}
                  >
                    {EDITOR_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                    {invitePresetId === "custom" && (
                      <option value="custom">Personalizado</option>
                    )}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                  onClick={() => setShowInvitePerms((prev) => !prev)}
                >
                  <SlidersHorizontal size={13} />
                  <span>{showInvitePerms ? "Ocultar detalles" : "Ajustar permisos"}</span>
                </button>
              </div>

              {showInvitePerms && (
                <div className="people-perms-grid mt-2">
                  {PERMISSION_LABELS.map((perm) => (
                    <label key={perm.key} className="people-perm-item">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={Boolean(invitePermissions[perm.key])}
                        onChange={(e) =>
                          setInvitePermissions((prev) => ({
                            ...prev,
                            [perm.key]: e.target.checked,
                          }))
                        }
                      />
                      <span>
                        <strong className="d-block small">{perm.label}</strong>
                        <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                          {perm.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {generatedInvite && (
            <div className="people-generated-link mt-3">
              <div className="small fw-semibold mb-1">
                {generatedInvite.invited_email
                  ? `Invitación creada para ${generatedInvite.invited_email} (enlace de un solo uso):`
                  : "Enlace de invitación de un solo uso generado:"}
              </div>
              <div className="d-flex align-items-center gap-2">
                <input
                  type="text"
                  readOnly
                  className="form-control form-control-sm"
                  value={`${window.location.origin}/invite/${generatedInvite.token}`}
                  onClick={(e) => e.target.select()}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 flex-shrink-0"
                  onClick={() => copyInviteUrl(generatedInvite.token)}
                >
                  {copiedToken === generatedInvite.token ? (
                    <>
                      <Check size={14} />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      )}

      {canManage && invitations.length > 0 && (
        <div className="mb-4">
          <div className="d-flex align-items-center gap-2 mb-2 fw-semibold small">
            <Link2 size={15} />
            <span>Invitaciones pendientes ({invitations.length})</span>
          </div>
          <div className="people-list">
            {invitations.map((inv) => (
              <div key={inv.id} className="people-row">
                <div className="people-row-info">
                  <div className="fw-medium small">
                    {inv.invited_email || "Enlace de un solo uso"}
                  </div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    Rol: {ROLE_LABELS[inv.role] || inv.role} · Expira el{" "}
                    {inv.expires_at
                      ? new Date(inv.expires_at).toLocaleDateString("es-ES")
                      : "—"}
                  </div>
                </div>
                <div className="d-flex align-items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => copyInviteUrl(inv.token)}
                    title="Copiar enlace de invitación"
                  >
                    {copiedToken === inv.token ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleRevokeInvite(inv.id)}
                    title="Revocar invitación"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="d-flex align-items-center gap-2 mb-2 fw-semibold small">
          <Users size={15} />
          <span>Personas con acceso ({members.length + 1})</span>
        </div>

        {loading ? (
          <div className="text-muted small py-3">Cargando colaboradores...</div>
        ) : (
          <div className="people-list">
            <div className="people-row">
              <div className="d-flex align-items-center gap-2 people-row-info">
                <UserAvatar
                  src={ownerProfile?.photo_url}
                  alt={ownerDisplayName}
                  size={34}
                />
                <div>
                  <div className="fw-medium small">
                    {ownerDisplayName}
                    {linker?.user_id === currentUserId && (
                      <span className="text-muted ms-1">(Tú)</span>
                    )}
                  </div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    Propietario del Linker
                  </div>
                </div>
              </div>
              <span className="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">
                <Shield size={11} className="me-1" />
                Dueño
              </span>
            </div>

            {members.map((member) => {
              const displayName =
                [member.name, member.lastname].filter(Boolean).join(" ") ||
                member.email ||
                "Colaborador";
              const isSelf = member.user_id === currentUserId;
              const isExpanded = editingMemberId === member.id;
              const presetId = detectEditorPreset(member.permissions);

              return (
                <div key={member.id} className="people-row-wrapper">
                  <div className="people-row">
                    <div className="d-flex align-items-center gap-2 people-row-info">
                      <UserAvatar
                        src={member.photo_url}
                        alt={displayName}
                        size={34}
                      />
                      <div className="min-w-0">
                        <div className="fw-medium small text-truncate">
                          {displayName}
                          {isSelf && <span className="text-muted ms-1">(Tú)</span>}
                        </div>
                        {member.email && (
                          <div
                            className="text-muted text-truncate"
                            style={{ fontSize: "0.75rem" }}
                          >
                            {member.email}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      {canManage && !isSelf ? (
                        <>
                          <select
                            className="form-select form-select-sm w-auto"
                            value={member.role}
                            disabled={savingMemberId === member.id}
                            onChange={(e) =>
                              handleMemberRoleChange(member, e.target.value)
                            }
                          >
                            <option value="admin">Administrador</option>
                            <option value="editor">Editor</option>
                            <option value="viewer">Lector</option>
                          </select>

                          {member.role === "editor" && (
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                isExpanded
                                  ? "btn-primary"
                                  : "btn-outline-secondary"
                              }`}
                              onClick={() =>
                                setEditingMemberId(isExpanded ? null : member.id)
                              }
                              title="Gestionar permisos del editor"
                            >
                              <SlidersHorizontal size={14} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={savingMemberId === member.id}
                            onClick={() => handleRemoveMember(member)}
                            title="Quitar colaborador"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="badge bg-secondary-subtle text-secondary-emphasis">
                            {ROLE_LABELS[member.role] || member.role}
                          </span>
                          {isSelf && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={savingMemberId === member.id}
                              onClick={() => handleRemoveMember(member)}
                            >
                              Salir
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {canManage && member.role === "editor" && isExpanded && (
                    <div className="people-member-perms">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2 flex-wrap">
                        <span className="small fw-semibold">
                          Permisos de {displayName}
                        </span>
                        <select
                          className="form-select form-select-sm w-auto"
                          value={presetId}
                          disabled={savingMemberId === member.id}
                          onChange={(e) => {
                            const preset = EDITOR_PRESETS.find(
                              (p) => p.id === e.target.value
                            );
                            if (preset) {
                              handleMemberPermissionChange(member, {
                                ...preset.permissions,
                              });
                            }
                          }}
                        >
                          {EDITOR_PRESETS.map((preset) => (
                            <option key={preset.id} value={preset.id}>
                              {preset.label}
                            </option>
                          ))}
                          {presetId === "custom" && (
                            <option value="custom">Personalizado</option>
                          )}
                        </select>
                      </div>

                      <div className="people-perms-grid">
                        {PERMISSION_LABELS.map((perm) => (
                          <label key={perm.key} className="people-perm-item">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              disabled={savingMemberId === member.id}
                              checked={Boolean(member.permissions?.[perm.key])}
                              onChange={(e) =>
                                handleMemberPermissionChange(member, {
                                  ...member.permissions,
                                  [perm.key]: e.target.checked,
                                })
                              }
                            />
                            <span>
                              <strong className="d-block small">{perm.label}</strong>
                              <span
                                className="text-muted"
                                style={{ fontSize: "0.75rem" }}
                              >
                                {perm.description}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppModal>
  );
}
