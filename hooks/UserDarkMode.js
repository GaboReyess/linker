import { useState, useEffect } from "react";

export function useDarkMode() {
  // Leer el tema almacenado en localStorage o usar el modo claro por defecto
  const storedTheme = localStorage.getItem("theme") || "light";
  const [theme, setTheme] = useState(storedTheme);

  useEffect(() => {
    // Agregar o quitar la clase `dark-mode` en el body
    if (theme === "dark") {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }

    // Guardar la preferencia en localStorage
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Alternar entre los modos
  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return { theme, toggleTheme };
}
