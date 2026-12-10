import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Shield, Users } from "lucide-react";
import { supabase } from "../../services/supabaseClient";
import { useAppData } from "../../context/dataContext";
import {
  DEFAULT_PERMISSIONS_BY_ROLE,
  ROLE_LABELS,
  resolveMemberPermissions,
} from "../../utils/linkerPermissions";
import "../../utils/linkers.css";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import QuickLinkInput from "../../components/linkers/QuickLinkInput";
import DynamicCategoriesSelector from "../../components/linkers/DynamicCategoriesSelector";
import CategoryLinksSelector from "../../components/linkers/CategoryLinksSelector";
import RichBlockBuilder from "../../components/linkers/RichBlockBuilder";
import LinkerRightPanel from "../../components/linkers/LinkerRightPanel";
import {
  LinkerContentSourcePills,
  LinkerMobileSaveBar,
  LinkerMobileTabs,
} from "../../components/linkers/LinkerMobileNav";
import LinkerPeopleModal from "../../components/linkers/LinkerPeopleModal";
import LinkerAccessSettings, {
  localDatetimeToIso,
  toLocalDatetimeInput,
  validateAccessSettings,
} from "../../components/linkers/LinkerAccessSettings";

export default function EditLinker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invalidateLinkers } = useAppData();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("#4F46E5");

  const [isProtected, setIsProtected] = useState(false);
  const [wasProtected, setWasProtected] = useState(false);
  const [pin, setPin] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [categories, setCategories] = useState([]);
  const [expandedCat, setExpandedCat] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [dynamicCategoryIds, setDynamicCategoryIds] = useState([]);
  const [otherDynamicCategoryIds, setOtherDynamicCategoryIds] = useState([]);
  const initialItemIdsRef = useRef([]);
  const initialDynCatIdsRef = useRef([]);

  const [error, setError] = useState(null);
  const [accessDenied, setAccessDenied] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [linkerRecord, setLinkerRecord] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userRole, setUserRole] = useState("owner");
  const [userPermissions, setUserPermissions] = useState(
    DEFAULT_PERMISSIONS_BY_ROLE.owner
  );
  const [authorMap, setAuthorMap] = useState({});
  const [showPeopleModal, setShowPeopleModal] = useState(false);
  const [mobileTab, setMobileTab] = useState("info");
  const [contentMode, setContentMode] = useState("links");

  const loadLinkerData = useCallback(async () => {
    setLoading(true);
    setAccessDenied(null);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setCurrentUserId(user.id);

    const { data: linkerData, error: linkerError } = await supabase
      .from("linkers")
      .select("*")
      .eq("id", id)
      .single();

    if (linkerError || !linkerData) {
      setAccessDenied("No se encontró el Linker.");
      setLoading(false);
      return;
    }

    let resolvedRole = "owner";
    let resolvedPerms = DEFAULT_PERMISSIONS_BY_ROLE.owner;

    if (linkerData.user_id !== user.id) {
      const { data: membership, error: memberErr } = await supabase
        .from("linker_members")
        .select("role, permissions")
        .eq("linker_id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (memberErr || !membership || membership.role === "viewer") {
        setAccessDenied("No tienes permisos para editar este Linker.");
        setLoading(false);
        return;
      }

      resolvedRole = membership.role;
      resolvedPerms = resolveMemberPermissions(
        membership.role,
        membership.permissions
      );
    }

    setUserRole(resolvedRole);
    setUserPermissions(resolvedPerms);
    setLinkerRecord(linkerData);
    setTitle(linkerData.title);
    setSlug(linkerData.slug);
    setDescription(linkerData.description || "");
    setThemeColor(linkerData.theme_color || "#4F46E5");
    setIsProtected(Boolean(linkerData.is_protected));
    setWasProtected(Boolean(linkerData.is_protected));
    setStartsAt(toLocalDatetimeInput(linkerData.starts_at));
    setExpiresAt(toLocalDatetimeInput(linkerData.expires_at));

    const [
      { data: itemsData },
      { data: dynLinks },
      { data: dynItemsRpc },
      { data: cats },
    ] = await Promise.all([
      supabase
        .from("linker_items")
        .select("*")
        .eq("linker_id", id)
        .order("position", { ascending: true }),
      supabase
        .from("linker_category_links")
        .select("category_id, sort_order, created_by")
        .eq("linker_id", id)
        .order("sort_order", { ascending: true }),
      supabase.rpc("get_linker_dynamic_items", { p_linker_id: id }),
      supabase.from("categories").select("*").eq("user_id", user.id),
    ]);

    const myCats = cats || [];
    const myCatIdsSet = new Set(myCats.map((c) => c.id));

    let catsWithLinks = [];
    if (myCats.length > 0) {
      catsWithLinks = await Promise.all(
        myCats.map(async (cat) => {
          const { data: links } = await supabase
            .from("links")
            .select("*")
            .eq("category", cat.id);
          return { ...cat, links: links || [] };
        })
      );
      setCategories(catsWithLinks);
    } else {
      setCategories([]);
    }
    const catsMap = Object.fromEntries(catsWithLinks.map((c) => [c.id, c]));

    const staticEntries = (itemsData || []).map((item, idx) => ({
      tempId: `existing-item-${item.id}`,
      dbId: item.id,
      created_by: item.created_by || linkerData.user_id,
      name: item.name,
      url: item.url,
      description: item.description || "",
      category_name: item.category_name || "",
      favicon_url: item.favicon_url || "",
      og_image_url: item.og_image_url || "",
      block_type: item.block_type || "link_button",
      metadata: item.metadata || {},
      isNew: false,
      _order: typeof item.position === "number" ? item.position : idx,
      _seq: idx,
    }));

    if (itemsData) {
      initialItemIdsRef.current = itemsData.map((i) => i.id);

      const authorIds = [
        ...new Set(
          itemsData
            .map((i) => i.created_by || linkerData.user_id)
            .concat((dynLinks || []).map((d) => d.created_by || linkerData.user_id))
            .concat([user.id, linkerData.user_id])
            .filter(Boolean)
        ),
      ];
      if (authorIds.length > 0) {
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("id, name, lastname")
          .in("id", authorIds);
        const map = {};
        (profiles || []).forEach((p) => {
          const full = [p.name, p.lastname].filter(Boolean).join(" ");
          if (full) map[p.id] = full;
        });
        setAuthorMap(map);
      }
    }

    const rpcCatMap = {};
    (dynItemsRpc || []).forEach((row) => {
      if (!rpcCatMap[row.category_id]) {
        rpcCatMap[row.category_id] = {
          id: row.category_id,
          name: row.category_name || "Categoría dinámica",
          links: [],
        };
      }
      rpcCatMap[row.category_id].links.push({
        id: row.id,
        name: row.name,
        link: row.url,
        description: row.description || "",
        favicon_url: row.favicon_url || "",
        og_image_url: row.og_image_url || "",
      });
    });

    let dynEntries = [];
    if (dynLinks) {
      const myLinked = dynLinks
        .map((d) => d.category_id)
        .filter((cid) => myCatIdsSet.has(cid));
      const othersLinked = dynLinks
        .map((d) => d.category_id)
        .filter((cid) => !myCatIdsSet.has(cid));

      initialDynCatIdsRef.current = dynLinks.map((d) => d.category_id);
      setDynamicCategoryIds(myLinked);
      setOtherDynamicCategoryIds(othersLinked);

      dynEntries = dynLinks.map((d, idx) => {
        const ownCat = catsMap[d.category_id];
        const extCat = rpcCatMap[d.category_id];
        const cat = ownCat || extCat;
        const isExternal = !myCatIdsSet.has(d.category_id);
        return {
          tempId: `dyn-cat-${d.category_id}`,
          isDynamicCategory: true,
          isExternalDynamic: isExternal,
          block_type: "dynamic_category",
          category_id: d.category_id,
          name: cat?.name || "Categoría dinámica",
          links: cat?.links || [],
          created_by: d.created_by || linkerData.user_id,
          _order:
            typeof d.sort_order === "number"
              ? d.sort_order
              : staticEntries.length + idx,
          _seq: staticEntries.length + idx,
        };
      });
    }

    const merged = [...staticEntries, ...dynEntries].sort((a, b) => {
      if (a._order !== b._order) return a._order - b._order;
      return a._seq - b._seq;
    });
    setSelectedItems(merged);

    setLoading(false);
  }, [id]);

  useEffect(() => {
    document.title = "Linker | Editar Linker";
    loadLinkerData();
  }, [loadLinkerData]);

  const isOwnerOrAdmin = userRole === "owner" || userRole === "admin";
  const canReorder =
    isOwnerOrAdmin ||
    Boolean(userPermissions.can_reorder || userPermissions.can_edit_others);

  const canEditItem = useCallback(
    (item) => {
      if (item.isExternalDynamic) {
        return isOwnerOrAdmin || Boolean(userPermissions.can_edit_others);
      }
      if (isOwnerOrAdmin || userPermissions.can_edit_others) return true;
      if (!userPermissions.can_edit_own) return false;
      return Boolean(
        item.isNew || !item.dbId || item.created_by === currentUserId
      );
    },
    [isOwnerOrAdmin, userPermissions, currentUserId]
  );

  const myDisplayName = useMemo(
    () => (currentUserId && authorMap[currentUserId]) || "Tú",
    [currentUserId, authorMap]
  );

  const isLinkInSelected = (linkUrl, linkName) =>
    selectedItems.some(
      (item) => item.url === linkUrl && item.name === linkName
    );

  const toggleLink = (link, categoryName) => {
    if (!userPermissions.can_create_links) return;
    const linkUrl = link.link;
    if (isLinkInSelected(linkUrl, link.name)) {
      setSelectedItems((prev) =>
        prev.filter(
          (item) =>
            !(item.url === linkUrl && item.name === link.name && canEditItem(item))
        )
      );
    } else {
      setSelectedItems((prev) => [
        ...prev,
        {
          tempId: `add-${Date.now()}-${link.id}`,
          originalId: link.id,
          created_by: currentUserId,
          authorName: myDisplayName,
          name: link.name,
          url: linkUrl,
          description: link.description || "",
          category_name: categoryName,
          favicon_url: link.favicon_url || "",
          og_image_url: link.og_image_url || "",
          isNew: true,
        },
      ]);
    }
  };

  const addRichBlock = (blockData) => {
    setSelectedItems((prev) => [
      ...prev,
      {
        tempId: `block-${Date.now()}`,
        created_by: currentUserId,
        authorName: myDisplayName,
        ...blockData,
        isNew: true,
      },
    ]);
  };

  const toggleFeaturedBlock = (tempId) => {
    setSelectedItems((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId || !canEditItem(item)) return item;
        const current = item.block_type || "link_button";
        return {
          ...item,
          block_type: current === "featured_card" ? "link_button" : "featured_card",
        };
      })
    );
  };

  const addQuickLink = (linkData) => {
    if (!userPermissions.can_create_links) return;
    setSelectedItems((prev) => [
      ...prev,
      {
        tempId: `new-${Date.now()}`,
        created_by: currentUserId,
        authorName: myDisplayName,
        name: linkData.name,
        url: linkData.url,
        description: linkData.description || "",
        category_name: linkData.category_name || "",
        favicon_url: linkData.favicon_url || "",
        og_image_url: linkData.og_image_url || "",
        isNew: true,
      },
    ]);
  };

  const removeItem = (tempId) =>
    setSelectedItems((prev) => {
      const target = prev.find((item) => item.tempId === tempId);
      if (target && !canEditItem(target)) return prev;
      if (target?.isDynamicCategory) {
        if (target.isExternalDynamic) {
          setOtherDynamicCategoryIds((ids) =>
            ids.filter((cid) => cid !== target.category_id)
          );
        } else {
          setDynamicCategoryIds((ids) =>
            ids.filter((cid) => cid !== target.category_id)
          );
        }
      }
      return prev.filter((item) => item.tempId !== tempId);
    });

  const handleDynamicCategoriesChange = (nextIds) => {
    setDynamicCategoryIds(nextIds);
    const nextSet = new Set(nextIds);
    setSelectedItems((prev) => {
      const kept = prev.filter(
        (item) =>
          !item.isDynamicCategory ||
          item.isExternalDynamic ||
          nextSet.has(item.category_id)
      );
      const existingDynIds = new Set(
        kept.filter((i) => i.isDynamicCategory).map((i) => i.category_id)
      );
      const added = nextIds
        .filter((cid) => !existingDynIds.has(cid))
        .map((cid) => {
          const cat = categories.find((c) => c.id === cid);
          return {
            tempId: `dyn-cat-${cid}`,
            isDynamicCategory: true,
            block_type: "dynamic_category",
            category_id: cid,
            name: cat?.name || "Categoría dinámica",
            links: cat?.links || [],
            created_by: currentUserId,
            isNew: true,
          };
        });
      return [...kept, ...added];
    });
  };

  const moveItem = (index, direction) => {
    if (!canReorder) return;
    const newItems = [...selectedItems];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    [newItems[index], newItems[targetIndex]] = [
      newItems[targetIndex],
      newItems[index],
    ];
    setSelectedItems(newItems);
  };

  const handleSave = async () => {
    if (isOwnerOrAdmin) {
      if (!title.trim()) {
        setError("El título es obligatorio.");
        return;
      }
      if (!slug.trim()) {
        setError("El slug es obligatorio.");
        return;
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
        setError("El slug solo puede contener minúsculas, números y guiones.");
        return;
      }
      if (
        selectedItems.length === 0 &&
        dynamicCategoryIds.length === 0 &&
        otherDynamicCategoryIds.length === 0
      ) {
        setError("Agrega al menos un link o vincula una categoría dinámica.");
        return;
      }

      const accessError = validateAccessSettings({
        isProtected,
        wasProtected,
        pin,
        startsAt,
        expiresAt,
      });
      if (accessError) {
        setError(accessError);
        return;
      }
    }

    setSaving(true);
    setError(null);

    if (isOwnerOrAdmin) {
      const { error: linkerError } = await supabase
        .from("linkers")
        .update({
          title,
          slug,
          description,
          theme_color: themeColor,
          is_protected: isProtected,
          starts_at: localDatetimeToIso(startsAt),
          expires_at: localDatetimeToIso(expiresAt),
        })
        .eq("id", id);

      if (linkerError) {
        if (linkerError.code === "23505") {
          setError("Ya existe un Linker con ese slug. Elige otro.");
        } else {
          setError("No se pudo actualizar el Linker. Intenta nuevamente.");
        }
        invalidateLinkers();
        setSaving(false);
        return;
      }

      if (
        (wasProtected && !isProtected) ||
        (isProtected && pin.trim().length > 0)
      ) {
        const { error: pinError } = await supabase.rpc("set_linker_pin", {
          p_linker_id: id,
          p_pin: isProtected ? pin.trim() : "",
        });
        if (pinError) {
          setError("No se pudo actualizar el PIN de acceso. Intenta nuevamente.");
          setSaving(false);
          return;
        }
      }
    }

    // Diff linker_items para preservar created_by y respetar permisos granulares
    const currentDbIds = new Set(
      selectedItems
        .filter((i) => !i.isDynamicCategory && i.dbId)
        .map((i) => i.dbId)
    );
    const removedIds = initialItemIdsRef.current.filter(
      (dbId) => !currentDbIds.has(dbId)
    );

    if (removedIds.length > 0) {
      const { error: delError } = await supabase
        .from("linker_items")
        .delete()
        .in("id", removedIds);
      if (delError) {
        setError("No tienes permiso para eliminar uno de los bloques.");
        setSaving(false);
        return;
      }
    }

    const existingToUpdate = selectedItems
      .map((item, index) => ({ item, index }))
      .filter(
        ({ item }) =>
          !item.isDynamicCategory && item.dbId && canEditItem(item)
      );

    for (const { item, index } of existingToUpdate) {
      const { error: updError } = await supabase
        .from("linker_items")
        .update({
          name: item.name,
          url: item.url,
          description: item.description,
          position: index,
          category_name: item.category_name,
          favicon_url: item.favicon_url || null,
          og_image_url: item.og_image_url || null,
          block_type: item.block_type || "link_button",
          metadata: item.metadata || {},
          updated_by: currentUserId,
        })
        .eq("id", item.dbId);

      if (updError) {
        setError("Error al actualizar bloques: " + updError.message);
        setSaving(false);
        return;
      }
    }

    const newItems = selectedItems
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.isDynamicCategory && !item.dbId);

    if (newItems.length > 0) {
      const itemsToInsert = newItems.map(({ item, index }) => ({
        linker_id: id,
        name: item.name,
        url: item.url,
        description: item.description,
        position: index,
        category_name: item.category_name,
        favicon_url: item.favicon_url || null,
        og_image_url: item.og_image_url || null,
        block_type: item.block_type || "link_button",
        metadata: item.metadata || {},
        created_by: currentUserId,
        updated_by: currentUserId,
      }));
      const { error: insError } = await supabase
        .from("linker_items")
        .insert(itemsToInsert);
      if (insError) {
        setError("Error al guardar los nuevos bloques: " + insError.message);
        setSaving(false);
        return;
      }
    }

    if (
      userPermissions.can_link_dynamic_categories ||
      userPermissions.can_edit_others ||
      isOwnerOrAdmin
    ) {
      const prevSet = new Set(initialDynCatIdsRef.current);
      const allDynEntries = selectedItems
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.isDynamicCategory);
      const allNextSet = new Set(
        allDynEntries.map(({ item }) => item.category_id)
      );
      const dynEntries = allDynEntries.filter(
        ({ item }) => !item.isExternalDynamic
      );
      const removedCats = initialDynCatIdsRef.current.filter(
        (cid) => !allNextSet.has(cid)
      );
      const addedEntries = dynEntries.filter(
        ({ item }) => !prevSet.has(item.category_id)
      );
      const keptEntries = dynEntries.filter(({ item }) =>
        prevSet.has(item.category_id)
      );

      if (removedCats.length > 0) {
        const { error: delDynError } = await supabase
          .from("linker_category_links")
          .delete()
          .eq("linker_id", id)
          .in("category_id", removedCats);
        if (delDynError) {
          setError(
            "Error al desvincular categorías dinámicas: " + delDynError.message
          );
          setSaving(false);
          return;
        }
      }

      for (const { item, index } of keptEntries) {
        await supabase
          .from("linker_category_links")
          .update({ sort_order: index })
          .eq("linker_id", id)
          .eq("category_id", item.category_id);
      }

      if (addedEntries.length > 0) {
        const dynamicRows = addedEntries.map(({ item, index }) => ({
          linker_id: id,
          category_id: item.category_id,
          sync_mode: "dynamic",
          sort_order: index,
          created_by: currentUserId,
        }));
        const { error: dynError } = await supabase
          .from("linker_category_links")
          .insert(dynamicRows);
        if (dynError) {
          setError(
            "Error al guardar categorías dinámicas: " + dynError.message
          );
          setSaving(false);
          return;
        }
      }
    }

    if (canReorder) {
      const itemPositions = selectedItems
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.isDynamicCategory && item.dbId)
        .map(({ item, index }) => ({ id: item.dbId, position: index }));
      const dynamicPositions = selectedItems
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.isDynamicCategory)
        .map(({ item, index }) => ({
          category_id: item.category_id,
          sort_order: index,
        }));

      if (itemPositions.length > 0 || dynamicPositions.length > 0) {
        const { error: reorderError } = await supabase.rpc(
          "reorder_linker_blocks",
          {
            p_linker_id: id,
            p_item_positions: itemPositions,
            p_dynamic_positions: dynamicPositions,
          }
        );
        if (reorderError) {
          setError("Error al guardar el orden: " + reorderError.message);
          setSaving(false);
          return;
        }
      }
    }

    invalidateLinkers();
    navigate(userRole === "owner" ? "/linkers" : "/shared-linkers");
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <PageContainer>
        <div className="alert alert-warning mt-4">{accessDenied}</div>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => navigate("/shared-linkers")}
        >
          Volver a Linkers Compartidos
        </button>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Editar Linker"
        subtitle="Edita esta página compartible (/l/...) y organiza sus enlaces o bloques."
        sticky
        action={
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-primary d-inline-flex align-items-center gap-1"
              onClick={() => setShowPeopleModal(true)}
            >
              <Users size={16} />
              <span>Personas</span>
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() =>
                navigate(userRole === "owner" ? "/linkers" : "/shared-linkers")
              }
            >
              Volver
            </button>
          </div>
        }
      />

      {userRole !== "owner" && (
        <div className="alert alert-info d-flex align-items-center gap-2 py-2 small mb-4">
          <Shield size={16} />
          <span>
            Estás editando este Linker compartido como{" "}
            <strong>{ROLE_LABELS[userRole] || userRole}</strong>.
            {!isOwnerOrAdmin &&
              " Los ajustes generales (título, URL, tema, PIN y fechas) solo los modifica un administrador o dueño."}
          </span>
        </div>
      )}

      <LinkerMobileTabs
        activeTab={isOwnerOrAdmin ? mobileTab : mobileTab === "info" ? "content" : mobileTab}
        onChange={setMobileTab}
        itemCount={selectedItems.length}
        showInfoTab={isOwnerOrAdmin}
      />

      <div className="row g-4 align-items-start">
        <div className="col-md-6">
          <div className={(!isOwnerOrAdmin || mobileTab === "info") ? "" : "d-none d-md-block"}>
          {isOwnerOrAdmin ? (
            <>
              <div className="app-card p-4 mb-4 w-100">
                <h5 className="mb-3">Información del Linker</h5>
                <div className="mb-3">
                  <label className="form-label">Título *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Mi Portfolio"
                    maxLength={50}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Slug (URL) <span className="text-muted fw-normal small">(opcional)</span></label>
                  <div className="input-group">
                    <span className="input-group-text">/l/</span>
                    <input
                      type="text"
                      className="form-control"
                      value={slug}
                      onChange={(e) =>
                        setSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]/g, "")
                        )
                      }
                      placeholder="mi-portfolio"
                    />
                  </div>
                  <small className="form-text text-muted">
                    Este será el link que compartirás
                  </small>
                </div>
                <div className="mb-3">
                  <label className="form-label">Descripción <span className="text-muted fw-normal small">(opcional)</span></label>
                  <textarea
                    className="form-control"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    maxLength={100}
                    placeholder="Una breve descripción..."
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Color del Linker <span className="text-muted fw-normal small">(opcional)</span></label>
                  <div className="d-flex align-items-center gap-3">
                    <input
                      type="color"
                      value={themeColor}
                      onChange={(e) => setThemeColor(e.target.value)}
                      style={{
                        width: 50,
                        height: 40,
                        border: "none",
                        cursor: "pointer",
                        borderRadius: 6,
                      }}
                    />
                    <span className="form-text text-muted">{themeColor}</span>
                  </div>
                </div>
              </div>

              <LinkerAccessSettings
                isProtected={isProtected}
                wasProtected={wasProtected}
                pin={pin}
                startsAt={startsAt}
                expiresAt={expiresAt}
                onChangeProtected={setIsProtected}
                onChangePin={setPin}
                onChangeStartsAt={setStartsAt}
                onChangeExpiresAt={setExpiresAt}
              />
            </>
          ) : (
            <div className="app-card p-4 mb-4 w-100">
              <h5 className="mb-2">{title}</h5>
              <div className="small text-muted mb-2">/l/{slug}</div>
              {description && <p className="small mb-0">{description}</p>}
            </div>
          )}

          </div>

          <div className={(mobileTab === "content" || (!isOwnerOrAdmin && mobileTab === "info")) ? "" : "d-none d-md-block"}>
            <LinkerContentSourcePills
              activeSource={contentMode}
              onChange={setContentMode}
              sources={[
                ...(userPermissions.can_create_links ? [{ id: "links", label: "Mis links" }] : []),
                ...(userPermissions.can_link_dynamic_categories ? [{ id: "dynamic", label: "Cat. dinámica" }] : []),
                ...(userPermissions.can_create_links ? [{ id: "quick", label: "Link rápido" }] : []),
                ...((userPermissions.can_create_links || userPermissions.can_create_sections) ? [{ id: "rich", label: "Bloque rico" }] : []),
              ]}
            />
            <div className={contentMode === "links" ? "" : "d-none d-md-block"}>
          {userPermissions.can_create_links && (
            <CategoryLinksSelector
              title="Agregar más links"
              subtitle="Selecciona links de tus categorías."
              categories={categories}
              loading={loading}
              expandedCat={expandedCat}
              onToggleExpand={setExpandedCat}
              dynamicCategoryIds={dynamicCategoryIds}
              isLinkSelected={(link) => isLinkInSelected(link.link, link.name)}
              onToggleLink={toggleLink}
            />
          )}

            </div>
            <div className={contentMode === "dynamic" ? "" : "d-none d-md-block"}>
          {userPermissions.can_link_dynamic_categories && (
            <DynamicCategoriesSelector
              categories={categories}
              linkedCategoryIds={dynamicCategoryIds}
              loading={loading}
              onChange={handleDynamicCategoriesChange}
            />
          )}

            </div>
            <div className={contentMode === "quick" ? "" : "d-none d-md-block"}>
          {userPermissions.can_create_links && (
            <QuickLinkInput
              onAdd={addQuickLink}
              subtitle="Este link solo se guardará en el Linker."
            />
          )}

            </div>
            <div className={contentMode === "rich" ? "" : "d-none d-md-block"}>
          {(userPermissions.can_create_links ||
            userPermissions.can_create_sections) && (
            <RichBlockBuilder
              onAdd={addRichBlock}
              themeColor={themeColor}
              canCreateLinks={Boolean(userPermissions.can_create_links)}
              canCreateSections={Boolean(userPermissions.can_create_sections)}
            />
          )}
            </div>
          </div>
        </div>

        <LinkerRightPanel
          className={mobileTab === "review" ? "" : "d-none d-md-block"}
          panelTitle="Links del Linker"
          emptyText="No hay links. Agrega algunos de tus categorías o crea nuevos."
          submitLabel="Guardar Cambios"
          saving={saving}
          error={error}
          onSave={handleSave}
          selectedItems={selectedItems}
          onReorder={setSelectedItems}
          onMove={moveItem}
          onRemove={removeItem}
          onToggleFeatured={toggleFeaturedBlock}
          title={title}
          description={description}
          themeColor={themeColor}
          categories={categories}
          dynamicCategoryIds={dynamicCategoryIds}
          isProtected={isProtected}
          startsAt={startsAt}
          expiresAt={expiresAt}
          canEditItem={canEditItem}
          canReorder={canReorder}
          authorMap={authorMap}
        />
      </div>

      <LinkerMobileSaveBar
        activeTab={isOwnerOrAdmin ? mobileTab : mobileTab === "info" ? "content" : mobileTab}
        onTabChange={setMobileTab}
        showInfoTab={isOwnerOrAdmin}
        itemCount={selectedItems.length}
        saving={saving}
        submitLabel="Guardar Cambios"
        error={error}
        onSave={handleSave}
      />

      <LinkerPeopleModal
        isOpen={showPeopleModal}
        onClose={() => setShowPeopleModal(false)}
        linker={linkerRecord}
        currentUserId={currentUserId}
        canManage={isOwnerOrAdmin}
      />
    </PageContainer>
  );
}
