import QRCode from "qrcode";

let cachedBrandIconDataUrl = null;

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

async function getBrandIconDataUrl() {
  if (cachedBrandIconDataUrl) return cachedBrandIconDataUrl;
  if (typeof window === "undefined" || typeof fetch !== "function") return null;

  try {
    const res = await fetch("/icons/Linker-icon-light.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (dataUrl) cachedBrandIconDataUrl = dataUrl;
    return dataUrl;
  } catch {
    return null;
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Generates an SVG string for a QR code, optionally wrapped in a clean frame
 * with a label and the official Linker icon.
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
  const footerHeight = hasLabel ? 68 : 40;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + footerHeight;
  const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const viewBoxMatch = rawSvg.match(/viewBox="([^"]+)"/i);
  const innerViewBox = viewBoxMatch ? viewBoxMatch[1] : `0 0 ${size} ${size}`;
  const innerContent = innerMatch ? innerMatch[1] : "";
  const safeLabel = escapeXml((label || "").trim().slice(0, 36));
  const brandY = hasLabel ? size + padding + 50 : size + padding + 24;
  const centerX = totalWidth / 2;
  const iconDataUrl = await getBrandIconDataUrl();

  const brandBlock = iconDataUrl
    ? `<image href="${iconDataUrl}" x="${centerX - 36}" y="${brandY - 15}" width="18" height="18" />
  <text x="${centerX - 12}" y="${brandY - 1}" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="${fgColor}" opacity="0.8">Linker</text>`
    : `<text x="${centerX}" y="${brandY - 1}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="${fgColor}" opacity="0.8">Linker</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <rect x="2" y="2" width="${totalWidth - 4}" height="${totalHeight - 4}" rx="20" fill="${bgColor}" stroke="${fgColor}" stroke-width="3" />
  <g transform="translate(${padding}, ${padding})">
    <svg width="${size}" height="${size}" viewBox="${innerViewBox}">${innerContent}</svg>
  </g>
  ${
    safeLabel
      ? `<text x="${centerX}" y="${size + padding + 22}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="${fgColor}">${safeLabel}</text>`
      : ""
  }
  ${brandBlock}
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
  const footerHeight = hasLabel ? 200 : 110;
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

  const brandY = hasLabel ? size + padding + 148 : size + padding + 70;
  const iconDataUrl = await getBrandIconDataUrl();
  if (iconDataUrl) {
    try {
      const iconImg = await loadImage(iconDataUrl);
      ctx.drawImage(iconImg, totalWidth / 2 - 92, brandY - 42, 52, 52);
    } catch {
      // ignore if image fails to decode
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = fgColor;
  ctx.font = "bold 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = iconDataUrl ? "left" : "center";
  ctx.fillText(
    "Linker",
    iconDataUrl ? totalWidth / 2 - 26 : totalWidth / 2,
    brandY - 4
  );
  ctx.restore();

  return outCanvas.toDataURL("image/png");
}
