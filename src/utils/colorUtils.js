// utils/colorUtils.js

export function getTextColor(backgroundColor) {
    // Convertir el color hexadecimal a RGB
    const hexToRgb = (hex) => {
      hex = hex.replace(/^#/, "");
      if (hex.length === 3) {
        hex = hex.split("").map((h) => h + h).join("");
      }
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return [r, g, b];
    };
  
    const [r, g, b] = hexToRgb(backgroundColor);
  
    // Cálculo de la luminosidad relativa
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
    // Si la luminosidad es alta (> 0.5), usa negro; de lo contrario, usa blanco
    return luminance > 0.5 ? "#000000" : "#FFFFFF";
  }
  