import { isValidHttpUrl } from "../services/metadataService";

const DEFAULT_COLORS = [
  "#4F46E5",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
];

function isGenericRootFolder(name) {
  const normalized = (name || "").trim().toLowerCase();
  return [
    "bookmarks",
    "marcadores",
    "bookmarks bar",
    "barra de marcadores",
    "other bookmarks",
    "otros marcadores",
    "bookmarks menu",
    "menú de marcadores",
  ].includes(normalized);
}

/**
 * Parses a Netscape-format bookmarks.html exported from Brave, Chrome, Firefox, or Edge.
 * Returns folder groups ready for preview and selective import.
 */
export function parseBookmarksHtml(htmlText) {
  if (!htmlText || typeof htmlText !== "string") return [];

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, "text/html");
  const groupsMap = new Map();

  const ensureGroup = (folderName) => {
    const cleanName = (folderName || "").trim() || "Marcadores importados";
    if (!groupsMap.has(cleanName)) {
      const idx = groupsMap.size;
      groupsMap.set(cleanName, {
        id: `folder-${idx}`,
        folderName: cleanName,
        color: DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
        selected: true,
        links: [],
      });
    }
    return groupsMap.get(cleanName);
  };

  const walkDl = (dlElement, currentFolder) => {
    if (!dlElement) return;
    const children = Array.from(dlElement.children);

    for (let i = 0; i < children.length; i += 1) {
      const node = children[i];
      if (node.tagName === "DT") {
        const directHeading = Array.from(node.children).find(
          (el) => el.tagName === "H3"
        );
        const directAnchor = Array.from(node.children).find(
          (el) => el.tagName === "A"
        );
        const nestedDl = Array.from(node.children).find(
          (el) => el.tagName === "DL"
        );

        if (directHeading) {
          const headingText = directHeading.textContent?.trim() || "";
          const nextFolder = isGenericRootFolder(headingText)
            ? currentFolder
            : headingText;
          const siblingDl =
            nestedDl ||
            (children[i + 1]?.tagName === "DL" ? children[i + 1] : null);
          if (siblingDl) {
            walkDl(siblingDl, nextFolder);
          }
          continue;
        }

        if (directAnchor) {
          const href = directAnchor.getAttribute("HREF") || directAnchor.getAttribute("href") || "";
          if (isValidHttpUrl(href)) {
            const group = ensureGroup(currentFolder);
            const title =
              directAnchor.textContent?.trim() || new URL(href).hostname;
            group.links.push({
              id: `bm-${group.links.length}-${href}`,
              name: title.slice(0, 80),
              url: href.trim(),
              selected: true,
            });
          }
        }
      } else if (node.tagName === "DL") {
        walkDl(node, currentFolder);
      }
    }
  };

  const rootDls = Array.from(doc.querySelectorAll("body > dl"));
  if (rootDls.length > 0) {
    rootDls.forEach((dl) => walkDl(dl, "Marcadores importados"));
  } else {
    const firstDl = doc.querySelector("dl");
    if (firstDl) walkDl(firstDl, "Marcadores importados");
  }

  return Array.from(groupsMap.values()).filter((g) => g.links.length > 0);
}
