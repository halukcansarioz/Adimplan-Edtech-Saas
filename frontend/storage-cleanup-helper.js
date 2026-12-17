(function () {
  "use strict";

  var CARD_ID = "local-storage-inspector-card";
  var STYLE_ID = "local-storage-inspector-styles";
  var KEY_PREFIXES = ["adimplan_", "ivme_"];

  function isTargetKey(key) {
    if (typeof key !== "string") return false;
    for (var i = 0; i < KEY_PREFIXES.length; i += 1) {
      if (key.indexOf(KEY_PREFIXES[i]) === 0) return true;
    }
    return false;
  }

  function getApproxBytes(key, value) {
    var kLen = key ? key.length : 0;
    var vLen = value ? value.length : 0;
    if (typeof Blob === "function") {
      try {
        return new Blob([key || "", value || ""]).size;
      } catch (_err) {
        return (kLen + vLen) * 2;
      }
    }
    return (kLen + vLen) * 2;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) {
      return bytes + " B";
    }
    return (bytes / 1024).toFixed(2) + " KB";
  }

  function collectStorageEntries() {
    var entries = [];
    var storage;
    try {
      storage = window.localStorage;
    } catch (_err) {
      return entries;
    }
    if (!storage) return entries;

    for (var i = 0; i < storage.length; i += 1) {
      var key = storage.key(i);
      if (!isTargetKey(key)) continue;
      var rawValue = "";
      try {
        rawValue = storage.getItem(key) || "";
      } catch (_err) {
        rawValue = "";
      }
      entries.push({
        key: key,
        value: rawValue,
        bytes: getApproxBytes(key, rawValue),
      });
    }

    entries.sort(function (a, b) {
      return a.key.localeCompare(b.key);
    });
    return entries;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + " {",
      "  box-sizing: border-box;",
      "  width: 100%;",
      "  max-width: 440px;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));",
      "  padding: 24px;",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  overflow-x: hidden;",
      "}",
      "#" + CARD_ID + " *, #" + CARD_ID + " *::before, #" + CARD_ID + " *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#" + CARD_ID + " .lsi-title {",
      "  margin: 0 0 6px;",
      "  font-size: 1.15rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      "#" + CARD_ID + " .lsi-subtitle {",
      "  margin: 0 0 14px;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #5b6472);",
      "}",
      "#" + CARD_ID + " .lsi-summary {",
      "  margin: 0 0 12px;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "}",
      "#" + CARD_ID + " .lsi-filter-label {",
      "  display: block;",
      "  margin: 0 0 6px;",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      "#" + CARD_ID + " .lsi-filter-input {",
      "  width: 100%;",
      "  min-height: 44px;",
      "  padding: 10px 12px;",
      "  margin: 0 0 12px;",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  font: inherit;",
      "}",
      "#" + CARD_ID + " .lsi-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  margin: 0 0 14px;",
      "}",
      "#" + CARD_ID + " .lsi-btn {",
      "  flex: 1 1 140px;",
      "  min-height: 40px;",
      "  padding: 9px 14px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  font: 600 0.875rem var(--ap-font-sans, system-ui, sans-serif);",
      "  cursor: pointer;",
      "  text-align: center;",
      "}",
      "#" + CARD_ID + " .lsi-btn-secondary {",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "}",
      "#" + CARD_ID + " .lsi-btn-primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "  border: 1px solid transparent;",
      "}",
      "#" + CARD_ID + " .lsi-btn-primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "}",
      "#" + CARD_ID + " .lsi-list {",
      "  list-style: none;",
      "  margin: 0;",
      "  padding: 0;",
      "}",
      "#" + CARD_ID + " .lsi-item {",
      "  display: flex;",
      "  justify-content: space-between;",
      "  align-items: center;",
      "  gap: 10px;",
      "  padding: 10px 0;",
      "  border-bottom: 1px solid var(--ap-border, #e7e5e4);",
      "}",
      "#" + CARD_ID + " .lsi-item:last-child {",
      "  border-bottom: 0;",
      "}",
      "#" + CARD_ID + " .lsi-item-meta {",
      "  min-width: 0;",
      "  flex: 1 1 auto;",
      "}",
      "#" + CARD_ID + " .lsi-key {",
      "  display: block;",
      "  font-family: var(--ap-font-mono, ui-monospace, monospace);",
      "  font-size: 0.82rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      "#" + CARD_ID + " .lsi-size {",
      "  display: block;",
      "  font-size: 0.78rem;",
      "  color: var(--ap-muted, #5b6472);",
      "  margin-top: 2px;",
      "}",
      "#" + CARD_ID + " .lsi-delete-btn {",
      "  flex: 0 0 auto;",
      "  padding: 6px 12px;",
      "  border: 0;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  background: var(--ap-danger, #b91c1c);",
      "  color: #ffffff;",
      "  font: 600 0.8rem var(--ap-font-sans, system-ui, sans-serif);",
      "  cursor: pointer;",
      "}",
      "#" + CARD_ID + " .lsi-empty {",
      "  padding: 12px 0 4px;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #5b6472);",
      "}",
      "#" + CARD_ID + " .lsi-status {",
      "  margin: 10px 0 0;",
      "  font-size: 0.82rem;",
      "  color: var(--ap-muted, #5b6472);",
      "  min-height: 1.2em;",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById(CARD_ID)) return;
    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "lsi-heading");

    var heading = document.createElement("h2");
    heading.id = "lsi-heading";
    heading.className = "lsi-title";
    heading.textContent = "Local Data Inspector & Cleanup";

    var subtitle = document.createElement("p");
    subtitle.className = "lsi-subtitle";
    subtitle.textContent =
      "Inspect, export, or remove adimplan_* and ivme_* entries stored in this browser.";

    var summary = document.createElement("p");
    summary.className = "lsi-summary";
    summary.setAttribute("role", "status");

    var filterLabel = document.createElement("label");
    filterLabel.className = "lsi-filter-label";
    filterLabel.setAttribute("for", "lsi-filter-input");
    filterLabel.textContent = "Filter keys";

    var filterInput = document.createElement("input");
    filterInput.id = "lsi-filter-input";
    filterInput.className = "lsi-filter-input";
    filterInput.type = "search";
    filterInput.placeholder = "Search adimplan_* or ivme_* keys...";

    var actions = document.createElement("div");
    actions.className = "lsi-actions";

    var refreshBtn = document.createElement("button");
    refreshBtn.type = "button";
    refreshBtn.className = "lsi-btn lsi-btn-secondary";
    refreshBtn.textContent = "Refresh List";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "lsi-btn lsi-btn-primary";
    exportBtn.textContent = "Export JSON";

    actions.appendChild(refreshBtn);
    actions.appendChild(exportBtn);

    var list = document.createElement("ul");
    list.className = "lsi-list";

    var statusMsg = document.createElement("p");
    statusMsg.className = "lsi-status";
    statusMsg.setAttribute("role", "status");

    card.appendChild(heading);
    card.appendChild(subtitle);
    card.appendChild(summary);
    card.appendChild(filterLabel);
    card.appendChild(filterInput);
    card.appendChild(actions);
    card.appendChild(list);
    card.appendChild(statusMsg);

    function render() {
      var allEntries = collectStorageEntries();
      var query = filterInput.value.trim().toLowerCase();
      var filtered = allEntries.filter(function (entry) {
        return !query || entry.key.toLowerCase().indexOf(query) !== -1;
      });

      var totalBytes = 0;
      for (var i = 0; i < allEntries.length; i += 1) {
        totalBytes += allEntries[i].bytes;
      }

      if (query) {
        summary.textContent =
          "Showing " +
          filtered.length +
          " of " +
          allEntries.length +
          " keys · " +
          formatBytes(totalBytes) +
          " total";
      } else {
        summary.textContent =
          allEntries.length +
          (allEntries.length === 1 ? " key" : " keys") +
          " · " +
          formatBytes(totalBytes) +
          " total";
      }

      list.textContent = "";

      if (filtered.length === 0) {
        var emptyItem = document.createElement("li");
        emptyItem.className = "lsi-empty";
        emptyItem.textContent =
          allEntries.length === 0
            ? "No adimplan_* or ivme_* keys found in localStorage."
            : "No keys match the current filter.";
        list.appendChild(emptyItem);
        return;
      }

      filtered.forEach(function (entry) {
        var li = document.createElement("li");
        li.className = "lsi-item";

        var meta = document.createElement("div");
        meta.className = "lsi-item-meta";

        var keyEl = document.createElement("span");
        keyEl.className = "lsi-key";
        keyEl.textContent = entry.key;

        var sizeEl = document.createElement("span");
        sizeEl.className = "lsi-size";
        sizeEl.textContent = formatBytes(entry.bytes);

        meta.appendChild(keyEl);
        meta.appendChild(sizeEl);

        var deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "lsi-delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", function () {
          try {
            window.localStorage.removeItem(entry.key);
            statusMsg.textContent = "Deleted key: " + entry.key;
          } catch (_err) {
            statusMsg.textContent = "Unable to delete key: " + entry.key;
          }
          render();
        });

        li.appendChild(meta);
        li.appendChild(deleteBtn);
        list.appendChild(li);
      });
    }

    filterInput.addEventListener("input", render);

    refreshBtn.addEventListener("click", function () {
      render();
      statusMsg.textContent = "Storage list refreshed.";
    });

    exportBtn.addEventListener("click", function () {
      var entries = collectStorageEntries();
      var data = {};
      for (var i = 0; i < entries.length; i += 1) {
        data[entries[i].key] = entries[i].value;
      }
      var payload = {
        exported_at: new Date().toISOString(),
        key_count: entries.length,
        entries: data,
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "adimplan-local-storage-export.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      statusMsg.textContent =
        "Exported " +
        entries.length +
        (entries.length === 1 ? " key" : " keys") +
        " to JSON.";
    });

    var mainCard = document.querySelector("main.card");
    if (mainCard && mainCard.parentNode) {
      mainCard.parentNode.insertBefore(card, mainCard.nextSibling);
    } else {
      document.body.appendChild(card);
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
