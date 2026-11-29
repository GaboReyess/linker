import { createContext, useContext } from "react";

export const DataContext = createContext({
  categories: null,
  loadingCategories: false,
  ensureCategories: async () => [],
  addCategory: () => {},
  removeCategory: () => {},
  invalidateCategories: () => {},
  linkers: null,
  loadingLinkers: false,
  ensureLinkers: async () => [],
  removeLinker: () => {},
  invalidateLinkers: () => {},
});

export const useAppData = () => useContext(DataContext);
