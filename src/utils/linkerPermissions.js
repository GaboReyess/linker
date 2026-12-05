export const LINKER_ROLES = {
  OWNER: "owner",
  ADMIN: "admin",
  EDITOR: "editor",
  VIEWER: "viewer",
};

export const ROLE_LABELS = {
  owner: "Dueño",
  admin: "Administrador",
  editor: "Editor",
  viewer: "Lector",
};

export const DEFAULT_PERMISSIONS_BY_ROLE = {
  owner: {
    can_create_links: true,
    can_create_sections: true,
    can_edit_own: true,
    can_edit_others: true,
    can_reorder: true,
    can_link_dynamic_categories: true,
  },
  admin: {
    can_create_links: true,
    can_create_sections: true,
    can_edit_own: true,
    can_edit_others: true,
    can_reorder: true,
    can_link_dynamic_categories: true,
  },
  editor: {
    can_create_links: true,
    can_create_sections: true,
    can_edit_own: true,
    can_edit_others: false,
    can_reorder: false,
    can_link_dynamic_categories: false,
  },
  viewer: {
    can_create_links: false,
    can_create_sections: false,
    can_edit_own: false,
    can_edit_others: false,
    can_reorder: false,
    can_link_dynamic_categories: false,
  },
};

export const EDITOR_PRESETS = [
  {
    id: "basic",
    label: "Editor Básico (por defecto)",
    description: "Crea links y secciones internas; edita solo lo suyo.",
    permissions: {
      can_create_links: true,
      can_create_sections: true,
      can_edit_own: true,
      can_edit_others: false,
      can_reorder: false,
      can_link_dynamic_categories: false,
    },
  },
  {
    id: "full",
    label: "Editor Completo",
    description: "Puede editar, reordenar y eliminar bloques de otros.",
    permissions: {
      can_create_links: true,
      can_create_sections: true,
      can_edit_own: true,
      can_edit_others: true,
      can_reorder: true,
      can_link_dynamic_categories: false,
    },
  },
  {
    id: "contributor",
    label: "Solo Aportador",
    description: "Solo agrega links y edita los suyos, sin crear secciones.",
    permissions: {
      can_create_links: true,
      can_create_sections: false,
      can_edit_own: true,
      can_edit_others: false,
      can_reorder: false,
      can_link_dynamic_categories: false,
    },
  },
];

export const PERMISSION_LABELS = [
  {
    key: "can_create_links",
    label: "Crear links y bloques",
    description: "Agregar enlaces, tarjetas destacadas, texto o botones.",
  },
  {
    key: "can_create_sections",
    label: "Crear secciones / categorías internas",
    description: "Agregar encabezados de sección dentro del Linker.",
  },
  {
    key: "can_edit_own",
    label: "Editar y eliminar sus propios bloques",
    description: "Modificar o quitar únicamente los ítems creados por sí mismo.",
  },
  {
    key: "can_edit_others",
    label: "Editar y eliminar bloques de otros",
    description: "Modificar o eliminar bloques de cualquier miembro.",
  },
  {
    key: "can_reorder",
    label: "Reordenar bloques y categorías",
    description: "Mover de lugar links, bloques y categorías dinámicas.",
  },
  {
    key: "can_link_dynamic_categories",
    label: "Vincular sus categorías dinámicas",
    description: "Conectar sus propias categorías de Mis Categorías al Linker.",
  },
];

export function resolveMemberPermissions(role, rawPermissions) {
  const defaults =
    DEFAULT_PERMISSIONS_BY_ROLE[role] || DEFAULT_PERMISSIONS_BY_ROLE.viewer;
  if (!rawPermissions || typeof rawPermissions !== "object") {
    return { ...defaults };
  }
  if (role === "owner" || role === "admin") {
    return { ...DEFAULT_PERMISSIONS_BY_ROLE[role] };
  }
  if (role === "viewer") {
    return { ...DEFAULT_PERMISSIONS_BY_ROLE.viewer };
  }
  return {
    ...defaults,
    ...rawPermissions,
  };
}

export function detectEditorPreset(permissions) {
  const resolved = resolveMemberPermissions("editor", permissions);
  for (const preset of EDITOR_PRESETS) {
    const match = Object.keys(preset.permissions).every(
      (key) => Boolean(resolved[key]) === Boolean(preset.permissions[key])
    );
    if (match) return preset.id;
  }
  return "custom";
}
