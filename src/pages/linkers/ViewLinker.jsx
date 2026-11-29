import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import { getTextColor } from "../../utils/colorUtils";
import UserAvatar from "../../components/ui/UserAvatar";
import "../../utils/linkers.css";

function getFaviconUrl(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return "https://www.google.com/s2/favicons?domain=example.com&sz=64";
  }
}

export default function ViewLinker() {
  const { slug } = useParams();
  const [linker, setLinker] = useState(null);
  const [items, setItems] = useState([]);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchLinker = async () => {
      const { data: linkerData, error: linkerError } = await supabase
        .from("linkers")
        .select("*")
        .eq("slug", slug)
        .single();

      if (linkerError || !linkerData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLinker(linkerData);
      document.title = `${linkerData.title} | Linker`;

      const { data: itemsData } = await supabase
        .from("linker_items")
        .select("*")
        .eq("linker_id", linkerData.id)
        .order("position", { ascending: true });

      const staticItems = itemsData || [];
      const { data: dynamicData } = await supabase.rpc("get_linker_dynamic_items", {
        p_linker_id: linkerData.id,
      });
      const existingUrls = new Set(staticItems.map((i) => i.url));
      const dynamicItems = (dynamicData || [])
        .filter((d) => !existingUrls.has(d.url))
        .map((d) => ({
          id: `dyn-${d.id}`,
          name: d.name,
          url: d.url,
          description: d.description,
          favicon_url: d.favicon_url,
          og_image_url: d.og_image_url,
          category_name: d.category_name,
          block_type: "link_button",
        }));
      setItems([...staticItems, ...dynamicItems]);

      let profileData = null;
      const { data: publicProfile, error: publicProfileError } = await supabase
        .from("public_profiles")
        .select("name, lastname, photo_url")
        .eq("id", linkerData.user_id)
        .single();

      if (!publicProfileError && publicProfile) {
        profileData = publicProfile;
      } else {
        const { data: fallbackProfile } = await supabase
          .from("profiles")
          .select("name, lastname, photo_url")
          .eq("id", linkerData.user_id)
          .single();
        profileData = fallbackProfile;
      }

      if (profileData) {
        setOwner(profileData);
      }

      setLoading(false);
    };

    fetchLinker();
  }, [slug]);

  if (loading) {
    return (
      <div className="view-linker-loading">
        <div className="view-linker-spinner"></div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="view-linker-not-found">
        <h1>404</h1>
        <p>Este Linker no existe o fue eliminado.</p>
        <a href="/login">Ir a Linker</a>
      </div>
    );
  }

  const themeColor = linker.theme_color || "#4F46E5";
  const textColor = getTextColor(themeColor);

  const ownerName = owner
    ? [owner.name, owner.lastname].filter(Boolean).join(" ") || "Usuario"
    : null;

  return (
    <div
      className="view-linker-page"
      style={{ "--theme-color": themeColor, "--theme-text": textColor }}
    >
      <div className="view-linker-container">
        {owner && (
          <div className="view-linker-owner">
            <div className="view-linker-owner-info">
              <span className="view-linker-owner-label">creado por</span>
              <span className="view-linker-owner-name">{ownerName}</span>
            </div>
            <UserAvatar
              src={owner.photo_url}
              alt={ownerName}
              size={40}
              className="view-linker-owner-photo"
            />
          </div>
        )}

        <div className="view-linker-header">
          <h1 className="view-linker-title">{linker.title}</h1>
          {linker.description && (
            <p className="view-linker-description">{linker.description}</p>
          )}
        </div>

        <div className="view-linker-links">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.url}
              className="view-linker-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={item.favicon_url || getFaviconUrl(item.url)}
                alt=""
                className="view-linker-favicon"
              />
              <span className="view-linker-link-name">{item.name}</span>
            </a>
          ))}
        </div>

        <div className="view-linker-footer">
          <a href="/login" className="view-linker-branding">
            <img
              src="/icons/Linker-icon-dark.png"
              alt="Linker"
              className="view-linker-branding-icon"
            />
            <span>
              Hecho con <strong>Linker</strong>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
