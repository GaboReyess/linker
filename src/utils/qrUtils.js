import QRCode from "qrcode";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sanitizeFileName(name = "linker-qr") {
  return (
    String(name)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "linker-qr"
  );
}

/**
 * Generates an SVG string for a QR code, optionally wrapped in a clean frame with a label.
 */
export async function generateQrSvg(
  url,
  {
    fgColor = "#111827",
    bgColor = "#FFFFFF",
    size = 280,
    label = "",
    showFrame = false,
  } = {}
) {
  const rawSvg = await QRCode.toString(url, {
    type: "svg",
    width: size,
    margin: 2,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  if (!showFrame) {
    return rawSvg;
  }

  const padding = 24;
  const labelHeight = label?.trim() ? 42 : 12;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + labelHeight;
  const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const innerContent = innerMatch ? innerMatch[1] : "";
  const safeLabel = escapeXml((label || "").trim().slice(0, 36));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <rect x="2" y="2" width="${totalWidth - 4}" height="${totalHeight - 4}" rx="20" fill="${bgColor}" stroke="${fgColor}" stroke-width="3" />
  <g transform="translate(${padding}, ${padding})">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${innerContent}</svg>
  </g>
  ${
    safeLabel
      ? `<text x="${totalWidth / 2}" y="${size + padding + 28}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="${fgColor}">${safeLabel}</text>`
      : ""
  }
</svg>`;
}

/**
 * Generates a high-resolution PNG Data URL (1024px base) for download.
 */
export async function generateQrPngDataUrl(
  url,
  {
    fgColor = "#111827",
    bgColor = "#FFFFFF",
    size = 1024,
    label = "",
    showFrame = false,
  } = {}
) {
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, url, {
    width: size,
    margin: 2,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  if (!showFrame) {
    return qrCanvas.toDataURL("image/png");
  }

  const padding = 72;
  const labelHeight = label?.trim() ? 120 : 32;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + labelHeight;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = totalWidth;
  outCanvas.height = totalHeight;
  const ctx = outCanvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, totalWidth - 24, totalHeight - 24);

  ctx.drawImage(qrCanvas, padding, padding);

  if (label?.trim()) {
    ctx.fillStyle = fgColor;
    ctx.font = "bold 46px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label.trim().slice(0, 36), totalWidth / 2, size + padding + 78);
  }

  return outCanvas.toDataURL("image/png");
}
