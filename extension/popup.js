/* global chrome */
const SESSION_KEY = "linker_ext_session";

function getConfig() {
  return window.LINKER_CONFIG || {};
}

function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

async function supabaseFetch(path, { method = "GET", token, body } = {}) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = getConfig();
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  return { ok: res.ok, status: res.status, data };
}

async function ensureValidSession() {
  const session = getStoredSession();
  if (!session?.access_token) return null;

  const expiresAtMs = (session.expires_at || 0) * 1000;
  if (expiresAtMs > Date.now() + 30000) {
    return session;
  }

  if (!session.refresh_token) {
    clearSession();
    return null;
  }

  const res = await supabaseFetch("/auth/v1/token?grant_type=refresh_token", {
    method: "POST",
    body: { refresh_token: session.refresh_token },
  });

  if (!res.ok || !res.data?.access_token) {
    clearSession();
    return null;
  }

  const refreshed = {
    access_token: res.data.access_token,
    refresh_token: res.data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (res.data.expires_in || 3600),
    user: res.data.user || session.user,
  };
  saveSession(refreshed);
  return refreshed;
}

function getFallbackFavicon(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return null;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const loginView = document.getElementById("login-view");
  const saveView = document.getElementById("save-view");
  const successView = document.getElementById("success-view");
  const logoutBtn = document.getElementById("logout-btn");

  const loginForm = document.getElementById("login-form");
  const loginEmail = document.getElementById("login-email");
  const loginPassword = document.getElementById("login-password");
  const loginError = document.getElementById("login-error");
  const loginBtn = document.getElementById("login-btn");

  const tabCategory = document.getElementById("tab-category");
  const tabLinker = document.getElementById("tab-linker");
  const categoryGroup = document.getElementById("category-group");
  const linkerGroup = document.getElementById("linker-group");
  const selectCategory = document.getElementById("select-category");
  const selectLinker = document.getElementById("select-linker");

  const saveForm = document.getElementById("save-form");
  const pageUrlInput = document.getElementById("page-url");
  const pageTitleInput = document.getElementById("page-title");
  const pageDescInput = document.getElementById("page-desc");
  const saveError = document.getElementById("save-error");
  const saveBtn = document.getElementById("save-btn");
  const closeBtn = document.getElementById("close-btn");

  let targetType = "category";
  let currentSession = null;

  function showView(viewName) {
    loginView.classList.toggle("hidden", viewName !== "login");
    saveView.classList.toggle("hidden", viewName !== "save");
    successView.classList.toggle("hidden", viewName !== "success");
    logoutBtn.classList.toggle("hidden", viewName === "login");
  }

  function showError(el, msg) {
    if (!msg) {
      el.classList.add("hidden");
      el.textContent = "";
    } else {
      el.classList.remove("hidden");
      el.textContent = msg;
    }
  }

  async function loadUserTargets(session) {
    const userId = session?.user?.id;
    if (!userId) return;

    const [catsRes, linkersRes] = await Promise.all([
      supabaseFetch(
        `/rest/v1/categories?user_id=eq.${userId}&select=id,name&order=name.asc`,
        { token: session.access_token }
      ),
      supabaseFetch(
        `/rest/v1/linkers?user_id=eq.${userId}&select=id,title&order=created_at.desc`,
        { token: session.access_token }
      ),
    ]);

    const cats = Array.isArray(catsRes.data) ? catsRes.data : [];
    selectCategory.innerHTML = cats.length
      ? cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")
      : '<option value="">No tienes categorías aún</option>';

    const linkers = Array.isArray(linkersRes.data) ? linkersRes.data : [];
    selectLinker.innerHTML = linkers.length
      ? linkers.map((l) => `<option value="${l.id}">${l.title}</option>`).join("")
      : '<option value="">No tienes Linkers aún</option>';
  }

  if (typeof chrome !== "undefined" && chrome.tabs?.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0];
      if (tab) {
        pageUrlInput.value = tab.url || "";
        pageTitleInput.value = tab.title || "";
      }
    });
  }

  tabCategory.addEventListener("click", () => {
    targetType = "category";
    tabCategory.classList.add("active");
    tabLinker.classList.remove("active");
    categoryGroup.classList.remove("hidden");
    linkerGroup.classList.add("hidden");
  });

  tabLinker.addEventListener("click", () => {
    targetType = "linker";
    tabLinker.classList.add("active");
    tabCategory.classList.remove("active");
    linkerGroup.classList.remove("hidden");
    categoryGroup.classList.add("hidden");
  });

  logoutBtn.addEventListener("click", () => {
    clearSession();
    currentSession = null;
    showView("login");
  });

  closeBtn.addEventListener("click", () => {
    window.close();
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(loginError, null);
    loginBtn.disabled = true;
    loginBtn.textContent = "Ingresando...";

    const res = await supabaseFetch("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: {
        email: loginEmail.value.trim(),
        password: loginPassword.value,
      },
    });

    loginBtn.disabled = false;
    loginBtn.textContent = "Iniciar sesión";

    if (!res.ok || !res.data?.access_token) {
      showError(loginError, "Correo o contraseña incorrectos.");
      return;
    }

    currentSession = {
      access_token: res.data.access_token,
      refresh_token: res.data.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (res.data.expires_in || 3600),
      user: res.data.user,
    };
    saveSession(currentSession);
    await loadUserTargets(currentSession);
    showView("save");
  });

  saveForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentSession) {
      showView("login");
      return;
    }

    const url = pageUrlInput.value.trim();
    const title = pageTitleInput.value.trim();
    const description = pageDescInput.value.trim();

    if (!url || !title) {
      showError(saveError, "La URL y el título son obligatorios.");
      return;
    }

    showError(saveError, null);
    saveBtn.disabled = true;
    saveBtn.textContent = "Guardando...";

    const favicon = getFallbackFavicon(url);

    let res;
    if (targetType === "category") {
      const catId = selectCategory.value;
      if (!catId) {
        showError(saveError, "Selecciona una categoría.");
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar enlace";
        return;
      }
      res = await supabaseFetch("/rest/v1/links", {
        method: "POST",
        token: currentSession.access_token,
        body: {
          name: title,
          link: url,
          description,
          category: Number(catId),
          favicon_url: favicon,
        },
      });
    } else {
      const linkerId = selectLinker.value;
      if (!linkerId) {
        showError(saveError, "Selecciona un Linker.");
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar enlace";
        return;
      }
      res = await supabaseFetch("/rest/v1/linker_items", {
        method: "POST",
        token: currentSession.access_token,
        body: {
          linker_id: linkerId,
          name: title,
          url,
          description,
          position: 999,
          favicon_url: favicon,
          block_type: "link_button",
        },
      });
    }

    saveBtn.disabled = false;
    saveBtn.textContent = "Guardar enlace";

    if (!res.ok) {
      if (res.status === 401) {
        clearSession();
        showView("login");
        showError(loginError, "Tu sesión expiró. Inicia sesión nuevamente.");
      } else {
        showError(saveError, "No se pudo guardar el enlace. Intenta nuevamente.");
      }
      return;
    }

    showView("success");
  });

  currentSession = await ensureValidSession();
  if (currentSession) {
    await loadUserTargets(currentSession);
    showView("save");
  } else {
    showView("login");
  }
});
