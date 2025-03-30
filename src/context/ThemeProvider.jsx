import { createContext, useContext, useState, useEffect } from "react";

// Crear el contexto
const ThemeContext = createContext();

// Hook personalizado para usar el tema
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  // Estado del tema (oscuro o claro)
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  // Alternar entre claro y oscuro
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme); // Guardar en localStorage
  };

  // Aplicar la clase al body para cambiar el fondo y colores globales
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
