import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, ShieldAlert, UserPlus } from "lucide-react";
import {
  acceptLinkerInvitation,
  getInvitationPreview,
} from "../../services/collaborationService";
import { ROLE_LABELS } from "../../utils/linkerPermissions";
import UserAvatar from "../../components/ui/UserAvatar";
import "../../utils/linkers.css";

const REASON_MESSAGES = {
  not_found: "Esta invitación no existe o el enlace es incorrecto.",
  already_accepted: "Este enlace de un solo uso ya fue utilizado.",
  revoked: "Esta invitación fue revocada por el administrador.",
  expired: "Esta invitación ha expirado.",
};

export default function AcceptInvite({ session }) {
  const { token } = useParams();
  const navigate = useNavigate();

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    document.title = "Linker | Invitación a colaborar";
    let active = true;

    async function loadPreview() {
      setLoading(true);
      setError(null);
      try {
        const data = await getInvitationPreview(token);
        if (active) setPreview(data);
      } catch {
        if (active) {
          setError("No se pudo cargar la invitación. Verifica el enlace e intenta nuevamente.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (token) loadPreview();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    setError(null);
    try {
      await acceptLinkerInvitation(token);
      setAccepted(true);
      setTimeout(() => {
        navigate("/shared-linkers", { replace: true });
      }, 1200);
    } catch {
      setError("No se pudo aceptar la invitación. Intenta nuevamente.");
    } finally {
      setAccepting(false);
    }
  };

  const currentEmail = session?.user?.email?.toLowerCase() || "";
  const invitedEmail = preview?.invited_email?.toLowerCase() || "";
  const emailMismatch =
    Boolean(session && preview?.requires_email) && currentEmail !== invitedEmail;

  return (
    <div className="container py-5" style={{ maxWidth: 540 }}>
      <div className="card shadow-sm border-0 overflow-hidden">
        {preview?.theme_color && (
          <div style={{ height: 8, background: preview.theme_color }} />
        )}

        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-4 text-muted">
              Verificando invitación...
            </div>
          ) : accepted ? (
            <div className="text-center py-4">
              <CheckCircle2 size={44} className="text-success mb-3" />
              <h2 className="h5 fw-bold mb-2">¡Te uniste al Linker!</h2>
              <p className="text-muted small mb-0">
                Redirigiendo a Linkers Compartidos...
              </p>
            </div>
          ) : !preview?.valid ? (
            <div className="text-center py-4">
              <ShieldAlert size={42} className="text-warning mb-3" />
              <h2 className="h5 fw-bold mb-2">Invitación no disponible</h2>
              <p className="text-muted small mb-4">
                {error ||
                  REASON_MESSAGES[preview?.reason] ||
                  "No es posible usar esta invitación."}
              </p>
              <Link
                to={session ? "/shared-linkers" : "/login"}
                className="btn btn-primary"
              >
                {session ? "Ir a Linkers Compartidos" : "Ir a iniciar sesión"}
              </Link>
            </div>
          ) : (
            <>
              <div className="d-flex align-items-center gap-3 mb-3">
                <UserAvatar
                  src={preview.inviter_photo}
                  alt={preview.inviter_name || "Colaborador"}
                  size={46}
                />
                <div>
                  <div className="small text-muted">
                    {preview.inviter_name
                      ? `${preview.inviter_name} te invitó a colaborar en`
                      : "Te invitaron a colaborar en"}
                  </div>
                  <h1 className="h5 fw-bold mb-0">{preview.linker_title}</h1>
                </div>
              </div>

              {preview.linker_description && (
                <p className="small text-muted mb-3">
                  {preview.linker_description}
                </p>
              )}

              <div className="p-3 rounded bg-body-tertiary mb-3 small">
                <div>
                  <strong>Rol asignado:</strong>{" "}
                  {ROLE_LABELS[preview.role] || preview.role}
                </div>
                {preview.requires_email && (
                  <div className="mt-1">
                    <strong>Correo invitado:</strong> {preview.invited_email}
                  </div>
                )}
              </div>

              {error && (
                <div className="alert alert-danger py-2 small mb-3">
                  {error}
                </div>
              )}

              {!session ? (
                <div className="d-grid gap-2">
                  <Link
                    to={`/login?redirect=${encodeURIComponent(
                      `/invite/${token}`
                    )}`}
                    className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <UserPlus size={16} />
                    <span>Iniciar sesión para aceptar</span>
                  </Link>
                  <Link to="/register" className="btn btn-outline-secondary">
                    Crear una cuenta
                  </Link>
                </div>
              ) : emailMismatch ? (
                <div className="alert alert-warning small mb-0">
                  Iniciaste sesión como <strong>{session.user.email}</strong>,
                  pero esta invitación fue enviada a{" "}
                  <strong>{preview.invited_email}</strong>.
                </div>
              ) : (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-primary flex-grow-1"
                    disabled={accepting}
                    onClick={handleAccept}
                  >
                    {accepting ? "Aceptando..." : "Aceptar invitación"}
                  </button>
                  <Link to="/shared-linkers" className="btn btn-outline-secondary">
                    Cancelar
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
