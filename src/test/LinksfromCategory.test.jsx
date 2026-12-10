import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LinksfromCategory from "../pages/category/LinksfromCategory";

const mockLinks = [
  {
    id: 10,
    name: "Documentación React",
    link: "https://react.dev",
    description: "Guía oficial",
    category: "1",
  },
];

vi.mock("../context/ThemeProvider", () => ({
  useTheme: () => ({ theme: "light" }),
}));

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: async () =>
            table === "categories"
              ? { data: { id: "1", name: "Frontend", color: "#4F46E5" }, error: null }
              : { data: null, error: null },
          then: (resolve) =>
            resolve({ data: table === "links" ? mockLinks : [], error: null }),
        }),
      }),
    }),
  },
}));

describe("LinksfromCategory", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows visible action buttons without hover in cards, list, and compact views", async () => {
    render(
      <MemoryRouter initialEntries={["/categories/1"]}>
        <Routes>
          <Route path="/categories/:id" element={<LinksfromCategory />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Documentación React")).toBeInTheDocument();
    });

    // Toolbar buttons
    expect(screen.getByText("Volver")).toBeInTheDocument();
    expect(screen.getByText("Verificar enlaces")).toBeInTheDocument();
    expect(screen.getByText("Agregar enlace")).toBeInTheDocument();

    // Cards view: actions visible immediately without hover
    expect(screen.getByLabelText("Código QR")).toBeInTheDocument();
    expect(screen.getByLabelText("Editar enlace")).toBeInTheDocument();
    expect(screen.getByLabelText("Eliminar enlace")).toBeInTheDocument();

    // List view: actions visible immediately without hover
    fireEvent.click(screen.getByLabelText("Vista de lista"));
    expect(screen.getByLabelText("Editar enlace")).toBeInTheDocument();
    expect(screen.getByLabelText("Eliminar enlace")).toBeInTheDocument();

    // Compact view: actions visible immediately without hover
    fireEvent.click(screen.getByLabelText("Vista compacta"));
    expect(screen.getByLabelText("Editar enlace")).toBeInTheDocument();
    expect(screen.getByLabelText("Eliminar enlace")).toBeInTheDocument();
  });
});
