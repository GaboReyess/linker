import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CommandPalette, {
  filterCommandItems,
} from "../components/tools/CommandPalette";
import { DataContext } from "../context/dataContext";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        in: async () => ({
          data: [
            {
              id: 100,
              name: "React Docs",
              link: "https://react.dev",
              description: "Documentación oficial",
              category: 1,
            },
          ],
          error: null,
        }),
      }),
    }),
  },
}));

describe("CommandPalette", () => {
  it("filters items by title, subtitle, url, or description", () => {
    const items = [
      { id: "1", title: "GitHub", subtitle: "Dev", url: "https://github.com" },
      { id: "2", title: "Figma", subtitle: "Diseño", url: "https://figma.com" },
    ];
    expect(filterCommandItems(items, "figma")).toHaveLength(1);
    expect(filterCommandItems(items, "github.com")).toHaveLength(1);
  });

  it("opens on Ctrl+K and searches categories, linkers, and links", async () => {
    render(
      <MemoryRouter>
        <DataContext.Provider
          value={{
            categories: [{ id: 1, name: "Desarrollo", description: "" }],
            linkers: [
              { id: "l1", title: "Mi Portfolio", slug: "mi-portfolio", description: "" },
            ],
            ensureCategories: async () => [
              { id: 1, name: "Desarrollo", description: "" },
            ],
            ensureLinkers: async () => [],
          }}
        >
          <CommandPalette />
        </DataContext.Provider>
      </MemoryRouter>
    );

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    const input = await screen.findByPlaceholderText(
      /Buscar links, categorías o Linkers/i
    );
    expect(input).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("React Docs")).toBeInTheDocument();
      expect(screen.getByText("Mi Portfolio")).toBeInTheDocument();
    });

    fireEvent.change(input, { target: { value: "Portfolio" } });
    expect(screen.getByText("Mi Portfolio")).toBeInTheDocument();
    expect(screen.queryByText("React Docs")).not.toBeInTheDocument();
  });
});
