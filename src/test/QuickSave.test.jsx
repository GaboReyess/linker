import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import QuickSave from "../pages/tools/QuickSave";
import { DataContext } from "../context/dataContext";
import { ThemeProvider } from "../context/ThemeProvider";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: () => ({ insert: async () => ({ error: null }) }),
  },
}));

vi.mock("../services/metadataService", () => ({
  fetchLinkMetadata: async () => null,
  getFallbackFavicon: () => "https://example.com/favicon.ico",
}));

function renderQuickSave(session, initialEntry = "/quick-save?url=https%3A%2F%2Freact.dev&title=React") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ThemeProvider>
        <DataContext.Provider
          value={{
            categories: [{ id: 1, name: "Desarrollo" }],
            linkers: [{ id: "l1", title: "Mi Portfolio", itemCount: 2 }],
            ensureCategories: vi.fn(),
            ensureLinkers: vi.fn(),
            invalidateCategories: vi.fn(),
            invalidateLinkers: vi.fn(),
          }}
        >
          <QuickSave session={session} />
        </DataContext.Provider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe("QuickSave", () => {
  it("prompts to login when there is no active session", () => {
    renderQuickSave(null);
    expect(screen.getByText("Inicia sesión para guardar")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Iniciar sesión/i })
    ).toHaveAttribute(
      "href",
      expect.stringContaining("/login?redirect=")
    );
  });

  it("prefills url and title from query params when authenticated", () => {
    renderQuickSave({ user: { id: "u1" } });
    expect(screen.getByDisplayValue("https://react.dev")).toBeInTheDocument();
    expect(screen.getByDisplayValue("React")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Guardar enlace/i })
    ).toBeInTheDocument();
  });
});
