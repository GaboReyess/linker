/**
 * Computes access and schedule status badges for a Linker.
 * Supports upcoming Package 5/7 fields (PIN protection, starts_at, expires_at, sharing)
 * while defaulting standard Linkers to "Público".
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function isLinkerProtected(linker) {
  return Boolean(
    linker?.has_pin ||
      linker?.is_protected ||
      linker?.pin_hash ||
      linker?.access_type === "pin"
  );
}

export function getLinkerStatusBadges(linker, now = new Date()) {
  const badges = [];
  const isProtected = isLinkerProtected(linker);

  if (isProtected) {
    badges.push({
      key: "pin",
      label: "Protegido con PIN",
      variant: "pin",
    });
  } else {
    badges.push({
      key: "public",
      label: "Público",
      variant: "public",
    });
  }

  const startsAt = linker?.starts_at ? new Date(linker.starts_at) : null;
  if (startsAt && !Number.isNaN(startsAt.getTime()) && startsAt > now) {
    badges.push({
      key: "scheduled",
      label: "Programado",
      variant: "scheduled",
    });
  }

  const expiresAt = linker?.expires_at ? new Date(linker.expires_at) : null;
  if (expiresAt && !Number.isNaN(expiresAt.getTime())) {
    const diffMs = expiresAt.getTime() - now.getTime();
    if (diffMs <= 0) {
      badges.push({
        key: "expired",
        label: "Expirado",
        variant: "expired",
      });
    } else {
      const diffDays = Math.ceil(diffMs / MS_PER_DAY);
      badges.push({
        key: "expiring",
        label: diffDays <= 1 ? "Expira hoy" : `Expira en ${diffDays} días`,
        variant: "expiring",
      });
    }
  }

  return badges;
}

export function hasSpecialAccess(linker) {
  return Boolean(
    isLinkerProtected(linker) || linker?.starts_at || linker?.expires_at
  );
}
