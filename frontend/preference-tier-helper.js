(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_pref_tiers";

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { yourRank: "", items: [] };
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return { yourRank: "", items: parsed };
      }
      return {
        yourRank: parsed && parsed.yourRank ? String(parsed.yourRank) : "",
        items: parsed && Array.isArray(parsed.items) ? parsed.items : []
      };
    } catch (_err) {
      return { yourRank: "", items: [] };
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or private mode errors
    }
  }

  function classifyTier(yourRank, cutoffRank) {
    var user = Number(yourRank);
    var cutoff = Number(cutoffRank);
    if (!Number.isFinite(user) || user <= 0 || !Number.isFinite(cutoff) || cutoff <= 0) {
      return "Unranked";
    }
    if (cutoff < user * 0.85) return "Reach";
    if (cutoff <= user * 1.15) return "Match";
    return "Safety";
  }

  function formatRank(value) {
    var num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return "-";
    return num.toLocaleString("en-US");
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function injectStyles() {
    if (document.getElementById("pth-styles")) return;
    var style = document.createElement("style");
    style.id = "pth-styles";
    style.textContent = [
      ".pth-card, .pth-card *, .pth-card *::before, .pth-card *::after { box-sizing: border-box; max-width: 100%; }",
      ".pth-card { background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-lg, 16px); padding: 20px; margin-top: 16px; margin-bottom: 16px; font-family: var(--ap-font-sans, system-ui, sans-serif); overflow-wrap: anywhere; }",
      ".pth-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }",
      ".pth-title { margin: 0 0 4px 0; font-size: 1.2rem; font-weight: 800; color: var(--ap-ink, #1f2937); }",
      ".pth-subtitle { margin: 0; font-size: 0.9rem; color: var(--ap-muted, #5b6472); }",
      ".pth-summary { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }",
      ".pth-form { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr) auto; gap: 10px; align-items: end; margin-bottom: 16px; }",
      ".pth-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }",
      ".pth-label { font-size: 0.82rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".pth-input { width: 100%; padding: 9px 11px; border: 1px solid var(--ap-border, #d6d3d1); border-radius: 10px; font-size: 0.9rem; background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); }",
      ".pth-input:focus { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 1px; }",
      ".pth-btn { display: inline-flex; align-items: center; justify-content: center; padding: 9px 14px; border-radius: 10px; border: 1px solid transparent; font-size: 0.86rem; font-weight: 700; cursor: pointer; white-space: nowrap; }",
      ".pth-btn-primary { background: var(--ap-brand, #0d7a5f); color: #ffffff; }",
      ".pth-btn-primary:hover { background: var(--ap-brand-hover, #065f46); }",
      ".pth-btn-secondary { background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); border-color: var(--ap-border, #d6d3d1); }",
      ".pth-btn-danger { background: var(--ap-surface-2, #f5f5f4); color: #991b1b; border-color: #fecaca; padding: 6px 10px; font-size: 0.82rem; }",
      ".pth-list { display: flex; flex-direction: column; gap: 8px; }",
      ".pth-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 12px; border: 1px solid var(--ap-border, #e7e5e4); border-radius: 10px; background: var(--ap-surface-2, #f5f5f4); }",
      ".pth-row-main { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; flex: 1 1 220px; }",
      ".pth-order { font-weight: 800; color: var(--ap-muted, #5b6472); min-width: 24px; }",
      ".pth-prog-name { font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".pth-cutoff { font-size: 0.85rem; color: var(--ap-muted, #5b6472); }",
      ".pth-row-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
      ".pth-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; border: 1px solid transparent; }",
      ".pth-badge-reach { background: #fef2f2; color: #991b1b; border-color: #fecaca; }",
      ".pth-badge-match { background: #fffbeb; color: #92400e; border-color: #fde68a; }",
      ".pth-badge-safety { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }",
      ".pth-badge-unranked { background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); border-color: var(--ap-border, #d6d3d1); }",
      ".pth-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 14px; }",
      ".pth-status { font-size: 0.85rem; color: var(--ap-muted, #5b6472); margin: 8px 0 0 0; min-height: 1.2em; }",
      ".pth-empty { margin: 0; color: var(--ap-muted, #5b6472); font-size: 0.9rem; }",
      "html.dark .pth-badge-reach, body.dark .pth-badge-reach { background: rgba(185, 28, 28, 0.28); color: #fecaca; border-color: rgba(248, 113, 113, 0.45); }",
      "html.dark .pth-badge-match, body.dark .pth-badge-match { background: rgba(180, 83, 9, 0.28); color: #fde68a; border-color: rgba(251, 191, 36, 0.45); }",
      "html.dark .pth-badge-safety, body.dark .pth-badge-safety { background: rgba(4, 120, 87, 0.3); color: #a7f3d0; border-color: rgba(52, 211, 153, 0.45); }",
      "html.dark .pth-btn-danger, body.dark .pth-btn-danger { color: #fecaca; border-color: rgba(248, 113, 113, 0.45); }",
      "@media (max-width: 768px) { .pth-form { grid-template-columns: 1fr; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function initPreferenceTierHelper() {
    if (document.getElementById("preferenceTierAnalyzer")) return;
    injectStyles();

    var state = loadState();
    var host = document.querySelector("main.ap-wrap") || document.querySelector("main") || document.body;

    var card = document.createElement("section");
    card.id = "preferenceTierAnalyzer";
    card.className = "pth-card";

    var header = document.createElement("div");
    header.className = "pth-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.className = "pth-title";
    title.textContent = "Preference Tier Analyzer";
    var subtitle = document.createElement("p");
    subtitle.className = "pth-subtitle";
    subtitle.textContent = "Compare your rank with program cutoffs to classify choices into Reach, Match, or Safety.";
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var summary = document.createElement("div");
    summary.className = "pth-summary";

    header.appendChild(titleWrap);
    header.appendChild(summary);
    card.appendChild(header);

    var form = document.createElement("form");
    form.className = "pth-form";

    function createField(id, labelText, type, placeholder) {
      var wrap = document.createElement("div");
      wrap.className = "pth-field";
      var label = document.createElement("label");
      label.className = "pth-label";
      label.setAttribute("for", id);
      label.textContent = labelText;
      var input = document.createElement("input");
      input.id = id;
      input.className = "pth-input";
      input.type = type;
      input.placeholder = placeholder;
      if (type === "number") {
        input.min = "1";
        input.step = "1";
      }
      wrap.appendChild(label);
      wrap.appendChild(input);
      return { wrap: wrap, input: input };
    }

    var yourRankField = createField("pthYourRank", "Your Rank", "number", "e.g. 35000");
    yourRankField.input.value = state.yourRank;
    var programField = createField("pthProgramName", "Program Name", "text", "e.g. ITU - Computer Engineering");
    programField.input.required = true;
    var cutoffField = createField("pthCutoffRank", "Cutoff Rank", "number", "e.g. 28000");
    cutoffField.input.required = true;

    var addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "pth-btn pth-btn-primary";
    addBtn.textContent = "Add Program";

    form.appendChild(yourRankField.wrap);
    form.appendChild(programField.wrap);
    form.appendChild(cutoffField.wrap);
    form.appendChild(addBtn);
    card.appendChild(form);

    var listBox = document.createElement("div");
    listBox.className = "pth-list";
    card.appendChild(listBox);

    var actions = document.createElement("div");
    actions.className = "pth-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.id = "pthCopyBtn";
    copyBtn.className = "pth-btn pth-btn-primary";
    copyBtn.textContent = "Copy Ranked List";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.id = "pthExportBtn";
    exportBtn.className = "pth-btn pth-btn-secondary";
    exportBtn.textContent = "Export CSV";

    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);
    card.appendChild(actions);

    var statusMsg = document.createElement("p");
    statusMsg.className = "pth-status";
    statusMsg.setAttribute("role", "status");
    card.appendChild(statusMsg);

    host.appendChild(card);

    function getSortedItems() {
      return state.items
        .slice()
        .sort(function (a, b) {
          return Number(a.cutoffRank) - Number(b.cutoffRank);
        });
    }

    function setStatus(message) {
      statusMsg.textContent = message;
    }

    function render() {
      var sorted = getSortedItems();
      var counts = { Reach: 0, Match: 0, Safety: 0 };

      while (listBox.firstChild) {
        listBox.removeChild(listBox.firstChild);
      }
      while (summary.firstChild) {
        summary.removeChild(summary.firstChild);
      }

      if (sorted.length === 0) {
        var empty = document.createElement("p");
        empty.className = "pth-empty";
        empty.textContent = "No programs added yet. Enter a program name and cutoff rank above.";
        listBox.appendChild(empty);
      } else {
        sorted.forEach(function (item, idx) {
          var tier = classifyTier(state.yourRank, item.cutoffRank);
          if (Object.prototype.hasOwnProperty.call(counts, tier)) {
            counts[tier] += 1;
          }

          var row = document.createElement("div");
          row.className = "pth-row";

          var main = document.createElement("div");
          main.className = "pth-row-main";

          var order = document.createElement("span");
          order.className = "pth-order";
          order.textContent = String(idx + 1) + ".";

          var name = document.createElement("span");
          name.className = "pth-prog-name";
          name.textContent = item.programName;

          var cutoff = document.createElement("span");
          cutoff.className = "pth-cutoff";
          cutoff.textContent = "Cutoff: " + formatRank(item.cutoffRank);

          main.appendChild(order);
          main.appendChild(name);
          main.appendChild(cutoff);

          var rowActions = document.createElement("div");
          rowActions.className = "pth-row-actions";

          var badge = document.createElement("span");
          badge.className = "pth-badge pth-badge-" + tier.toLowerCase();
          badge.textContent = tier;

          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "pth-btn pth-btn-danger";
          delBtn.textContent = "Delete";
          delBtn.addEventListener("click", function () {
            state.items = state.items.filter(function (entry) {
              return entry.id !== item.id;
            });
            saveState(state);
            setStatus("Program removed.");
            render();
          });

          rowActions.appendChild(badge);
          rowActions.appendChild(delBtn);

          row.appendChild(main);
          row.appendChild(rowActions);
          listBox.appendChild(row);
        });
      }

      ["Reach", "Match", "Safety"].forEach(function (tierName) {
        var pill = document.createElement("span");
        pill.className = "pth-badge pth-badge-" + tierName.toLowerCase();
        pill.textContent = tierName + ": " + String(counts[tierName]);
        summary.appendChild(pill);
      });
    }

    yourRankField.input.addEventListener("input", function () {
      state.yourRank = yourRankField.input.value.trim();
      saveState(state);
      render();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var programName = programField.input.value.trim();
      var cutoffRank = parseInt(cutoffField.input.value, 10);
      if (!programName || !Number.isFinite(cutoffRank) || cutoffRank <= 0) {
        setStatus("Please enter a valid program name and cutoff rank.");
        return;
      }

      state.yourRank = yourRankField.input.value.trim();
      state.items.push({
        id: String(Date.now()) + "_" + String(Math.random()).slice(2, 8),
        programName: programName,
        cutoffRank: cutoffRank
      });
      saveState(state);

      programField.input.value = "";
      cutoffField.input.value = "";
      setStatus("Program added to Preference Tier Analyzer.");
      render();
    });

    copyBtn.addEventListener("click", function () {
      var sorted = getSortedItems();
      if (sorted.length === 0) {
        setStatus("No programs to copy.");
        return;
      }
      var lines = sorted.map(function (item, idx) {
        var tier = classifyTier(state.yourRank, item.cutoffRank);
        return String(idx + 1) + ". " + item.programName + " (Cutoff: " + formatRank(item.cutoffRank) + ") - " + tier;
      });
      var text = lines.join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { setStatus("Ranked list copied to clipboard."); },
          function () { setStatus("Unable to copy automatically."); }
        );
      } else {
        setStatus("Clipboard API is not available in this browser.");
      }
    });

    exportBtn.addEventListener("click", function () {
      var sorted = getSortedItems();
      if (sorted.length === 0) {
        setStatus("No programs to export.");
        return;
      }
      var rows = [["Rank Order", "Program Name", "Cutoff Rank", "Tier"]];
      sorted.forEach(function (item, idx) {
        rows.push([
          idx + 1,
          item.programName,
          item.cutoffRank,
          classifyTier(state.yourRank, item.cutoffRank)
        ]);
      });
      var csvContent = rows.map(function (r) {
        return r.map(escapeCsvCell).join(",");
      }).join("\n");

      var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "preference-tiers.csv";
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatus("CSV exported.");
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPreferenceTierHelper);
  } else {
    initPreferenceTierHelper();
  }
})();
