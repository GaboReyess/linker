import { describe, expect, it } from "vitest";
import { getLinkerStatusBadges, hasSpecialAccess } from "../utils/linkerStatus";

describe("linkerStatus", () => {
  const now = new Date("2026-12-01T12:00:00Z");

  it("returns Público badge by default for standard linkers", () => {
    const badges = getLinkerStatusBadges({ id: "1", title: "Mi Linker" }, now);
    expect(badges).toEqual([
      { key: "public", label: "Público", variant: "public" },
    ]);
    expect(hasSpecialAccess({ id: "1" })).toBe(false);
  });

  it("returns Protegido con PIN badge when protected", () => {
    const linker = { id: "2", is_protected: true };
    const badges = getLinkerStatusBadges(linker, now);
    expect(badges).toEqual([
      { key: "pin", label: "Protegido con PIN", variant: "pin" },
    ]);
    expect(hasSpecialAccess(linker)).toBe(true);
  });

  it("returns Expira en X días when expires_at is in the future", () => {
    const linker = { id: "3", expires_at: "2026-12-06T12:00:00Z" };
    const badges = getLinkerStatusBadges(linker, now);
    expect(badges).toEqual([
      { key: "public", label: "Público", variant: "public" },
      { key: "expiring", label: "Expira en 5 días", variant: "expiring" },
    ]);
    expect(hasSpecialAccess(linker)).toBe(true);
  });

  it("returns Expira hoy when expires_at is within 24 hours", () => {
    const linker = { id: "4", expires_at: "2026-12-01T20:00:00Z" };
    const badges = getLinkerStatusBadges(linker, now);
    expect(badges.map((b) => b.label)).toContain("Expira hoy");
  });

  it("returns Expirado when expires_at is in the past", () => {
    const linker = { id: "5", has_pin: true, expires_at: "2026-11-30T12:00:00Z" };
    const badges = getLinkerStatusBadges(linker, now);
    expect(badges).toEqual([
      { key: "pin", label: "Protegido con PIN", variant: "pin" },
      { key: "expired", label: "Expirado", variant: "expired" },
    ]);
  });

  it("returns Programado when starts_at is in the future", () => {
    const linker = { id: "6", starts_at: "2026-12-10T12:00:00Z" };
    const badges = getLinkerStatusBadges(linker, now);
    expect(badges.map((b) => b.label)).toContain("Programado");
    expect(hasSpecialAccess(linker)).toBe(true);
  });
});
