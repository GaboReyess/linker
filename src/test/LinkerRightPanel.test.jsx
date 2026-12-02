import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import LinkerRightPanel from "../components/linkers/LinkerRightPanel";

describe("LinkerRightPanel", () => {
  const categories = [
    {
      id: 1,
      name: "Recursos",
      links: [
        { id: 11, name: "MDN Docs", link: "https://developer.mozilla.org" },
        { id: 12, name: "React Docs", link: "https://react.dev" },
      ],
    },
  ];

  it("shows dynamic categories and non-modifiable order notice in Ordenar tab and links in Vista previa", () => {
    render(
      <LinkerRightPanel
        panelTitle="Links seleccionados"
        emptyText="Sin links"
        submitLabel="Crear Linker"
        saving={false}
        error={null}
        onSave={vi.fn()}
        selectedItems={[]}
        onReorder={vi.fn()}
        onMove={vi.fn()}
        onRemove={vi.fn()}
        onToggleFeatured={vi.fn()}
        title="Mi Linker"
        description=""
        themeColor="#4F46E5"
        categories={categories}
        dynamicCategoryIds={[1]}
      />
    );

    expect(screen.getByText("Recursos")).toBeInTheDocument();
    expect(screen.getByText("MDN Docs")).toBeInTheDocument();
    expect(screen.getByText("React Docs")).toBeInTheDocument();
    expect(
      screen.getByText(/El orden propio de estos links no es modificable/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Vista previa/i }));
    expect(screen.getByText("MDN Docs")).toBeInTheDocument();
    expect(screen.getByText("React Docs")).toBeInTheDocument();
  });
});
