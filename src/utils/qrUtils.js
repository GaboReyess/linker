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
 * Generates an SVG string for a QR code, optionally wrapped in a clean frame
 * with a label and Linker branding badge.
 */
export async function generateQrSvg(
  url,
  {
    fgColor = "#111827",
    bgColor = "#FFFFFF",
    size = 300,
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
  const hasLabel = Boolean(label?.trim());
  const footerHeight = hasLabel ? 64 : 36;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + footerHeight;
  const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const innerContent = innerMatch ? innerMatch[1] : "";
  const safeLabel = escapeXml((label || "").trim().slice(0, 36));
  const brandY = hasLabel ? size + padding + 48 : size + padding + 22;
  const brandX = totalWidth / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <rect x="2" y="2" width="${totalWidth - 4}" height="${totalHeight - 4}" rx="20" fill="${bgColor}" stroke="${fgColor}" stroke-width="3" />
  <g transform="translate(${padding}, ${padding})">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${innerContent}</svg>
  </g>
  ${
    safeLabel
      ? `<text x="${totalWidth / 2}" y="${size + padding + 22}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="${fgColor}">${safeLabel}</text>`
      : ""
  }
  <g transform="translate(${brandX - 30}, ${brandY - 11})" fill="none" stroke="${fgColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
    <path d="M7 10.5L5 12.5a2.8 2.8 0 0 1-4-4l2-2a2.8 2.8 0 0 1 4 0" />
    <path d="M7 5.5L9 3.5a2.8 2.8 0 0 1 4 4l-2 2a2.8 2.8 0 0 1-4 0" />
  </g>
  <text x="${brandX + 10}" y="${brandY}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="${fgColor}" opacity="0.72">Linker</text>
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
  const hasLabel = Boolean(label?.trim());
  const footerHeight = hasLabel ? 190 : 100;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + footerHeight;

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

  if (hasLabel) {
    ctx.fillStyle = fgColor;
    ctx.font = "bold 48px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label.trim().slice(0, 36), totalWidth / 2, size + padding + 64);
  }

  const brandY = hasLabel ? size + padding + 142 : size + padding + 64;
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(totalWidth / 2 - 74, brandY - 12, 13, 0.25 * Math.PI, 1.35 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(totalWidth / 2 - 58, brandY - 22, 13, 1.25 * Math.PI, 0.35 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = fgColor;
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Linker", totalWidth / 2 - 34, brandY);
  ctx.restore();

  return outCanvas.toDataURL("image/png");
}
