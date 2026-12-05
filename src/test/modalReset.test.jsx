import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CreateCategoryModal from "../components/category/CreateCategoryModal";
import CreateLinkModal from "../components/category/CreateLinkModal";

vi.mock("../services/supabaseClient", () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
    },
    from: vi.fn(),
  },
}));

describe("Modal state reset on close", () => {
  it("clears CreateCategoryModal fields when closed without saving and reopened", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <CreateCategoryModal isOpen={true} onClose={onClose} userId="user-1" />
    );

    const nameInput = screen.getByLabelText(/Nombre \*/i);
    const descInput = screen.getByLabelText(/Descripción/i);
    fireEvent.change(nameInput, { target: { value: "Trabajo" } });
    fireEvent.change(descInput, { target: { value: "Enlaces de oficina" } });

    expect(nameInput.value).toBe("Trabajo");
    expect(descInput.value).toBe("Enlaces de oficina");

    rerender(<CreateCategoryModal isOpen={false} onClose={onClose} userId="user-1" />);
    rerender(<CreateCategoryModal isOpen={true} onClose={onClose} userId="user-1" />);

    expect(screen.getByLabelText(/Nombre \*/i).value).toBe("");
    expect(screen.getByLabelText(/Descripción/i).value).toBe("");
  });

  it("clears CreateLinkModal fields when closed without saving and reopened", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <CreateLinkModal isOpen={true} onClose={onClose} categoryId={1} />
    );

    const urlInput = screen.getByLabelText(/Enlace \*/i);
    fireEvent.change(urlInput, { target: { value: "https://ejemplo.com" } });
    expect(urlInput.value).toBe("https://ejemplo.com");

    rerender(<CreateLinkModal isOpen={false} onClose={onClose} categoryId={1} />);
    rerender(<CreateLinkModal isOpen={true} onClose={onClose} categoryId={1} />);

    expect(screen.getByLabelText(/Enlace \*/i).value).toBe("");
  });
});
