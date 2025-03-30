import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css"; // Importa Bootstrap primero
import "./index.css"; // Luego tus estilos personalizados

import App from "./App";
import { ThemeProvider } from "./context/ThemeProvider"; // Importar el ThemeProvider

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
