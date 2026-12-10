import { useMemo, useState } from "react";
import { getTextColor } from "../../utils/colorUtils";
import LinkerBlockRenderer from "./LinkerBlockRenderer";
import { fetchLinkMetadata, getSafeHref, isValidHttpUrl } from "../../services/metadataService";

const BLOCK_TYPES = [
  { value: "section_header", label: "Encabezado de sección" },
  { value: "text_block", label: "Bloque de texto / bio" },
  { value: "action_button", label: "Botón de contacto" },
  { value: "featured_card", label: "Tarjeta destacada" },
];

const ACTION_PREFIXES = [
  { label: "Email (mailto:)", prefix: "mailto:", placeholder: "correo@ejemplo.com" },
  { label: "Teléfono (tel:)", prefix: "tel:", placeholder: "+573001234567" },
  { label: "WhatsApp", prefix: "https://wa.me/", placeholder: "573001234567" },
];

/**
 * Constructor de bloques ricos (secciones, texto, acciones directas y tarjetas destacadas).
 */
export default function RichBlockBuilder({
  onAdd,
  canCreateLinks = true,
  canCreateSections = true,
  themeColor = "#4F46E5",
}) {
  const availableTypes = BLOCK_TYPES.filter((t) =>
    t.value === "section_header" ? canCreateSections : canCreateLinks
  );
  const [blockType, setBlockType] = useState(
    availableTypes[0]?.value || "section_header"
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [actionScheme, setActionScheme] = useState("mailto:");
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [fetchingOg, setFetchingOg] = useState(false);

  const reset = () => {
    setName("");
    setDescription("");
    setUrl("");
    setOgImageUrl("");
    setFaviconUrl("");
  };

  const handleFetchOg = async () => {
    if (!isValidHttpUrl(url)) return;
    setFetchingOg(true);
    const meta = await fetchLinkMetadata(url);
    setFetchingOg(false);
    if (!name.trim() && meta.title) setName(meta.title.slice(0, 60));
    if (!description.trim() && meta.description) setDescription(meta.description.slice(0, 140));
    if (meta.og_image_url) setOgImageUrl(meta.og_image_url);
    if (meta.favicon_url) setFaviconUrl(meta.favicon_url);
  };

  const handleAdd = () => {
    if (blockType === "section_header") {
      if (!name.trim()) return;
      onAdd({
        block_type: "section_header",
        name: name.trim(),
        url: "",
        description: "",
        category_name: "",
        metadata: {},
      });
      reset();
      return;
    }

    if (blockType === "text_block") {
      if (!description.trim() && !name.trim()) return;
      onAdd({
        block_type: "text_block",
        name: name.trim() || "Nota",
        url: "",
        description: description.trim(),
        category_name: "",
        metadata: {},
      });
      reset();
      return;
    }

    if (blockType === "action_button") {
      if (!name.trim() || !url.trim()) return;
      const raw = url.trim();
      const finalUrl =
        raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("http")
          ? raw
          : `${actionScheme}${raw}`;
      const safeActionUrl = getSafeHref(finalUrl, { allowContactSchemes: true });
      if (!safeActionUrl) return;
      onAdd({
        block_type: "action_button",
        name: name.trim(),
        url: safeActionUrl,
        description: description.trim(),
        category_name: "",
        metadata: { action_scheme: actionScheme },
      });
      reset();
      return;
    }

    if (blockType === "featured_card") {
      if (!name.trim() || !isValidHttpUrl(url.trim())) return;
      onAdd({
        block_type: "featured_card",
        name: name.trim(),
        url: url.trim(),
        description: description.trim(),
        favicon_url: faviconUrl,
        og_image_url: ogImageUrl,
        category_name: "",
        metadata: {},
      });
      reset();
    }
  };

  const activeAction = ACTION_PREFIXES.find((a) => a.prefix === actionScheme) || ACTION_PREFIXES[0];

  const effectiveColor = themeColor || "#4F46E5";
  const textColor = getTextColor(effectiveColor);
  const hasCustomPreview = Boolean(
    name.trim() || description.trim() || url.trim() || ogImageUrl
  );

  const previewItem = useMemo(() => {
    if (blockType === "section_header") {
      return {
        id: "rich-preview",
        block_type: "section_header",
        name: name.trim() || "Mis redes y contacto",
      };
    }

    if (blockType === "text_block") {
      return {
        id: "rich-preview",
        block_type: "text_block",
        name: name.trim() || "Sobre mí",
        description:
          description.trim() ||
          "Aquí puedes escribir una breve bio, bienvenida o nota para quienes visiten tu Linker.",
      };
    }

    if (blockType === "action_button") {
      const defaultTitle =
        actionScheme === "mailto:"
          ? "Enviar correo"
          : actionScheme === "tel:"
            ? "Llamar ahora"
            : "Escribir por WhatsApp";
      const defaultTarget =
        actionScheme === "mailto:" ? "hola@ejemplo.com" : "573001234567";
      const rawTarget = url.trim() || defaultTarget;
      const previewUrl = rawTarget.startsWith(actionScheme)
        ? rawTarget
        : actionScheme + rawTarget;
      return {
        id: "rich-preview",
        block_type: "action_button",
        name: name.trim() || defaultTitle,
        url: previewUrl,
      };
    }

    return {
      id: "rich-preview",
      block_type: "featured_card",
      name: name.trim() || "Mi proyecto destacado",
      description:
        description.trim() ||
        "Tarjeta visual con título, descripción e imagen para resaltar un enlace importante.",
      url: isValidHttpUrl(url) ? url.trim() : "https://ejemplo.com",
      og_image_url: ogImageUrl || "",
    };
  }, [blockType, name, description, url, actionScheme, ogImageUrl]);

  if (availableTypes.length === 0) return null;

  return (
    <div className="app-card p-4 mb-4 w-100">
      <h5 className="mb-2">Agregar bloque rico</h5>
      <small className="form-text text-muted d-block mb-3">
        Enriquece tu Linker con separadores, textos, botones de contacto o tarjetas destacadas.
      </small>

      <div className="mb-2">
        <select
          className="form-select form-select-sm"
          value={blockType}
          onChange={(e) => {
            setBlockType(e.target.value);
            reset();
          }}
        >
          {availableTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="rich-block-example mb-3">
        <div className="rich-block-example-header">
          <span>Así se verá en tu Linker</span>
          {!hasCustomPreview && (
            <span className="rich-block-example-tag">Ejemplo</span>
          )}
        </div>
        <div
          className="rich-block-example-stage"
          style={{
            "--theme-color": effectiveColor,
            "--theme-text": textColor,
          }}
          aria-hidden="true"
        >
          <LinkerBlockRenderer item={previewItem} />
        </div>
      </div>

      {blockType === "action_button" && (
        <div className="mb-2">
          <select
            className="form-select form-select-sm"
            value={actionScheme}
            onChange={(e) => setActionScheme(e.target.value)}
          >
            {ACTION_PREFIXES.map((a) => (
              <option key={a.prefix} value={a.prefix}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {blockType === "featured_card" && (
        <div className="mb-2">
          <div className="input-group input-group-sm">
            <input
              type="url"
              className="form-control"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={fetchingOg || !isValidHttpUrl(url)}
              onClick={handleFetchOg}
            >
              {fetchingOg ? "..." : "Autocompletar"}
            </button>
          </div>
        </div>
      )}

      <div className="mb-2">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder={
            blockType === "section_header"
              ? "Título de la sección"
              : blockType === "text_block"
                ? "Subtítulo (opcional)"
                : "Título del bloque / botón"
          }
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      {blockType === "action_button" && (
        <div className="mb-2">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder={activeAction.placeholder}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
      )}

      {(blockType === "text_block" || blockType === "featured_card") && (
        <div className="mb-2">
          <textarea
            className="form-control form-control-sm"
            rows={2}
            placeholder={blockType === "text_block" ? "Escribe tu bio o nota..." : "Descripción corta (opcional)"}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      )}

      {blockType === "featured_card" && ogImageUrl && (
        <div className="mb-2">
          <img
            src={ogImageUrl}
            alt="Vista previa del enlace"
            style={{ width: "100%", maxHeight: 110, objectFit: "cover", borderRadius: 6 }}
          />
        </div>
      )}

      <button
        type="button"
        className="btn btn-sm btn-outline-primary w-100"
        onClick={handleAdd}
      >
        + Agregar bloque
      </button>
    </div>
  );
}
