import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ImportBookmarksModal from "../components/tools/ImportBookmarksModal";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: () => ({ insert: async () => ({ error: null }) }),
  },
}));

describe("ImportBookmarksModal", () => {
  it("renders file upload input and sample loader/download buttons", () => {
    render(
      <ImportBookmarksModal
        isOpen={true}
        onClose={vi.fn()}
        userId="u1"
        existingCategories={[]}
        onImported={vi.fn()}
      />
    );

    expect(screen.getByText("Importar marcadores")).toBeInTheDocument();
    expect(
      screen.getByText(/Seleccionar bookmarks\.html/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Cargar ejemplo de prueba/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Descargar ejemplo/i })
    ).toHaveAttribute("href", "/downloads/bookmarks-ejemplo.html");
  });
});
