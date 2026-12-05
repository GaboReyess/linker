import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../context/ThemeProvider";
import Landing from "../pages/public/Landing";
import PrivacyPolicy from "../pages/public/PrivacyPolicy";
import TermsOfService from "../pages/public/TermsOfService";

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
  });

  it("renders PrivacyPolicy and TermsOfService", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <PrivacyPolicy />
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
});
