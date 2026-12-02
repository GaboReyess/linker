import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import LinkerAccessSettings, {
  validateAccessSettings,
} from "../components/linkers/LinkerAccessSettings";

describe("LinkerAccessSettings", () => {
  it("validates minimum PIN length when newly protected", () => {
    expect(
      validateAccessSettings({
        isProtected: true,
        wasProtected: false,
        pin: "12",
        startsAt: "",
        expiresAt: "",
      })
    ).toMatch(/al menos 4 caracteres/i);

    expect(
      validateAccessSettings({
        isProtected: true,
        wasProtected: false,
        pin: "1234",
        startsAt: "",
        expiresAt: "",
      })
    ).toBeNull();
  });

  it("allows keeping existing PIN when editing with empty pin field", () => {
    expect(
      validateAccessSettings({
        isProtected: true,
        wasProtected: true,
        pin: "",
        startsAt: "",
        expiresAt: "",
      })
    ).toBeNull();
  });

  it("validates that expiresAt must be after startsAt", () => {
    expect(
      validateAccessSettings({
        isProtected: false,
        wasProtected: false,
        pin: "",
        startsAt: "2026-12-10T10:00",
        expiresAt: "2026-12-09T10:00",
      })
    ).toMatch(/posterior a la fecha de inicio/i);
  });

  it("renders visibility toggle and PIN input when protected", () => {
    const onChangeProtected = vi.fn();
    render(
      <LinkerAccessSettings
        isProtected={true}
        wasProtected={false}
        pin=""
        startsAt=""
        expiresAt=""
        onChangeProtected={onChangeProtected}
        onChangePin={vi.fn()}
        onChangeStartsAt={vi.fn()}
        onChangeExpiresAt={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/PIN o contraseña/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Público/i }));
    expect(onChangeProtected).toHaveBeenCalledWith(false);
  });
});
