(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_student_reflections";
  var CARD_ID = "adimplan-student-exam-reflection";
  var STYLE_ID = "adimplan-student-exam-reflection-style";
  var CATEGORIES = [
    "Concept Gap",
    "Careless Error",
    "Time Management",
    "Misread Question",
    "Formula / Calculation",
    "Other"
  ];

  function loadReflections() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveReflections(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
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
        "{max-width:100%;width:100%;margin:20px auto;padding:20px;border-radius:16px;background:var(--ap-surface,#ffffff);border:1px solid var(--ap-border,#cbd5e1);color:var(--ap-ink,#0f172a);font-family:inherit;box-shadow:0 6px 20px -10px rgba(15,23,42,0.12);overflow-wrap:anywhere;}",
      ".ser-header{margin-bottom:14px;}",
      ".ser-title{margin:0 0 4px;font-size:1.25rem;font-weight:700;color:var(--ap-ink,#0f172a);}",
      ".ser-subtitle{margin:0;font-size:0.9rem;color:var(--ap-muted,#334155);line-height:1.45;}",
      ".ser-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:14px;}",
      ".ser-field{display:flex;flex-direction:column;gap:6px;min-width:0;}",
      ".ser-label{font-size:0.875rem;font-weight:600;color:var(--ap-ink,#0f172a);}",
      ".ser-input,.ser-select{width:100%;max-width:100%;padding:10px 12px;border:1px solid #64748b;border-radius:10px;background:#ffffff;color:#0f172a;font-size:0.95rem;font-family:inherit;}",
      ".ser-input:focus,.ser-select:focus{outline:3px solid #0d7a5f;outline-offset:1px;border-color:#0d7a5f;}",
      ".ser-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px;}",
      ".ser-btn{padding:10px 14px;border-radius:10px;font-size:0.875rem;font-weight:600;cursor:pointer;border:1px solid transparent;min-height:42px;}",
      ".ser-btn-primary{background:#065f46;color:#ffffff;}",
      ".ser-btn-primary:hover{background:#064e3b;}",
      ".ser-btn-secondary{background:#f1f5f9;color:#0f172a;border-color:#64748b;}",
      ".ser-btn-secondary:hover{background:#e2e8f0;}",
      ".ser-btn-danger{background:#b91c1c;color:#ffffff;padding:6px 12px;min-height:36px;font-size:0.8125rem;}",
      ".ser-btn-danger:hover{background:#991b1b;}",
      ".ser-btn:focus{outline:3px solid #0d7a5f;outline-offset:2px;}",
      ".ser-status{font-size:0.875rem;font-weight:600;color:var(--ap-ink,#0f172a);}",
      ".ser-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;}",
      ".ser-item{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a;}",
      ".ser-item-body{min-width:0;flex:1;}",
      ".ser-item-title{font-weight:700;font-size:0.95rem;color:#0f172a;margin-bottom:4px;}",
      ".ser-item-meta{font-size:0.8125rem;font-weight:600;color:#065f46;margin-bottom:4px;}",
      ".ser-item-fix{font-size:0.875rem;color:#334155;}",
      ".ser-empty{margin:0;font-size:0.875rem;color:#475569;}","html.dark .ser-empty,body.dark .ser-empty,[data-theme=\"dark\"] .ser-empty,[data-theme='dark'] .ser-empty{color:#cbd5e1;}",
      "@media (max-width:768px){.ser-form{grid-template-columns:1fr;}}",
      "@media (max-width:480px){#" +
        CARD_ID +
        "{padding:14px;}.ser-item{flex-direction:column;align-items:stretch;}.ser-btn{width:100%;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function buildCsv(items) {
    var rows = [["Exam Name", "Mistake Category", "One Fix", "Date"]];
    items.forEach(function (item) {
      rows.push([
        escapeCsvCell(item.examName),
        escapeCsvCell(item.category),
        escapeCsvCell(item.oneFix),
        escapeCsvCell(item.createdAt ? String(item.createdAt).slice(0, 10) : "")
      ]);
    });
    return rows
      .map(function (row) {
        return row.join(",");
      })
      .join("\n");
  }

  function buildCopyText(items) {
    if (!items.length) return "No exam reflections logged yet.";
    return items
      .map(function (item, idx) {
        return (
          idx +
          1 +
          ". " +
          item.examName +
          " [" +
          item.category +
          "] - One Fix: " +
          item.oneFix
        );
      })
      .join("\n");
  }

  function mountWidget() {
    if (document.getElementById(CARD_ID)) return;
    var host = document.querySelector("main") || document.body;
    if (!host) return;

    injectStyles();
    var reflections = loadReflections();

    var section = document.createElement("section");
    section.id = CARD_ID;
    section.setAttribute("aria-labelledby", "ser-heading");

    var header = document.createElement("div");
    header.className = "ser-header";

    var heading = document.createElement("h2");
    heading.id = "ser-heading";
    heading.className = "ser-title";
    heading.textContent = "Post-Exam Reflection & Mistake Log";

    var subtitle = document.createElement("p");
    subtitle.className = "ser-subtitle";
    subtitle.textContent =
      "Log each exam mistake pattern with one concrete fix to improve your next attempt.";

    header.appendChild(heading);
    header.appendChild(subtitle);
    section.appendChild(header);

    var form = document.createElement("form");
    form.className = "ser-form";

    var examField = document.createElement("div");
    examField.className = "ser-field";
    var examLabel = document.createElement("label");
    examLabel.className = "ser-label";
    examLabel.setAttribute("for", "ser-exam-name");
    examLabel.textContent = "Exam Name";
    var examInput = document.createElement("input");
    examInput.id = "ser-exam-name";
    examInput.className = "ser-input";
    examInput.type = "text";
    examInput.maxLength = 100;
    examInput.placeholder = "e.g. Math Mock #4";
    examField.appendChild(examLabel);
    examField.appendChild(examInput);

    var catField = document.createElement("div");
    catField.className = "ser-field";
    var catLabel = document.createElement("label");
    catLabel.className = "ser-label";
    catLabel.setAttribute("for", "ser-mistake-category");
    catLabel.textContent = "Mistake Category";
    var catSelect = document.createElement("select");
    catSelect.id = "ser-mistake-category";
    catSelect.className = "ser-select";
    CATEGORIES.forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      catSelect.appendChild(opt);
    });
    catField.appendChild(catLabel);
    catField.appendChild(catSelect);

    var fixField = document.createElement("div");
    fixField.className = "ser-field";
    var fixLabel = document.createElement("label");
    fixLabel.className = "ser-label";
    fixLabel.setAttribute("for", "ser-one-fix");
    fixLabel.textContent = "One Fix";
    var fixInput = document.createElement("input");
    fixInput.id = "ser-one-fix";
    fixInput.className = "ser-input";
    fixInput.type = "text";
    fixInput.maxLength = 180;
    fixInput.placeholder = "e.g. Check units before final step";
    fixField.appendChild(fixLabel);
    fixField.appendChild(fixInput);

    form.appendChild(examField);
    form.appendChild(catField);
    form.appendChild(fixField);
    section.appendChild(form);

    var actions = document.createElement("div");
    actions.className = "ser-actions";

    var addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "ser-btn ser-btn-primary";
    addBtn.textContent = "Save Reflection";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ser-btn ser-btn-secondary";
    copyBtn.textContent = "Copy Reflections";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "ser-btn ser-btn-secondary";
    exportBtn.textContent = "Export CSV";

    var status = document.createElement("span");
    status.className = "ser-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    actions.appendChild(addBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(status);
    section.appendChild(actions);

    var listHost = document.createElement("div");
    section.appendChild(listHost);

    function renderList() {
      while (listHost.firstChild) {
        listHost.removeChild(listHost.firstChild);
      }
      if (!reflections.length) {
        var empty = document.createElement("p");
        empty.className = "ser-empty";
        empty.textContent = "No reflections logged yet.";
        listHost.appendChild(empty);
        return;
      }

      var ul = document.createElement("ul");
      ul.className = "ser-list";

      reflections.forEach(function (entry, index) {
        var li = document.createElement("li");
        li.className = "ser-item";

        var body = document.createElement("div");
        body.className = "ser-item-body";

        var title = document.createElement("div");
        title.className = "ser-item-title";
        title.textContent = entry.examName;

        var meta = document.createElement("div");
        meta.className = "ser-item-meta";
        meta.textContent =
          entry.category +
          (entry.createdAt ? " · " + String(entry.createdAt).slice(0, 10) : "");

        var fix = document.createElement("div");
        fix.className = "ser-item-fix";
        fix.textContent = "One Fix: " + entry.oneFix;

        body.appendChild(title);
        body.appendChild(meta);
        body.appendChild(fix);

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "ser-btn ser-btn-danger";
        delBtn.textContent = "Delete";
        delBtn.setAttribute("aria-label", "Delete reflection for " + entry.examName);
        delBtn.addEventListener("click", function () {
          reflections.splice(index, 1);
          saveReflections(reflections);
          status.textContent = "Reflection deleted.";
          renderList();
        });

        li.appendChild(body);
        li.appendChild(delBtn);
        ul.appendChild(li);
      });

      listHost.appendChild(ul);
    }

    function addReflection() {
      var examName = examInput.value.trim();
      var category = catSelect.value;
      var oneFix = fixInput.value.trim();

      if (!examName) {
        status.textContent = "Please enter an Exam Name.";
        examInput.focus();
        return;
      }
      if (!oneFix) {
        status.textContent = "Please enter One Fix.";
        fixInput.focus();
        return;
      }

      reflections.unshift({
        examName: examName,
        category: category,
        oneFix: oneFix,
        createdAt: new Date().toISOString()
      });
      saveReflections(reflections);
      examInput.value = "";
      fixInput.value = "";
      status.textContent = "Reflection saved.";
      renderList();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      addReflection();
    });

    addBtn.addEventListener("click", addReflection);

    copyBtn.addEventListener("click", function () {
      var text = buildCopyText(reflections);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            status.textContent = "Reflections copied to clipboard.";
          })
          .catch(function () {
            status.textContent = "Unable to copy reflections.";
          });
      } else {
        status.textContent = "Clipboard is unavailable.";
      }
    });

    exportBtn.addEventListener("click", function () {
      if (!reflections.length) {
        status.textContent = "Add at least one reflection before exporting.";
        return;
      }
      var csv = buildCsv(reflections);
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "student-reflections.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      status.textContent = "CSV exported.";
    });

    renderList();
    host.appendChild(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
