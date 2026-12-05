import { useMemo } from "react";
import { getTextColor } from "../../utils/colorUtils";
import LinkerBlockRenderer from "./LinkerBlockRenderer";
import LinkerStatusBadges from "./LinkerStatusBadges";

/**
 * Live preview of how the public Linker (/l/:slug) will look before saving.
 */
export default function LinkerLivePreview({
  title,
  description,
  themeColor = "#4F46E5",
  items = [],
  categories = [],
  dynamicCategoryIds = [],
  isProtected = false,
  startsAt = "",
  expiresAt = "",
}) {
  const effectiveColor = themeColor || "#4F46E5";
  const textColor = getTextColor(effectiveColor);

  const previewItems = useMemo(() => {
    const hasEmbeddedDynamic = items.some((i) => i.isDynamicCategory);
    const staticUrls = new Set(
      items.filter((i) => !i.isDynamicCategory && i.url).map((i) => i.url)
    );

    if (hasEmbeddedDynamic) {
      const result = [];
      items.forEach((item, idx) => {
        if (item.isDynamicCategory) {
          const cat = categories.find((c) => c.id === item.category_id);
          const links = cat?.links || item.links || [];
          links.forEach((link) => {
            if (staticUrls.has(link.link)) return;
            staticUrls.add(link.link);
            result.push({
              id: `preview-dyn-${item.category_id}-${link.id}`,
              name: link.name,
              url: link.link,
              description: link.description || "",
              favicon_url: link.favicon_url || "",
              og_image_url: link.og_image_url || "",
              block_type: "link_button",
            });
          });
        } else {
          result.push({
            ...item,
            id: item.dbId || item.tempId || `preview-${idx}`,
          });
        }
      });
      return result;
    }

    const staticItems = items.map((item, idx) => ({
      ...item,
      id: item.dbId || item.tempId || `preview-${idx}`,
    }));

    const dynamicItems = [];
    dynamicCategoryIds.forEach((catId) => {
      const cat = categories.find((c) => c.id === catId);
      if (!cat?.links) return;
      cat.links.forEach((link) => {
        if (staticUrls.has(link.link)) return;
        staticUrls.add(link.link);
        dynamicItems.push({
          id: `preview-dyn-${cat.id}-${link.id}`,
          name: link.name,
          url: link.link,
          description: link.description || "",
          favicon_url: link.favicon_url || "",
          og_image_url: link.og_image_url || "",
          block_type: "link_button",
        });
      });
    });

    return [...staticItems, ...dynamicItems];
  }, [items, categories, dynamicCategoryIds]);

  const statusLinker = useMemo(
    () => ({
      is_protected: isProtected,
      starts_at: startsAt || null,
      expires_at: expiresAt || null,
    }),
    [isProtected, startsAt, expiresAt]
  );

  return (
    <div
      className="linker-preview-frame"
      style={{ "--theme-color": effectiveColor, "--theme-text": textColor }}
    >
      <div className="linker-preview-status-bar">
        <LinkerStatusBadges linker={statusLinker} />
      </div>

      <div className="linker-preview-content">
        <div className="view-linker-header">
          <h2 className="linker-preview-title">
            {title?.trim() || "Título de tu Linker"}
          </h2>
          {description?.trim() && (
            <p className="view-linker-description">{description}</p>
          )}
        </div>

        {previewItems.length === 0 ? (
          <div className="linker-preview-empty">
            Agrega links o vincula una categoría dinámica para ver la vista previa aquí.
          </div>
        ) : (
          <div className="view-linker-links">
            {previewItems.map((item) => (
              <LinkerBlockRenderer key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
