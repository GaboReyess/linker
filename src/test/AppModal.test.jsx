import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AppModal from "../components/ui/AppModal";

describe("AppModal", () => {
  it("renders title and children when open", () => {
    render(
      <AppModal isOpen={true} onClose={vi.fn()} title="Crear categoría">
        <p>Contenido del modal</p>
      </AppModal>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Crear categoría")).toBeInTheDocument();
    expect(screen.getByText("Contenido del modal")).toBeInTheDocument();
  });

  it("does not close on backdrop click and shows guidance banner", () => {
    const onClose = vi.fn();
    render(
      <AppModal isOpen={true} onClose={onClose} title="Modal abierto">
        <p>Contenido</p>
      </AppModal>
    );

    const backdrop = screen.getByRole("dialog");
    fireEvent.mouseDown(backdrop);

    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Para cerrarlo, haz clic en ✕ o en Cancelar/i)
    ).toBeInTheDocument();
  });

  it("calls onClose when clicking the close button", () => {
    const onClose = vi.fn();
    render(
      <AppModal isOpen={true} onClose={onClose} title="Modal">
        <p>Contenido</p>
      </AppModal>
    );

    fireEvent.click(screen.getByRole("button", { name: "Cerrar modal" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("blocks closing when disableClose is true", () => {
    const onClose = vi.fn();
    render(
      <AppModal isOpen={true} onClose={onClose} disableClose={true} title="Guardando">
        <p>Contenido</p>
      </AppModal>
    );

    const closeBtn = screen.getByRole("button", { name: "Cerrar modal" });
    expect(closeBtn).toBeDisabled();
    fireEvent.click(closeBtn);
    expect(onClose).not.toHaveBeenCalled();
  });
});
