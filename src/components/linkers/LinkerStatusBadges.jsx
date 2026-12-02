import { AlertCircle, CalendarClock, Clock, Globe, Lock } from "lucide-react";
import { getLinkerStatusBadges } from "../../utils/linkerStatus";

const BADGE_ICONS = {
  public: Globe,
  pin: Lock,
  expiring: Clock,
  expired: AlertCircle,
  scheduled: CalendarClock,
};

export default function LinkerStatusBadges({ linker, className = "" }) {
  const badges = getLinkerStatusBadges(linker);

  return (
    <div className={`linker-status-badges ${className}`.trim()}>
      {badges.map((badge) => {
        const Icon = BADGE_ICONS[badge.variant] || Globe;
        return (
          <span
            key={badge.key}
            className={`linker-status-badge is-${badge.variant}`}
          >
            <Icon size={12} aria-hidden="true" />
            <span>{badge.label}</span>
          </span>
        );
      })}
    </div>
  );
}
