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
});
