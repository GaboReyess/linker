# Linker (`v0.8.4`)

**Linker** es un gestor personal de enlaces y constructor de murales compartibles (**Linkers**) con URLs amigables (`/l/:slug`), control de acceso, sincronización dinámica y herramientas de productividad.

- **Producción:** [https://linker-smoky.vercel.app](https://linker-smoky.vercel.app)

## Funcionalidades Principales

- **Gestión de Categorías y Enlaces:** organización por colores, vistas de tarjetas/lista/compacta y extracción automática de metadatos Open Graph (`fetch-og-metadata`).
- **Linkers Públicos y Dinámicos:** bloques ricos ordenables (`featured_card`, `section_header`, `text_block`, `action_button`), categorías dinámicas sincronizadas automáticamente y vista previa en tiempo real.
- **Privacidad y Vigencia Temporal:** sección *Linkers Compartidos*, protección mediante PIN/contraseña validada en servidor (`verify_linker_access`) y fechas de inicio/expiración (`starts_at`, `expires_at`).
- **Linkers Colaborativos y RBAC:** invitaciones por correo in-app y enlaces de un solo uso (`/invite/:token`), apartado **Personas** con roles (`owner`, `admin`, `editor`, `viewer`), permisos granulares (`can_create_links`, `can_create_sections`, `can_edit_own`, `can_edit_others`, `can_reorder`, `can_link_dynamic_categories`), trazabilidad (`created_by` / `updated_by`) y políticas RLS estrictas.
- **Códigos QR:** generación y descarga en alta resolución (`PNG` 1024px y `SVG`) con color, marco, etiqueta y branding de Linker.
- **Productividad:**
  - **Captura rápida:** popup `/quick-save`, Bookmarklet de 1 clic y Extensión Web Manifest V3 descargable (`extension/`).
  - **Importador de marcadores:** parser en cliente para archivos `bookmarks.html` con vista previa seleccionable.
  - **Búsqueda global (`Ctrl + K` / `Cmd + K`):** command palette para buscar enlaces, categorías y Linkers con acciones rápidas.
  - **Health Check HTTP:** verificación bajo demanda de enlaces activos, caídos (`404`), timeouts o errores SSL (`check-links-health`).

## Stack Tecnológico

- **Frontend:** React 19, Vite 6, React Router 7
- **UI & Estilos:** Material UI v7, Bootstrap 5, Tailwind CSS v4, Lucide React, FontAwesome
- **Backend / BaaS:** Supabase (Auth, PostgreSQL con RLS, Storage, Edge Functions en Deno)
- **Pruebas & CI:** Vitest, Testing Library, ESLint, GitHub Actions
- **Despliegue:** Vercel

## Configuración Local

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea `.env` a partir de `.env.example` con tus credenciales de Supabase:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_anon_key
   VITE_TURNSTILE_SITE_KEY=           # Opcional: habilita Cloudflare Turnstile en Auth
   ```
3. Scripts disponibles:
   ```bash
   npm run dev      # Servidor de desarrollo (http://localhost:5173)
   npm run lint     # Verificación ESLint
   npm test         # Pruebas unitarias (Vitest)
   npm run build    # Build de producción
   ```

## Estructura

- `src/pages/` — Vistas de autenticación, categorías, Linkers y captura rápida.
- `src/components/` — Componentes reutilizables de UI, editor de Linkers y herramientas.
- `src/services/` — Cliente Supabase, metadatos OG y Health Check.
- `supabase/functions/` — Edge Functions (`fetch-og-metadata`, `check-links-health`).
- `extension/` — Extensión Web Manifest V3 para captura rápida.
