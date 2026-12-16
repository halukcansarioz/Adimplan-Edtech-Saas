(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_focus_presets";

  var PRESETS = [
    {
      id: "deep-math",
      name: "Deep Math \u2014 50/10",
      channels: { rain: 45, library: 30, whiteNoise: 20, binaural: 35 }
    },
    {
      id: "reading-sprint",
      name: "Reading Sprint \u2014 25/5",
      channels: { rain: 20, library: 60, whiteNoise: 15, binaural: 10 }
    },
    {
      id: "mock-review",
      name: "Mock Review \u2014 40/10",
      channels: { rain: 10, library: 40, whiteNoise: 50, binaural: 25 }
    }
  ];

  var CHANNELS = [
    { key: "rain", label: "Rain" },
    { key: "library", label: "Library" },
    { key: "whiteNoise", label: "White Noise" },
    { key: "binaural", label: "Binaural" }
  ];

  function cloneChannels(src) {
    return {
      rain: clampLevel(src && src.rain),
      library: clampLevel(src && src.library),
      whiteNoise: clampLevel(src && src.whiteNoise),
      binaural: clampLevel(src && src.binaural)
    };
  }

  function clampLevel(val) {
    var n = Number(val);
    if (!Number.isFinite(n)) return 0;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function getDefaultState() {
    return {
      activePresetId: PRESETS[0].id,
      channels: cloneChannels(PRESETS[0].channels)
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return getDefaultState();
      var validPreset = PRESETS.some(function (p) {
        return p.id === parsed.activePresetId;
      });
      return {
        activePresetId: validPreset ? parsed.activePresetId : PRESETS[0].id,
        channels: cloneChannels(parsed.channels || PRESETS[0].channels)
      };
    } catch (_e) {
      return getDefaultState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {
      // ignore storage quota or privacy mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById("ap-fap-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-fap-styles";
    style.textContent = [
      ".ap-fap-card, .ap-fap-card * { box-sizing: border-box; max-width: 100%; }",
      ".ap-fap-card {",
      "  margin-top: 20px;",
      "  width: 100%;",
      "  padding: 20px;",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  border: 1px solid var(--ap-border, #d6d3d1);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));",
      "  overflow-wrap: anywhere;",
      "}",
      ".ap-fap-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }",
      ".ap-fap-title { margin: 0; font-size: 1.15rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-fap-sub { margin: 0 0 14px; font-size: 0.9rem; color: var(--ap-muted, #4b5563); }",
      ".ap-fap-presets { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }",
      ".ap-fap-preset-btn {",
      "  cursor: pointer;",
      "  padding: 8px 14px;",
      "  border-radius: 999px;",
      "  border: 1px solid var(--ap-border, #d6d3d1);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.88rem;",
      "  font-weight: 600;",
      "  transition: background 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-fap-preset-btn.is-active {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "}",
      ".ap-fap-preset-btn:focus-visible, .ap-fap-btn:focus-visible, .ap-fap-slider:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-fap-channels { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }",
      ".ap-fap-channel {",
      "  padding: 12px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  border: 1px solid var(--ap-border, #d6d3d1);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "}",
      ".ap-fap-channel-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".ap-fap-label { font-size: 0.9rem; font-weight: 600; color: var(--ap-ink, #1f2937); }",
      ".ap-fap-val { font-size: 0.88rem; font-weight: 700; color: var(--ap-ink, #1f2937); font-variant-numeric: tabular-nums; }",
      ".ap-fap-slider { width: 100%; margin: 0; accent-color: var(--ap-brand, #0d7a5f); cursor: pointer; }",
      ".ap-fap-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }",
      ".ap-fap-btn {",
      "  cursor: pointer;",
      "  padding: 9px 15px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  font-size: 0.9rem;",
      "  font-weight: 600;",
      "  border: 1px solid transparent;",
      "}",
      ".ap-fap-btn-primary { background: var(--ap-brand, #0d7a5f); color: #ffffff; }",
      ".ap-fap-btn-primary:hover { background: var(--ap-brand-hover, #065f46); }",
      ".ap-fap-btn-secondary {",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border-color: var(--ap-border, #d6d3d1);",
      "}",
      ".ap-fap-status { margin-top: 10px; min-height: 1.2em; font-size: 0.86rem; font-weight: 500; color: var(--ap-muted, #4b5563); }",
      "html.dark .ap-fap-card, body.dark .ap-fap-card, [data-theme='dark'] .ap-fap-card {",
      "  --ap-surface: #111827;",
      "  --ap-surface-2: #1e293b;",
      "  --ap-ink: #f1f5f9;",
      "  --ap-muted: #cbd5e1;",
      "  --ap-border: #334155;",
      "  --ap-brand: #0d7a5f;",
      "  --ap-brand-hover: #065f46;",
      "}",
      "@media (prefers-color-scheme: dark) {",
      "  .ap-fap-card {",
      "    --ap-surface: var(--ap-surface, #111827);",
      "    --ap-surface-2: var(--ap-surface-2, #1e293b);",
      "    --ap-ink: var(--ap-ink, #f1f5f9);",
      "    --ap-muted: var(--ap-muted, #cbd5e1);",
      "    --ap-border: var(--ap-border, #334155);",
      "  }",
      "}",
      "@media (max-width: 600px) { .ap-fap-channels { grid-template-columns: 1fr; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function initFocusAmbientPresets() {
    if (document.getElementById("apFocusAmbientPresetsCard")) return;
    injectStyles();

    var state = loadState();

    var card = document.createElement("section");
    card.id = "apFocusAmbientPresetsCard";
    card.className = "ap-fap-card";
    card.setAttribute("aria-labelledby", "apFapTitle");

    var header = document.createElement("div");
    header.className = "ap-fap-header";

    var title = document.createElement("h2");
    title.id = "apFapTitle";
    title.className = "ap-fap-title";
    title.textContent = "Focus Routine & Soundscape Presets";
    header.appendChild(title);

    var subtitle = document.createElement("p");
    subtitle.className = "ap-fap-sub";
    subtitle.textContent = "Choose a focus routine and fine-tune ambient channel levels.";

    var presetsRow = document.createElement("div");
    presetsRow.className = "ap-fap-presets";
    presetsRow.setAttribute("role", "group");
    presetsRow.setAttribute("aria-label", "Focus routine presets");

    var channelsGrid = document.createElement("div");
    channelsGrid.className = "ap-fap-channels";

    var actionsRow = document.createElement("div");
    actionsRow.className = "ap-fap-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-fap-btn ap-fap-btn-primary";
    copyBtn.setAttribute("aria-label", "Copy focus routine and soundscape preset summary");
    copyBtn.textContent = "Copy Preset Summary";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-fap-btn ap-fap-btn-secondary";
    resetBtn.setAttribute("aria-label", "Reset focus routine and soundscape preset");
    resetBtn.textContent = "Reset";

    actionsRow.appendChild(copyBtn);
    actionsRow.appendChild(resetBtn);

    var statusEl = document.createElement("div");
    statusEl.className = "ap-fap-status";
    statusEl.setAttribute("aria-live", "polite");

    var presetButtons = {};
    var channelRefs = {};

    PRESETS.forEach(function (preset) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ap-fap-preset-btn";
      btn.setAttribute("aria-label", "Select preset " + preset.name);
      btn.textContent = preset.name;
      btn.addEventListener("click", function () {
        state.activePresetId = preset.id;
        state.channels = cloneChannels(preset.channels);
        saveState(state);
        render();
        statusEl.textContent = "Applied preset: " + preset.name;
      });
      presetButtons[preset.id] = btn;
      presetsRow.appendChild(btn);
    });

    CHANNELS.forEach(function (ch) {
      var box = document.createElement("div");
      box.className = "ap-fap-channel";

      var top = document.createElement("div");
      top.className = "ap-fap-channel-top";

      var label = document.createElement("label");
      label.className = "ap-fap-label";
      label.setAttribute("for", "apFapSlider_" + ch.key);
      label.textContent = ch.label;

      var valEl = document.createElement("span");
      valEl.className = "ap-fap-val";
      valEl.textContent = "0%";

      top.appendChild(label);
      top.appendChild(valEl);

      var slider = document.createElement("input");
      slider.id = "apFapSlider_" + ch.key;
      slider.type = "range";
      slider.min = "0";
      slider.max = "100";
      slider.step = "5";
      slider.className = "ap-fap-slider";
      slider.setAttribute("aria-label", ch.label + " ambient sound level");
      slider.addEventListener("input", function () {
        var nextVal = clampLevel(slider.value);
        state.channels[ch.key] = nextVal;
        valEl.textContent = nextVal + "%";
        saveState(state);
      });

      box.appendChild(top);
      box.appendChild(slider);
      channelsGrid.appendChild(box);
      channelRefs[ch.key] = { slider: slider, valEl: valEl };
    });

    function render() {
      PRESETS.forEach(function (preset) {
        var active = state.activePresetId === preset.id;
        var btn = presetButtons[preset.id];
        btn.className = "ap-fap-preset-btn" + (active ? " is-active" : "");
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      CHANNELS.forEach(function (ch) {
        var lvl = clampLevel(state.channels[ch.key]);
        channelRefs[ch.key].slider.value = String(lvl);
        channelRefs[ch.key].valEl.textContent = lvl + "%";
      });
    }

    copyBtn.addEventListener("click", function () {
      var activePreset = PRESETS.find(function (p) {
        return p.id === state.activePresetId;
      }) || PRESETS[0];
      var channelSummary = CHANNELS.map(function (ch) {
        return ch.label + " " + clampLevel(state.channels[ch.key]) + "%";
      }).join(", ");
      var summary = "Focus Routine: " + activePreset.name + " | Soundscape: " + channelSummary;
      copyText(summary)
        .then(function () {
          statusEl.textContent = "Preset summary copied to clipboard.";
        })
        .catch(function () {
          statusEl.textContent = summary;
        });
    });

    resetBtn.addEventListener("click", function () {
      state = getDefaultState();
      saveState(state);
      render();
      statusEl.textContent = "Preset reset to default.";
    });

    card.appendChild(header);
    card.appendChild(subtitle);
    card.appendChild(presetsRow);
    card.appendChild(channelsGrid);
    card.appendChild(actionsRow);
    card.appendChild(statusEl);

    var target =
      document.querySelector(".ap-wrap") ||
      document.querySelector("main") ||
      document.body;
    target.appendChild(card);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFocusAmbientPresets);
  } else {
    initFocusAmbientPresets();
  }
})();
