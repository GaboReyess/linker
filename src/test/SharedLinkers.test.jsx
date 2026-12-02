import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SharedLinkers from "../pages/linkers/SharedLinkers";
import { DataContext } from "../context/dataContext";
import { ThemeProvider } from "../context/ThemeProvider";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: () => ({ delete: () => ({ eq: async () => ({ error: null }) }) }),
  },
}));

function renderSharedLinkers(linkers) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <DataContext.Provider
          value={{
            linkers,
            loadingLinkers: false,
            ensureLinkers: vi.fn(),
            removeLinker: vi.fn(),
          }}
        >
          <SharedLinkers />
        </DataContext.Provider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe("SharedLinkers", () => {
  it("renders empty state when there are no special-access or shared linkers", () => {
    renderSharedLinkers([
      { id: "1", title: "Linker normal", slug: "normal", itemCount: 2 },
    ]);

    expect(screen.getByText("Linkers Compartidos")).toBeInTheDocument();
    expect(
      screen.getByText("No hay Linkers en esta sección")
    ).toBeInTheDocument();
  });

  it("shows only linkers with special access and their status badges", () => {
    renderSharedLinkers([
      { id: "1", title: "Linker público", slug: "publico", itemCount: 1 },
      {
        id: "2",
        title: "Linker privado",
        slug: "privado",
        itemCount: 3,
        is_protected: true,
        expires_at: "2020-01-01T00:00:00Z",
      },
    ]);

    expect(screen.queryByText("Linker público")).not.toBeInTheDocument();
    expect(screen.getByText("Linker privado")).toBeInTheDocument();
    expect(screen.getByText("Protegido con PIN")).toBeInTheDocument();
    expect(screen.getByText("Expirado")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Compartidos conmigo/i }));
    expect(
      screen.getByText("Aún no tienes Linkers compartidos contigo")
    ).toBeInTheDocument();
  });
});
