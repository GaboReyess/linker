import { ExternalLink } from "lucide-react";
import { getFallbackFavicon, getSafeHref } from "../../services/metadataService";

/**
 * Renderiza un bloque del Linker público (/l/:slug) según su block_type.
 */
export default function LinkerBlockRenderer({ item }) {
  const blockType = item.block_type || "link_button";

  if (blockType === "section_header") {
    return <div className="view-linker-section-header">{item.name}</div>;
  }

  if (blockType === "text_block") {
    return (
      <div className="view-linker-text-block">
        {item.name && item.name !== "Nota" && (
          <div className="view-linker-text-title">{item.name}</div>
        )}
        {item.description && (
          <p className="view-linker-text-body mb-0">{item.description}</p>
        )}
      </div>
    );
  }

  if (blockType === "featured_card") {
    const safeUrl = getSafeHref(item.url);
    const safeOgImage = getSafeHref(item.og_image_url);
    const safeFavicon = getSafeHref(item.favicon_url) || (safeUrl ? getFallbackFavicon(safeUrl) : "");

    return (
      <a
        href={safeUrl || "#"}
        onClick={!safeUrl ? (e) => e.preventDefault() : undefined}
        className="view-linker-featured-card"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="view-linker-featured-inner">
          {safeOgImage && (
            <img
              src={safeOgImage}
              alt={item.name}
              className="view-linker-featured-image"
            />
          )}
          <div className="view-linker-featured-content">
            <div className="d-flex align-items-center gap-2">
              {safeFavicon && (
                <img
                  src={safeFavicon}
                  alt=""
                  className="view-linker-favicon view-linker-featured-favicon"
                />
              )}
              <span className="view-linker-featured-title">{item.name}</span>
              <ExternalLink
                size={14}
                className="view-linker-featured-arrow"
                aria-hidden="true"
              />
            </div>
            {item.description && (
              <p className="view-linker-featured-desc mb-0">{item.description}</p>
            )}
          </div>
        </div>
      </a>
    );
  }

  if (blockType === "action_button") {
    const safeActionUrl = getSafeHref(item.url, { allowContactSchemes: true });
    const isExternal = safeActionUrl?.startsWith("http");
    return (
      <a
        href={safeActionUrl || "#"}
        onClick={!safeActionUrl ? (e) => e.preventDefault() : undefined}
        className="view-linker-link view-linker-action-button"
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span className="view-linker-action-icon">
          {safeActionUrl?.startsWith("mailto:")
            ? "✉"
            : safeActionUrl?.startsWith("tel:")
              ? "☎"
              : "💬"}
        </span>
        <span className="view-linker-link-name">{item.name}</span>
        <ExternalLink
          size={15}
          className="view-linker-link-arrow"
          aria-hidden="true"
        />
      </a>
    );
  }

  const safeUrl = getSafeHref(item.url);
  const safeFavicon = getSafeHref(item.favicon_url) || (safeUrl ? getFallbackFavicon(safeUrl) : "");

  return (
    <a
      href={safeUrl || "#"}
      onClick={!safeUrl ? (e) => e.preventDefault() : undefined}
      className="view-linker-link"
      target="_blank"
      rel="noopener noreferrer"
    >
      {safeFavicon && (
        <img
          src={safeFavicon}
          alt=""
          className="view-linker-favicon"
        />
      )}
      <span className="view-linker-link-name">{item.name}</span>
      <ExternalLink
        size={15}
        className="view-linker-link-arrow"
        aria-hidden="true"
      />
    </a>
  );
}
