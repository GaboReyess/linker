import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import DynamicCategoriesSelector from "../components/linkers/DynamicCategoriesSelector";

describe("DynamicCategoriesSelector", () => {
  it("shows search and Ver más when there are more than 6 categories", () => {
    const many = Array.from({ length: 8 }, (_, idx) => ({
      id: idx + 1,
      name: `Dinámica ${idx + 1}`,
      links: [],
    }));

    render(
      <DynamicCategoriesSelector
        categories={many}
        linkedCategoryIds={[]}
        onChange={vi.fn()}
      />
    );

    expect(
      screen.getByLabelText("Buscar en Categorías Dinámicas")
    ).toBeInTheDocument();
    expect(screen.getByText("Dinámica 6")).toBeInTheDocument();
    expect(screen.queryByText("Dinámica 7")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Ver más \(2 restantes\)/i })
    );
    expect(screen.getByText("Dinámica 7")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Buscar en Categorías Dinámicas"), {
      target: { value: "Dinámica 8" },
    });
    expect(screen.getByText("Dinámica 8")).toBeInTheDocument();
    expect(screen.queryByText("Dinámica 1")).not.toBeInTheDocument();
  });
});
