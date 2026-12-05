import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Download, FolderInput, Upload } from "lucide-react";
import AppModal from "../ui/AppModal";
import { supabase } from "../../services/supabaseClient";
import { getFallbackFavicon } from "../../services/metadataService";
import { parseBookmarksHtml } from "../../utils/bookmarksParser";
import { isLocalDev } from "../../utils/env";

export default function ImportBookmarksModal({
  isOpen,
  onClose,
  userId,
  existingCategories = [],
  onImported,
}) {
  const [groups, setGroups] = useState([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState(null);
  const [importing, setImporting] = useState(false);
  const [summary, setSummary] = useState(null);
  const fileInputRef = useRef(null);

  const resetState = () => {
    setGroups([]);
    setFileName("");
    setError(null);
    setSummary(null);
    setImporting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  const handleClose = () => {
    if (importing) return;
    resetState();
    onClose();
  };

  const processHtml = (html, name) => {
    setError(null);
    setSummary(null);
    const parsed = parseBookmarksHtml(html);
    if (parsed.length === 0) {
      setGroups([]);
      setFileName(name);
      setError("No se encontraron marcadores válidos (HTTP/HTTPS) en el archivo.");
      return;
    }
    setFileName(name);
    setGroups(parsed);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    processHtml(text, file.name);
  };

  const handleLoadSample = async () => {
    setError(null);
    try {
      const res = await fetch("/downloads/bookmarks-ejemplo.html");
      if (!res.ok) throw new Error("No se pudo cargar el archivo de prueba.");
      const text = await res.text();
      processHtml(text, "bookmarks-ejemplo.html");
    } catch {
      setError("No se pudo cargar el archivo de prueba.");
    }
  };

  const toggleGroup = (groupId) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextSelected = !g.selected;
        return {
          ...g,
          selected: nextSelected,
          links: g.links.map((l) => ({ ...l, selected: nextSelected })),
        };
      })
    );
  };

  const toggleLink = (groupId, linkId) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextLinks = g.links.map((l) =>
          l.id === linkId ? { ...l, selected: !l.selected } : l
        );
        return {
          ...g,
          selected: nextLinks.some((l) => l.selected),
          links: nextLinks,
        };
      })
    );
  };

  const selectedCount = useMemo(
    () =>
      groups.reduce(
        (acc, g) => acc + g.links.filter((l) => l.selected).length,
        0
      ),
    [groups]
  );

  const handleImport = async () => {
    if (!userId || selectedCount === 0) return;
    setImporting(true);
    setError(null);

    try {
      let createdCategories = 0;
      let importedLinks = 0;

      const existingByName = new Map(
        (existingCategories || []).map((c) => [
          c.name.trim().toLowerCase(),
          c,
        ])
      );

      for (const group of groups) {
        const chosenLinks = group.links.filter((l) => l.selected);
        if (chosenLinks.length === 0) continue;

        const key = group.folderName.trim().toLowerCase();
        let targetCategory = existingByName.get(key);

        if (!targetCategory) {
          const { data: createdCat, error: catError } = await supabase
            .from("categories")
            .insert({
              user_id: userId,
              name: group.folderName.trim(),
              description: "Importada desde marcadores",
              color: group.color,
            })
            .select()
            .single();

          if (catError || !createdCat) {
            throw new Error(
              catError?.message || `Error al crear categoría ${group.folderName}`
            );
          }

          targetCategory = createdCat;
          existingByName.set(key, createdCat);
          createdCategories += 1;
        }

        const rows = chosenLinks.map((l) => ({
          name: l.name,
          link: l.url,
          description: "",
          category: targetCategory.id,
          favicon_url: getFallbackFavicon(l.url) || null,
        }));

        const { error: linksError } = await supabase.from("links").insert(rows);
        if (linksError) {
          throw new Error(linksError.message);
        }

        importedLinks += rows.length;
      }

      setSummary({ createdCategories, importedLinks });
      if (onImported) await onImported();
    } catch (err) {
      setError(err?.message || "No se pudo completar la importación.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={handleClose}
      disableClose={importing}
      title="Importar marcadores"
      maxWidth={620}
    >
      {summary ? (
        <div className="text-center py-3">
          <CheckCircle2 size={38} className="text-success mb-2" />
          <h5>¡Importación completada!</h5>
          <p className="text-muted small mb-3">
            Se importaron <strong>{summary.importedLinks}</strong> enlaces
            {summary.createdCategories > 0
              ? ` y se crearon ${summary.createdCategories} categorías nuevas.`
              : "."}
          </p>
          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={handleClose}
          >
            Listo
          </button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          <p className="small text-muted mb-0">
            Sube el archivo <code>bookmarks.html</code> exportado desde Brave, Chrome, Firefox o Edge. Las carpetas se convertirán en categorías.
          </p>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <label className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2 mb-0">
              <Upload size={14} />
              <span>Seleccionar bookmarks.html</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm"
                className="d-none"
                onChange={handleFileChange}
              />
            </label>

            {isLocalDev() && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={handleLoadSample}
                >
                  Cargar ejemplo de prueba
                </button>

                <a
                  href="/downloads/bookmarks-ejemplo.html"
                  download="bookmarks-ejemplo.html"
                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                >
                  <Download size={14} />
                  <span>Descargar ejemplo</span>
                </a>
              </>
            )}
          </div>

          {fileName && (
            <div className="small text-muted">
              Archivo cargado: <strong>{fileName}</strong>
            </div>
          )}

          {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

          {groups.length > 0 && (
            <>
              <div
                className="d-flex flex-column gap-2"
                style={{ maxHeight: 300, overflowY: "auto" }}
              >
                {groups.map((group) => {
                  const chosenInGroup = group.links.filter((l) => l.selected).length;
                  return (
                    <div
                      key={group.id}
                      className="rounded-3 p-2"
                      style={{
                        border: "1px solid var(--border-subtle)",
                        background: "var(--bg-page)",
                      }}
                    >
                      <label className="d-flex align-items-center justify-content-between gap-2 mb-1 fw-semibold small" style={{ cursor: "pointer" }}>
                        <span className="d-flex align-items-center gap-2">
                          <input
                            type="checkbox"
                            className="form-check-input mt-0"
                            checked={group.selected}
                            onChange={() => toggleGroup(group.id)}
                          />
                          <FolderInput size={14} />
                          <span>{group.folderName}</span>
                        </span>
                        <span className="badge bg-secondary">
                          {chosenInGroup}/{group.links.length}
                        </span>
                      </label>

                      <div className="ps-4 d-flex flex-column gap-1">
                        {group.links.map((link) => (
                          <label
                            key={link.id}
                            className="d-flex align-items-center gap-2 small text-truncate"
                            style={{ cursor: "pointer" }}
                          >
                            <input
                              type="checkbox"
                              className="form-check-input mt-0"
                              checked={link.selected}
                              onChange={() => toggleLink(group.id, link.id)}
                            />
                            <span className="text-truncate">{link.name}</span>
                            <span className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                              ({link.url})
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn btn-primary w-100 fw-semibold"
                disabled={importing || selectedCount === 0}
                onClick={handleImport}
              >
                {importing
                  ? "Importando..."
                  : `Importar ${selectedCount} ${
                      selectedCount === 1 ? "enlace" : "enlaces"
                    }`}
              </button>
            </>
          )}
        </div>
      )}
    </AppModal>
  );
}
