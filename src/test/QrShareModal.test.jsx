import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import QrShareModal from "../components/ui/QrShareModal";

describe("QrShareModal", () => {
  it("renders share link, QR preview image, and PNG/SVG download buttons", async () => {
    render(
      <QrShareModal
        isOpen={true}
        onClose={vi.fn()}
        url="https://linker.app/l/mi-portfolio"
        title="Mi Portfolio"
        initialColor="#4F46E5"
      />
    );

    expect(screen.getByText("Compartir y código QR")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("https://linker.app/l/mi-portfolio")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Descargar PNG/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Descargar SVG/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByAltText("Código QR de Mi Portfolio")
      ).toBeInTheDocument();
    });
  });
});
