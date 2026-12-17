(function () {
  "use strict";

  var CRITERIA = [
    {
      id: "length",
      label: "At least 8 characters",
      test: function (pw) {
        return pw.length >= 8;
      },
    },
    {
      id: "case",
      label: "Uppercase & lowercase letters",
      test: function (pw) {
        return /[A-Z]/.test(pw) && /[a-z]/.test(pw);
      },
    },
    {
      id: "number",
      label: "At least one number",
      test: function (pw) {
        return /\d/.test(pw);
      },
    },
    {
      id: "special",
      label: "Special character",
      test: function (pw) {
        return /[^A-Za-z0-9]/.test(pw);
      },
    },
  ];

  var STRENGTH_LEVELS = [
    { minScore: 0, label: "Weak", percent: 25, colorVar: "--psh-weak" },
    { minScore: 2, label: "Fair", percent: 50, colorVar: "--psh-fair" },
    { minScore: 3, label: "Good", percent: 75, colorVar: "--psh-good" },
    { minScore: 4, label: "Strong", percent: 100, colorVar: "--psh-strong" },
  ];

  function injectStyles() {
    if (document.getElementById("psh-styles")) {
      return;
    }
    var style = document.createElement("style");
    style.id = "psh-styles";
    style.textContent =
      ":root {\n" +
      "  --psh-bg: var(--card, #ffffff);\n" +
      "  --psh-ink: var(--ink, #1c1f3a);\n" +
      "  --psh-muted: var(--muted, #4b5563);\n" +
      "  --psh-border: var(--line, #d9deee);\n" +
      "  --psh-track: var(--note-bg, #e5e7eb);\n" +
      "  --psh-weak: var(--err, #b91c1c);\n" +
      "  --psh-fair: #92400e;\n" +
      "  --psh-good: #1d4ed8;\n" +
      "  --psh-strong: var(--ok, #15803d);\n" +
      "  --psh-warn-bg: #fef3c7;\n" +
      "  --psh-warn-ink: #78350f;\n" +
      "  --psh-warn-border: #d97706;\n" +
      "}\n" +
      "@media (prefers-color-scheme: dark) {\n" +
      "  :root {\n" +
      "    --psh-bg: var(--card, #1e293b);\n" +
      "    --psh-ink: var(--ink, #f8fafc);\n" +
      "    --psh-muted: var(--muted, #cbd5e1);\n" +
      "    --psh-border: var(--line, #334155);\n" +
      "    --psh-track: var(--note-bg, #334155);\n" +
      "    --psh-weak: var(--err, #f87171);\n" +
      "    --psh-fair: #fbbf24;\n" +
      "    --psh-good: #60a5fa;\n" +
      "    --psh-strong: var(--ok, #4ade80);\n" +
      "    --psh-warn-bg: #451a03;\n" +
      "    --psh-warn-ink: #fef3c7;\n" +
      "    --psh-warn-border: #f59e0b;\n" +
      "  }\n" +
      "}\n" +
      '[data-theme="dark"] {\n' +
      "  --psh-bg: var(--card, #1e293b);\n" +
      "  --psh-ink: var(--ink, #f8fafc);\n" +
      "  --psh-muted: var(--muted, #cbd5e1);\n" +
      "  --psh-border: var(--line, #334155);\n" +
      "  --psh-track: var(--note-bg, #334155);\n" +
      "  --psh-weak: var(--err, #f87171);\n" +
      "  --psh-fair: #fbbf24;\n" +
      "  --psh-good: #60a5fa;\n" +
      "  --psh-strong: var(--ok, #4ade80);\n" +
      "  --psh-warn-bg: #451a03;\n" +
      "  --psh-warn-ink: #fef3c7;\n" +
      "  --psh-warn-border: #f59e0b;\n" +
      "}\n" +
      ".psh-card {\n" +
      "  box-sizing: border-box;\n" +
      "  max-width: 100%;\n" +
      "  width: 100%;\n" +
      "  margin-top: 12px;\n" +
      "  margin-bottom: 12px;\n" +
      "  padding: 14px 16px;\n" +
      "  border-radius: 12px;\n" +
      "  border: 1px solid var(--psh-border);\n" +
      "  background: var(--psh-bg);\n" +
      "  color: var(--psh-ink);\n" +
      "  font-size: 0.9rem;\n" +
      "  line-height: 1.45;\n" +
      "  overflow-wrap: break-word;\n" +
      "}\n" +
      ".psh-card *, .psh-card *::before, .psh-card *::after {\n" +
      "  box-sizing: border-box;\n" +
      "}\n" +
      ".psh-header {\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: space-between;\n" +
      "  gap: 8px;\n" +
      "  flex-wrap: wrap;\n" +
      "  margin-bottom: 8px;\n" +
      "}\n" +
      ".psh-title {\n" +
      "  margin: 0;\n" +
      "  font-size: 0.95rem;\n" +
      "  font-weight: 700;\n" +
      "  color: var(--psh-ink);\n" +
      "}\n" +
      ".psh-badge {\n" +
      "  font-weight: 700;\n" +
      "  font-size: 0.85rem;\n" +
      "  color: var(--psh-muted);\n" +
      "}\n" +
      ".psh-bar-track {\n" +
      "  width: 100%;\n" +
      "  height: 8px;\n" +
      "  border-radius: 999px;\n" +
      "  background: var(--psh-track);\n" +
      "  overflow: hidden;\n" +
      "  margin-bottom: 10px;\n" +
      "}\n" +
      ".psh-bar-fill {\n" +
      "  height: 100%;\n" +
      "  width: 0%;\n" +
      "  border-radius: 999px;\n" +
      "  background: var(--psh-weak);\n" +
      "  transition: width 0.2s ease, background-color 0.2s ease;\n" +
      "}\n" +
      ".psh-list {\n" +
      "  list-style: none;\n" +
      "  margin: 0;\n" +
      "  padding: 0;\n" +
      "  display: grid;\n" +
      "  gap: 6px;\n" +
      "}\n" +
      ".psh-item {\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  gap: 8px;\n" +
      "  color: var(--psh-muted);\n" +
      "  font-size: 0.86rem;\n" +
      "}\n" +
      ".psh-item.is-met {\n" +
      "  color: var(--psh-strong);\n" +
      "  font-weight: 600;\n" +
      "}\n" +
      ".psh-icon {\n" +
      "  flex-shrink: 0;\n" +
      "  width: 18px;\n" +
      "  text-align: center;\n" +
      "  font-weight: 700;\n" +
      "}\n" +
      ".psh-capslock {\n" +
      "  margin-top: 10px;\n" +
      "  padding: 8px 10px;\n" +
      "  border-radius: 8px;\n" +
      "  border: 1px solid var(--psh-warn-border);\n" +
      "  background: var(--psh-warn-bg);\n" +
      "  color: var(--psh-warn-ink);\n" +
      "  font-size: 0.85rem;\n" +
      "  font-weight: 600;\n" +
      "}\n";
    document.head.appendChild(style);
  }

  function getStrength(password) {
    if (!password) {
      return { label: "Weak", percent: 0, colorVar: "--psh-weak" };
    }
    var score = 0;
    for (var i = 0; i < CRITERIA.length; i++) {
      if (CRITERIA[i].test(password)) {
        score += 1;
      }
    }
    var selected = STRENGTH_LEVELS[0];
    for (var j = 0; j < STRENGTH_LEVELS.length; j++) {
      if (score >= STRENGTH_LEVELS[j].minScore) {
        selected = STRENGTH_LEVELS[j];
      }
    }
    return selected;
  }

  function initPasswordStrengthHelper() {
    var passwordInputs = document.querySelectorAll('input[type="password"]');
    if (!passwordInputs || passwordInputs.length === 0) {
      return;
    }

    injectStyles();

    var primaryInput = document.getElementById("new-pass") || passwordInputs[0];

    var card = document.createElement("section");
    card.className = "psh-card";
    card.setAttribute("aria-labelledby", "psh-card-title");

    var header = document.createElement("div");
    header.className = "psh-header";

    var title = document.createElement("h2");
    title.id = "psh-card-title";
    title.className = "psh-title";
    title.textContent = "Password Strength & Security Checklist";

    var badge = document.createElement("span");
    badge.className = "psh-badge";
    badge.setAttribute("aria-live", "polite");
    badge.textContent = "Weak";

    header.appendChild(title);
    header.appendChild(badge);

    var track = document.createElement("div");
    track.className = "psh-bar-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "Password strength");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", "0");

    var fill = document.createElement("div");
    fill.className = "psh-bar-fill";
    track.appendChild(fill);

    var list = document.createElement("ul");
    list.className = "psh-list";

    var itemRefs = [];
    for (var i = 0; i < CRITERIA.length; i++) {
      var item = document.createElement("li");
      item.className = "psh-item";

      var icon = document.createElement("span");
      icon.className = "psh-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "\u25CB";

      var text = document.createElement("span");
      text.textContent = CRITERIA[i].label;

      item.appendChild(icon);
      item.appendChild(text);
      list.appendChild(item);

      itemRefs.push({
        criterion: CRITERIA[i],
        itemEl: item,
        iconEl: icon,
      });
    }

    var capsWarning = document.createElement("div");
    capsWarning.className = "psh-capslock";
    capsWarning.setAttribute("role", "alert");
    capsWarning.hidden = true;
    capsWarning.textContent = "Warning: Caps Lock is on.";

    card.appendChild(header);
    card.appendChild(track);
    card.appendChild(list);
    card.appendChild(capsWarning);

    if (primaryInput.parentNode) {
      primaryInput.parentNode.insertBefore(card, primaryInput.nextSibling);
    }

    function updateChecklist(password) {
      var strength = getStrength(password);
      badge.textContent = strength.label;
      badge.style.color = "var(" + strength.colorVar + ")";
      fill.style.width = strength.percent + "%";
      fill.style.backgroundColor = "var(" + strength.colorVar + ")";
      track.setAttribute("aria-valuenow", String(strength.percent));

      for (var k = 0; k < itemRefs.length; k++) {
        var ref = itemRefs[k];
        var met = ref.criterion.test(password);
        if (met) {
          ref.itemEl.classList.add("is-met");
          ref.iconEl.textContent = "\u2713";
        } else {
          ref.itemEl.classList.remove("is-met");
          ref.iconEl.textContent = "\u25CB";
        }
      }
    }

    function handleCapsLock(event) {
      if (event && typeof event.getModifierState === "function") {
        capsWarning.hidden = !event.getModifierState("CapsLock");
      }
    }

    primaryInput.addEventListener("input", function () {
      updateChecklist(primaryInput.value);
    });

    for (var m = 0; m < passwordInputs.length; m++) {
      passwordInputs[m].addEventListener("keydown", handleCapsLock);
      passwordInputs[m].addEventListener("keyup", handleCapsLock);
      passwordInputs[m].addEventListener("focus", handleCapsLock);
      passwordInputs[m].addEventListener("blur", function () {
        capsWarning.hidden = true;
      });
    }

    updateChecklist(primaryInput.value || "");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPasswordStrengthHelper);
  } else {
    initPasswordStrengthHelper();
  }
})();
