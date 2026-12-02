import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CategoryLinksSelector from "../components/linkers/CategoryLinksSelector";

describe("CategoryLinksSelector", () => {
  const categories = [
    {
      id: 1,
      name: "Desarrollo",
      color: "#4F46E5",
      links: [{ id: 10, name: "GitHub", link: "https://github.com" }],
    },
    {
      id: 2,
      name: "Diseño",
      color: "#10B981",
      links: [{ id: 20, name: "Figma", link: "https://figma.com" }],
    },
  ];

  it("shows loader while loading categories", () => {
    render(
      <CategoryLinksSelector
        categories={[]}
        loading={true}
        expandedCat={null}
        onToggleExpand={vi.fn()}
        isLinkSelected={() => false}
        onToggleLink={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Cargando categorías y links/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/No tienes categorías con links aún/i)
    ).not.toBeInTheDocument();
  });

  it("disables category marked as dynamic and keeps others interactive", () => {
    const onToggleExpand = vi.fn();
    render(
      <CategoryLinksSelector
        categories={categories}
        loading={false}
        expandedCat={null}
        onToggleExpand={onToggleExpand}
        dynamicCategoryIds={[1]}
        isLinkSelected={() => false}
        onToggleLink={vi.fn()}
      />
    );

    const devBtn = screen.getByRole("button", { name: /Desarrollo/i });
    const designBtn = screen.getByRole("button", { name: /Diseño/i });

    expect(devBtn).toBeDisabled();
    expect(screen.getByText("Dinámica")).toBeInTheDocument();
    expect(
      screen.getByText(/Incluida automáticamente por sincronización dinámica/i)
    ).toBeInTheDocument();

    expect(designBtn).toBeEnabled();
    fireEvent.click(designBtn);
    expect(onToggleExpand).toHaveBeenCalledWith(2);
  });

  it("shows search input and Ver más when there are more than 6 categories", () => {
    const manyCategories = Array.from({ length: 8 }, (_, idx) => ({
      id: idx + 1,
      name: `Categoría ${idx + 1}`,
      color: "#4F46E5",
      links: Array.from({ length: 10 }, (__, lIdx) => ({
        id: (idx + 1) * 100 + lIdx,
        name: `Tool ${idx + 1}-${lIdx + 1}`,
        link: `https://example.com/${idx + 1}/${lIdx + 1}`,
      })),
    }));

    render(
      <CategoryLinksSelector
        categories={manyCategories}
        loading={false}
        expandedCat={null}
        onToggleExpand={vi.fn()}
        isLinkSelected={() => false}
        onToggleLink={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Buscar en Mis Links")).toBeInTheDocument();
    expect(screen.getByText("Categoría 6")).toBeInTheDocument();
    expect(screen.queryByText("Categoría 7")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Ver más \(2 restantes\)/i })
    );
    expect(screen.getByText("Categoría 7")).toBeInTheDocument();
    expect(screen.getByText("Categoría 8")).toBeInTheDocument();

    // Searching by category name keeps it collapsed
    fireEvent.change(screen.getByLabelText("Buscar en Mis Links"), {
      target: { value: "Categoría 8" },
    });
    expect(screen.getByText("Categoría 8")).toBeInTheDocument();
    expect(screen.queryByText("Tool 8-1")).not.toBeInTheDocument();

    // Searching by link name auto-expands respecting the 8-link pagination limit
    fireEvent.change(screen.getByLabelText("Buscar en Mis Links"), {
      target: { value: "Tool 8-" },
    });
    expect(screen.getByText("Tool 8-1")).toBeInTheDocument();
    expect(screen.getByText("Tool 8-8")).toBeInTheDocument();
    expect(screen.queryByText("Tool 8-9")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ver más \(2 restantes\)/i })
    ).toBeInTheDocument();
  });
});
