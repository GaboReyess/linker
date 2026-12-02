import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import QuickCaptureModal from "../components/tools/QuickCaptureModal";
import { ThemeProvider } from "../context/ThemeProvider";
import { ProfileContext } from "../context/profileContext";

describe("QuickCaptureModal", () => {
  it("sets real javascript: href on bookmarklet link and shows extension zip + Linker logo + profile", () => {
    render(
      <ThemeProvider>
        <ProfileContext.Provider
          value={{
            profile: { name: "Gabriel", lastname: "Reyes", photo_url: null },
          }}
        >
          <QuickCaptureModal isOpen={true} onClose={vi.fn()} />
        </ProfileContext.Provider>
      </ThemeProvider>
    );

    const link = screen.getByRole("link", { name: /\+ Guardar en Linker/i });
    const href = link.getAttribute("href");

    expect(href).toMatch(/^javascript:\(function\(\)/);
    expect(href).not.toContain("React has blocked");

    const zipLink = screen.getByRole("link", {
      name: /Descargar extensión \(\.zip\)/i,
    });
    expect(zipLink).toHaveAttribute("href", "/downloads/linker-extension.zip");

    expect(screen.getByAltText("Linker")).toBeInTheDocument();
    expect(screen.getByText("Gabriel Reyes")).toBeInTheDocument();
  });
});
