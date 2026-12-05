import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Copy,
  ExternalLink,
  Folder,
  Layers,
  Link2,
  QrCode,
  Search,
} from "lucide-react";
import { supabase } from "../../services/supabaseClient";
import { useAppData } from "../../context/dataContext";
import QrShareModal from "../ui/QrShareModal";

export function filterCommandItems(items, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return items.slice(0, 12);

  return items
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q))
    )
    .slice(0, 20);
}

export default function CommandPalette() {
  const navigate = useNavigate();
  const { categories, linkers, ensureCategories, ensureLinkers } = useAppData();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [linksList, setLinksList] = useState([]);
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [qrTarget, setQrTarget] = useState(null);

  const inputRef = useRef(null);
  const loadedLinksRef = useRef(false);

  const loadLinks = useCallback(async (cats) => {
    if (loadedLinksRef.current || !cats || cats.length === 0) return;
    setLoadingLinks(true);
    const catIds = cats.map((c) => c.id);
    const catMap = new Map(cats.map((c) => [c.id, c.name]));
    const { data, error } = await supabase
      .from("links")
      .select("id, name, link, description, category")
      .in("category", catIds);

    if (!error && data) {
      loadedLinksRef.current = true;
      setLinksList(
        data.map((l) => ({
          id: `link-${l.id}`,
          type: "link",
          title: l.name,
          subtitle: catMap.get(l.category) || "Enlace",
          url: l.link,
          description: l.description || "",
          categoryId: l.category,
        }))
      );
    }
    setLoadingLinks(false);
  }, []);

  const openPalette = useCallback(async () => {
    setIsOpen(true);
    setQuery("");
    setActiveIndex(0);
    const [cats] = await Promise.all([ensureCategories(), ensureLinkers()]);
    loadLinks(cats);
  }, [ensureCategories, ensureLinkers, loadLinks]);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIndex(0);
            Promise.all([ensureCategories(), ensureLinkers()]).then(([cats]) => {
              loadLinks(cats);
            });
          }
          return next;
        });
      }
    };

    const handleCustomOpen = () => {
      openPalette();
    };

    window.addEventListener("keydown", handleGlobalKey);
    window.addEventListener("linker:open-search", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleGlobalKey);
      window.removeEventListener("linker:open-search", handleCustomOpen);
    };
  }, [ensureCategories, ensureLinkers, loadLinks, openPalette]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  const allItems = useMemo(() => {
    const catItems = (categories || []).map((c) => ({
      id: `cat-${c.id}`,
      type: "category",
      title: c.name,
      subtitle: "Categoría",
      description: c.description || "",
      route: `/categories/${c.id}`,
    }));

    const linkerItems = (linkers || []).map((l) => ({
      id: `linker-${l.id}`,
      type: "linker",
      title: l.title,
      subtitle: `/l/${l.slug}`,
      url:
        typeof window !== "undefined"
          ? `${window.location.origin}/l/${l.slug}`
          : `/l/${l.slug}`,
      description: l.description || "",
      route: `/linkers/${l.id}/edit`,
      themeColor: l.theme_color || "#4F46E5",
    }));

    return [...linksList, ...linkerItems, ...catItems];
  }, [categories, linkers, linksList]);

  const results = useMemo(
    () => filterCommandItems(allItems, query),
    [allItems, query]
  );

  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  const handleOpenItem = (item) => {
    if (!item) return;
    setIsOpen(false);
    if (item.type === "link" || item.type === "linker") {
      try {
        const parsed = new URL(item.url, window.location.origin);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          window.open(parsed.href, "_blank", "noopener,noreferrer");
        }
      } catch {
        // ignore invalid URL
      }
    } else if (item.route) {
      navigate(item.route);
    }
  };

  const handleCopyItem = (item) => {
    if (!item?.url) return;
    navigator.clipboard?.writeText(item.url).then(() => {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleOpenQr = (item) => {
    if (!item?.url) return;
    setIsOpen(false);
    setQrTarget({
      url: item.url,
      title: item.title,
      color: item.themeColor || "#4F46E5",
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }
    const activeItem = results[safeActiveIndex];
    if (!activeItem) return;

    if (e.key === "Enter") {
      e.preventDefault();
      handleOpenItem(activeItem);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
      const hasSelection =
        window.getSelection && String(window.getSelection()).length > 0;
      if (!hasSelection && activeItem.url) {
        e.preventDefault();
        handleCopyItem(activeItem);
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "q") {
      if (activeItem.url) {
        e.preventDefault();
        handleOpenQr(activeItem);
      }
    }
  };

  const renderIcon = (type) => {
    if (type === "category") return <Folder size={16} aria-hidden="true" />;
    if (type === "linker") return <Layers size={16} aria-hidden="true" />;
    return <Link2 size={16} aria-hidden="true" />;
  };

  return (
    <>
      {isOpen && (
        <div
          className="command-palette-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Búsqueda global"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div className="command-palette-dialog" onKeyDown={handleKeyDown}>
            <div className="command-palette-input-wrap">
              <Search size={18} className="opacity-75" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                className="command-palette-input"
                placeholder="Buscar links, categorías o Linkers..."
                aria-label="Buscar links, categorías o Linkers"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
              />
              <kbd className="command-palette-kbd">Esc</kbd>
            </div>

            <div className="command-palette-results">
              {loadingLinks && results.length === 0 ? (
                <div className="p-3 text-center small text-muted">
                  Cargando resultados...
                </div>
              ) : results.length === 0 ? (
                <div className="p-4 text-center small text-muted">
                  No se encontraron resultados para "{query}".
                </div>
              ) : (
                results.map((item, idx) => {
                  const isActive = idx === safeActiveIndex;
                  return (
                    <div
                      key={item.id}
                      className={`command-palette-item ${
                        isActive ? "is-selected" : ""
                      }`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleOpenItem(item)}
                    >
                      <div className="d-flex align-items-center gap-2 overflow-hidden">
                        {renderIcon(item.type)}
                        <div className="overflow-hidden">
                          <div className="fw-semibold small text-truncate">
                            {item.title}
                          </div>
                          <div
                            className="text-muted text-truncate"
                            style={{ fontSize: "0.75rem" }}
                          >
                            {item.subtitle}
                            {item.url ? ` · ${item.url}` : ""}
                          </div>
                        </div>
                      </div>

                      <div
                        className="d-flex align-items-center gap-1 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {item.url && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary py-0 px-2"
                              title="Copiar enlace (Ctrl+C)"
                              onClick={() => handleCopyItem(item)}
                            >
                              {copiedId === item.id ? (
                                <span style={{ fontSize: "0.7rem" }}>✓</span>
                              ) : (
                                <Copy size={12} />
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary py-0 px-2"
                              title="Código QR (Ctrl+Q)"
                              onClick={() => handleOpenQr(item)}
                            >
                              <QrCode size={12} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary py-0 px-2"
                          title="Abrir (Enter)"
                          onClick={() => handleOpenItem(item)}
                        >
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="command-palette-footer">
              <span>
                <kbd className="command-palette-kbd">↑↓</kbd> Navegar
              </span>
              <span>
                <kbd className="command-palette-kbd">Enter</kbd> Abrir
              </span>
              <span>
                <kbd className="command-palette-kbd">Ctrl+C</kbd> Copiar
              </span>
              <span>
                <kbd className="command-palette-kbd">Ctrl+Q</kbd> QR
              </span>
            </div>
          </div>
        </div>
      )}

      <QrShareModal
        isOpen={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
        url={qrTarget?.url || ""}
        title={qrTarget?.title || ""}
        initialColor={qrTarget?.color || "#4F46E5"}
      />
    </>
  );
}
