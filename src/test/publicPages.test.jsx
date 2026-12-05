import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../context/ThemeProvider";
import Landing from "../pages/public/Landing";
import DataPolicy from "../pages/public/DataPolicy";
import TermsOfService from "../pages/public/TermsOfService";
import Register from "../pages/auth/Register";

describe("Public Landing and Legal pages", () => {
  it("renders Landing with CTAs and PublicFooter", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <Landing />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /Organiza tus enlaces/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Comenzar gratis/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Términos de uso/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Privacidad/i })
    ).toBeInTheDocument();

    const pinTab = screen.getByRole("tab", { name: /Con PIN/i });
    fireEvent.click(pinTab);
    expect(screen.getByText(/Kit de Lanzamiento Q4/i)).toBeInTheDocument();
  });

  it("renders PrivacyPolicy and TermsOfService", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <DataPolicy />
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(screen.getByText("Política de Privacidad")).toBeInTheDocument();

    render(
      <MemoryRouter>
        <ThemeProvider>
          <TermsOfService />
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(
      screen.getByText("Términos y Condiciones de Uso")
    ).toBeInTheDocument();
  });

  it("requires accepting policies on Register before submitting", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <Register />
        </ThemeProvider>
      </MemoryRouter>
    );

    const checkbox = screen.getByRole("checkbox", {
      name: /He leído y acepto los/i,
    });
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toBeRequired();
    expect(
      screen.getAllByRole("link", { name: /Términos de uso/i }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /Política de Privacidad/i })
    ).toBeInTheDocument();

    fireEvent.submit(
      screen.getByRole("button", { name: /Registrarse/i }).closest("form")
    );
    expect(
      screen.getByText(/Debes aceptar los Términos de uso y la Política de Privacidad/i)
    ).toBeInTheDocument();
  });

  it("shows 'Volver al registro' on legal pages when opened from Register", () => {
    render(
      <MemoryRouter initialEntries={["/privacy?from=register"]}>
        <ThemeProvider>
          <DataPolicy />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole("button", { name: /Volver al registro/i })
    ).toBeInTheDocument();
  });
});
