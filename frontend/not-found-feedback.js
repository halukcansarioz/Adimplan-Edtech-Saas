(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_404_reports";
  var CARD_ID = "adimplan-not-found-feedback";
  var STYLE_ID = "adimplan-not-found-feedback-style";
  var MAX_NOTES = 5;

  function loadReports() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.slice(0, MAX_NOTES);
    } catch (e) {
      return [];
    }
  }

  function saveReports(reports) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports.slice(0, MAX_NOTES)));
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + ", #" + CARD_ID + " *{box-sizing:border-box;}",
      "#" +
        CARD_ID +
        "{max-width:100%;width:100%;margin-top:24px;padding:20px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a;text-align:left;overflow-wrap:anywhere;}",
      ".nff-title{margin:0 0 6px;font-size:1.125rem;font-weight:700;color:#0f172a;}",
      ".nff-path{margin:0 0 14px;font-size:0.875rem;color:#334155;word-break:break-word;}",
      ".nff-path-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:#e2e8f0;color:#0f172a;padding:2px 6px;border-radius:6px;}",
      ".nff-field{display:flex;flex-direction:column;gap:6px;margin-bottom:12px;}",
      ".nff-label{font-size:0.875rem;font-weight:600;color:#0f172a;}",
      ".nff-input{width:100%;max-width:100%;padding:10px 12px;border:1px solid #64748b;border-radius:10px;background:#ffffff;color:#0f172a;font-size:0.95rem;font-family:inherit;}",
      ".nff-input:focus{outline:3px solid #4338ca;outline-offset:1px;border-color:#4338ca;}",
      ".nff-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;}",
      ".nff-btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;font-size:0.875rem;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid transparent;min-height:42px;}",
      ".nff-btn-primary{background:#4338ca;color:#ffffff;}",
      ".nff-btn-primary:hover{background:#3730a3;}",
      ".nff-btn-secondary{background:#ffffff;color:#0f172a;border-color:#64748b;}",
      ".nff-btn-secondary:hover{background:#e2e8f0;}",
      ".nff-btn:focus{outline:3px solid #4338ca;outline-offset:2px;}",
      ".nff-status{min-height:1.2em;font-size:0.875rem;font-weight:600;color:#0f172a;margin-bottom:10px;}",
      ".nff-list-title{margin:0 0 8px;font-size:0.875rem;font-weight:700;color:#0f172a;}",
      ".nff-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;}",
      ".nff-item{padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #cbd5e1;font-size:0.875rem;color:#0f172a;}",
      ".nff-item-meta{font-size:0.75rem;color:#475569;margin-bottom:4px;word-break:break-word;}",
      ".nff-empty{font-size:0.875rem;color:#475569;margin:0;}",
      "@media (max-width:480px){#" + CARD_ID + "{padding:14px;}.nff-btn{width:100%;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function mountWidget() {
    if (document.getElementById(CARD_ID)) return;
    var host = document.querySelector("main") || document.body;
    if (!host) return;

    injectStyles();
    var currentPath = (window.location && window.location.pathname) || "/";
    var reports = loadReports();

    var section = document.createElement("section");
    section.id = CARD_ID;
    section.setAttribute("aria-labelledby", "nff-heading");

    var heading = document.createElement("h2");
    heading.id = "nff-heading";
    heading.className = "nff-title";
    heading.textContent = "Report Missing Page";

    var pathLine = document.createElement("p");
    pathLine.className = "nff-path";
    var pathPrefix = document.createTextNode("Requested path: ");
    var pathCode = document.createElement("code");
    pathCode.className = "nff-path-code";
    pathCode.textContent = currentPath;
    pathLine.appendChild(pathPrefix);
    pathLine.appendChild(pathCode);

    var field = document.createElement("div");
    field.className = "nff-field";

    var label = document.createElement("label");
    label.className = "nff-label";
    label.setAttribute("for", "nff-note-input");
    label.textContent = "What were you looking for?";

    var noteInput = document.createElement("input");
    noteInput.id = "nff-note-input";
    noteInput.className = "nff-input";
    noteInput.type = "text";
    noteInput.maxLength = 200;
    noteInput.placeholder = "Describe the page or link you expected to find...";

    field.appendChild(label);
    field.appendChild(noteInput);

    var actions = document.createElement("div");
    actions.className = "nff-actions";

    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "nff-btn nff-btn-primary";
    saveBtn.textContent = "Save Note";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "nff-btn nff-btn-secondary";
    copyBtn.textContent = "Copy Report";

    var homeLink = document.createElement("a");
    homeLink.href = "/";
    homeLink.className = "nff-btn nff-btn-secondary";
    homeLink.textContent = "Back to Home";

    var toolsLink = document.createElement("a");
    toolsLink.href = "/app.html";
    toolsLink.className = "nff-btn nff-btn-secondary";
    toolsLink.textContent = "Explore Tools";

    actions.appendChild(saveBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(homeLink);
    actions.appendChild(toolsLink);

    var status = document.createElement("div");
    status.className = "nff-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    var listTitle = document.createElement("h3");
    listTitle.className = "nff-list-title";
    listTitle.textContent = "Recent Notes (Last 5)";

    var listContainer = document.createElement("div");

    section.appendChild(heading);
    section.appendChild(pathLine);
    section.appendChild(field);
    section.appendChild(actions);
    section.appendChild(status);
    section.appendChild(listTitle);
    section.appendChild(listContainer);

    function renderReports() {
      while (listContainer.firstChild) {
        listContainer.removeChild(listContainer.firstChild);
      }
      if (!reports.length) {
        var empty = document.createElement("p");
        empty.className = "nff-empty";
        empty.textContent = "No notes saved yet.";
        listContainer.appendChild(empty);
        return;
      }
      var ul = document.createElement("ul");
      ul.className = "nff-list";
      reports.slice(0, MAX_NOTES).forEach(function (entry) {
        var li = document.createElement("li");
        li.className = "nff-item";

        var meta = document.createElement("div");
        meta.className = "nff-item-meta";
        meta.textContent =
          (entry.path || "/") +
          (entry.createdAt ? " · " + String(entry.createdAt).slice(0, 10) : "");

        var text = document.createElement("div");
        text.textContent = entry.note || "";

        li.appendChild(meta);
        li.appendChild(text);
        ul.appendChild(li);
      });
      listContainer.appendChild(ul);
    }

    saveBtn.addEventListener("click", function () {
      var note = noteInput.value.trim();
      if (!note) {
        status.textContent = "Please enter a brief note before saving.";
        noteInput.focus();
        return;
      }
      reports.unshift({
        path: currentPath,
        note: note,
        createdAt: new Date().toISOString()
      });
      reports = reports.slice(0, MAX_NOTES);
      saveReports(reports);
      noteInput.value = "";
      status.textContent = "Note saved.";
      renderReports();
    });

    copyBtn.addEventListener("click", function () {
      var draftNote = noteInput.value.trim();
      var latestNote = reports.length ? reports[0].note : "";
      var summary = [
        "Missing Page Report",
        "Path: " + currentPath,
        "Note: " + (draftNote || latestNote || "No note provided")
      ].join("\n");

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            status.textContent = "Report copied to clipboard.";
          })
          .catch(function () {
            status.textContent = "Unable to copy report.";
          });
      } else {
        status.textContent = "Clipboard is unavailable.";
      }
    });

    renderReports();
    host.appendChild(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
