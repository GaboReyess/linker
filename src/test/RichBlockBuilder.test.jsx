import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import RichBlockBuilder from "../components/linkers/RichBlockBuilder";

describe("RichBlockBuilder", () => {
  it("shows a live example preview for each block type and updates with user input", () => {
    render(<RichBlockBuilder onAdd={() => {}} />);

    expect(screen.getByText("Así se verá en tu Linker")).toBeInTheDocument();
    expect(screen.getByText("Ejemplo")).toBeInTheDocument();
    expect(screen.getByText("Mis redes y contacto")).toBeInTheDocument();

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "text_block" } });
    expect(screen.getByText("Sobre mí")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "action_button" } });
    expect(screen.getByText("Enviar correo")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "featured_card" } });
    expect(screen.getByText("Mi proyecto destacado")).toBeInTheDocument();

    const titleInput = screen.getByPlaceholderText("Título del bloque / botón");
    fireEvent.change(titleInput, { target: { value: "Portafolio 2026" } });
    expect(screen.getByText("Portafolio 2026")).toBeInTheDocument();
    expect(screen.queryByText("Ejemplo")).not.toBeInTheDocument();
  });
});
