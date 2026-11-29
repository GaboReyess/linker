import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { DataContext } from "./dataContext";

export function DataProvider({ session, children }) {
  const userId = session?.user?.id ?? null;

  const [categories, setCategories] = useState(null);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const [linkers, setLinkers] = useState(null);
  const [loadingLinkers, setLoadingLinkers] = useState(false);

  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;

  const linkersRef = useRef(linkers);
  linkersRef.current = linkers;

  useEffect(() => {
    setCategories(null);
    setLinkers(null);
    setLoadingCategories(false);
    setLoadingLinkers(false);
  }, [userId]);

  const ensureCategories = useCallback(
    async (force = false) => {
      if (!userId) return [];
      if (!force && categoriesRef.current !== null) {
        return categoriesRef.current;
      }

      setLoadingCategories(true);
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("user_id", userId);

      if (error) {
        console.error("Error al obtener categorías:", error);
        setLoadingCategories(false);
        return categoriesRef.current || [];
      }

      const list = data || [];
      setCategories(list);
      setLoadingCategories(false);
      return list;
    },
    [userId]
  );

  const ensureLinkers = useCallback(
    async (force = false) => {
      if (!userId) return [];
      if (!force && linkersRef.current !== null) {
        return linkersRef.current;
      }

      setLoadingLinkers(true);
      const { data, error } = await supabase
        .from("linkers")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error al obtener linkers:", error);
        setLoadingLinkers(false);
        return linkersRef.current || [];
      }

      const withCounts = await Promise.all(
        (data || []).map(async (linker) => {
          const { count } = await supabase
            .from("linker_items")
            .select("*", { count: "exact", head: true })
            .eq("linker_id", linker.id);
          return { ...linker, itemCount: count || 0 };
        })
      );

      setLinkers(withCounts);
      setLoadingLinkers(false);
      return withCounts;
    },
    [userId]
  );

  const addCategory = useCallback((newCategory) => {
    if (!newCategory) return;
    setCategories((prev) => (prev ? [...prev, newCategory] : [newCategory]));
  }, []);

  const removeCategory = useCallback((categoryId) => {
    setCategories((prev) =>
      prev ? prev.filter((cat) => cat.id !== categoryId) : prev
    );
  }, []);

  const invalidateCategories = useCallback(() => {
    setCategories(null);
  }, []);

  const removeLinker = useCallback((linkerId) => {
    setLinkers((prev) =>
      prev ? prev.filter((item) => item.id !== linkerId) : prev
    );
  }, []);

  const invalidateLinkers = useCallback(() => {
    setLinkers(null);
  }, []);

  return (
    <DataContext.Provider
      value={{
        categories,
        loadingCategories,
        ensureCategories,
        addCategory,
        removeCategory,
        invalidateCategories,
        linkers,
        loadingLinkers,
        ensureLinkers,
        removeLinker,
        invalidateLinkers,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
