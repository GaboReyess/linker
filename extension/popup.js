/* global chrome */
const STORAGE_KEY = "linker_instance_url";
const DEFAULT_INSTANCE = "https://linker-smoky.vercel.app";

document.addEventListener("DOMContentLoaded", () => {
  const titleInput = document.getElementById("page-title");
  const urlInput = document.getElementById("page-url");
  const instanceInput = document.getElementById("instance-url");
  const saveBtn = document.getElementById("save-btn");
  const statusMsg = document.getElementById("status-msg");

  const savedInstance = localStorage.getItem(STORAGE_KEY);
  if (savedInstance) {
    instanceInput.value = savedInstance;
  }

  if (typeof chrome !== "undefined" && chrome.tabs?.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0];
      if (tab) {
        titleInput.value = tab.title || "";
        urlInput.value = tab.url || "";
      }
    });
  }

  saveBtn.addEventListener("click", () => {
    const targetUrl = urlInput.value.trim();
    if (!targetUrl) {
      statusMsg.textContent = "Ingresa una URL válida.";
      return;
    }

    const base = (instanceInput.value.trim() || DEFAULT_INSTANCE).replace(/\/+$/, "");
    localStorage.setItem(STORAGE_KEY, base);

    const quickSaveUrl = `${base}/quick-save?url=${encodeURIComponent(
      targetUrl
    )}&title=${encodeURIComponent(titleInput.value.trim())}`;

    if (typeof chrome !== "undefined" && chrome.windows?.create) {
      chrome.windows.create({
        url: quickSaveUrl,
        type: "popup",
        width: 480,
        height: 620,
      });
    } else {
      window.open(quickSaveUrl, "_blank", "width=480,height=620");
    }
  });
});
