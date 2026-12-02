import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import { getHealthStatusMeta } from "../../services/healthCheckService";

export default function LinkHealthBadge({ result }) {
  const meta = getHealthStatusMeta(result);
  if (!meta) return null;

  const Icon =
    meta.status === "ok"
      ? CheckCircle2
      : meta.status === "timeout"
        ? Clock
        : meta.status === "ssl_error"
          ? ShieldAlert
          : AlertTriangle;

  return (
    <span
      className={`badge d-inline-flex align-items-center gap-1 ${meta.badgeClass}`}
      style={{ fontSize: "0.7rem" }}
    >
      <Icon size={11} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
