(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_parent_milestones";
  var STYLE_ID = "parentMilestoneNotesStyles";
  var CARD_ID = "pmnCard";
  var currentFilter = "all";

  function loadMilestones() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveMilestones(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function createId() {
    return (
      "pmn_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(helper);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" + CARD_ID + " {" +
      "  margin-top: 18px;" +
      "  max-width: 100%;" +
      "  width: 100%;" +
      "  box-sizing: border-box;" +
      "  background: var(--card, #ffffff);" +
      "  color: var(--text, #0f172a);" +
      "  border: 1px solid var(--border, #e2e8f0);" +
      "  border-radius: 18px;" +
      "  padding: 20px;" +
      "  box-shadow: 0 8px 26px rgba(15, 23, 42, 0.04);" +
      "  overflow-wrap: break-word;" +
      "}" +
      "#" + CARD_ID + " *, #" + CARD_ID + " *::before, #" + CARD_ID + " *::after {" +
      "  box-sizing: border-box;" +
      "  max-width: 100%;" +
      "}" +
      ".pmn-header {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  align-items: center;" +
      "  justify-content: space-between;" +
      "  gap: 12px;" +
      "  margin-bottom: 14px;" +
      "}" +
      ".pmn-title {" +
      "  margin: 0;" +
      "  font-size: 1.1rem;" +
      "  font-weight: 800;" +
      "  color: var(--text, #0f172a);" +
      "}" +
      ".pmn-subtitle {" +
      "  margin: 4px 0 0;" +
      "  font-size: 0.9rem;" +
      "  color: var(--muted, #475569);" +
      "  line-height: 1.5;" +
      "}" +
      ".pmn-form {" +
      "  display: grid;" +
      "  grid-template-columns: repeat(2, minmax(0, 1fr));" +
      "  gap: 12px;" +
      "  margin-bottom: 16px;" +
      "}" +
      ".pmn-field {" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  gap: 6px;" +
      "  min-width: 0;" +
      "}" +
      ".pmn-field-full {" +
      "  grid-column: 1 / -1;" +
      "}" +
      ".pmn-label {" +
      "  font-size: 0.85rem;" +
      "  font-weight: 700;" +
      "  color: var(--text, #0f172a);" +
      "}" +
      ".pmn-input, .pmn-textarea {" +
      "  width: 100%;" +
      "  max-width: 100%;" +
      "  padding: 10px 12px;" +
      "  border-radius: 10px;" +
      "  border: 1px solid var(--border, #cbd5e1);" +
      "  background: var(--bg, #f8fafc);" +
      "  color: var(--text, #0f172a);" +
      "  font: inherit;" +
      "  font-size: 0.92rem;" +
      "}" +
      ".pmn-input:focus-visible, .pmn-textarea:focus-visible, .pmn-btn:focus-visible {" +
      "  outline: 2px solid #4338ca;" +
      "  outline-offset: 2px;" +
      "}" +
      ".pmn-form-actions {" +
      "  grid-column: 1 / -1;" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  align-items: center;" +
      "  justify-content: space-between;" +
      "  gap: 10px;" +
      "}" +
      ".pmn-btn {" +
      "  display: inline-flex;" +
      "  align-items: center;" +
      "  justify-content: center;" +
      "  padding: 9px 14px;" +
      "  border-radius: 10px;" +
      "  border: 1px solid transparent;" +
      "  font: inherit;" +
      "  font-size: 0.88rem;" +
      "  font-weight: 700;" +
      "  cursor: pointer;" +
      "  transition: background-color 0.15s ease, border-color 0.15s ease;" +
      "}" +
      ".pmn-btn-primary {" +
      "  background: #4338ca;" +
      "  color: #ffffff;" +
      "}" +
      ".pmn-btn-primary:hover { background: #3730a3; }" +
      ".pmn-btn-secondary {" +
      "  background: #f8fafc;" +
      "  color: #0f172a;" +
      "  border-color: #cbd5e1;" +
      "}" +
      ".pmn-btn-secondary:hover { background: #e2e8f0; }" +
      ".pmn-btn-danger {" +
      "  background: #fef2f2;" +
      "  color: #991b1b;" +
      "  border-color: #fecaca;" +
      "}" +
      ".pmn-btn-danger:hover { background: #fee2e2; }" +
      ".pmn-toolbar {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  align-items: center;" +
      "  justify-content: space-between;" +
      "  gap: 10px;" +
      "  padding-top: 12px;" +
      "  border-top: 1px solid var(--border, #e2e8f0);" +
      "  margin-bottom: 12px;" +
      "}" +
      ".pmn-filters {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  gap: 8px;" +
      "}" +
      ".pmn-filter-btn {" +
      "  background: #f1f5f9;" +
      "  color: #0f172a;" +
      "  border: 1px solid #cbd5e1;" +
      "  padding: 7px 12px;" +
      "  border-radius: 999px;" +
      "  font-size: 0.85rem;" +
      "  font-weight: 700;" +
      "}" +
      ".pmn-filter-btn[aria-pressed='true'] {" +
      "  background: #312e81;" +
      "  color: #ffffff;" +
      "  border-color: #312e81;" +
      "}" +
      ".pmn-list {" +
      "  list-style: none;" +
      "  margin: 0;" +
      "  padding: 0;" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  gap: 10px;" +
      "}" +
      ".pmn-item {" +
      "  border: 1px solid var(--border, #e2e8f0);" +
      "  border-radius: 12px;" +
      "  padding: 14px;" +
      "  background: var(--bg, #f8fafc);" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  gap: 8px;" +
      "}" +
      ".pmn-item-top {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  align-items: center;" +
      "  justify-content: space-between;" +
      "  gap: 8px;" +
      "}" +
      ".pmn-item-title {" +
      "  margin: 0;" +
      "  font-size: 0.98rem;" +
      "  font-weight: 700;" +
      "  color: var(--text, #0f172a);" +
      "}" +
      ".pmn-item.is-completed .pmn-item-title {" +
      "  text-decoration: line-through;" +
      "}" +
      ".pmn-badge {" +
      "  display: inline-block;" +
      "  padding: 3px 10px;" +
      "  border-radius: 999px;" +
      "  font-size: 0.78rem;" +
      "  font-weight: 700;" +
      "}" +
      ".pmn-badge-active {" +
      "  background: #e0e7ff;" +
      "  color: #3730a3;" +
      "}" +
      ".pmn-badge-completed {" +
      "  background: #dcfce7;" +
      "  color: #166534;" +
      "}" +
      ".pmn-item-meta {" +
      "  font-size: 0.84rem;" +
      "  color: var(--muted, #475569);" +
      "}" +
      ".pmn-item-note {" +
      "  margin: 0;" +
      "  font-size: 0.92rem;" +
      "  line-height: 1.5;" +
      "  color: var(--text, #0f172a);" +
      "  white-space: pre-wrap;" +
      "}" +
      ".pmn-item-actions {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  gap: 8px;" +
      "  margin-top: 4px;" +
      "}" +
      ".pmn-empty {" +
      "  margin: 0;" +
      "  padding: 14px;" +
      "  border-radius: 12px;" +
      "  border: 1px dashed var(--border, #cbd5e1);" +
      "  color: var(--muted, #475569);" +
      "  font-size: 0.9rem;" +
      "  text-align: center;" +
      "}" +
      ".pmn-feedback {" +
      "  min-height: 1.25em;" +
      "  margin-top: 10px;" +
      "  font-size: 0.86rem;" +
      "  font-weight: 600;" +
      "  color: #3730a3;" +
      "}" +
      "html.dark #" + CARD_ID + ", body.dark #" + CARD_ID + " {" +
      "  background: #111827;" +
      "  color: #f1f5f9;" +
      "  border-color: #1f2937;" +
      "  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-title, body.dark #" + CARD_ID + " .pmn-title," +
      "html.dark #" + CARD_ID + " .pmn-label, body.dark #" + CARD_ID + " .pmn-label," +
      "html.dark #" + CARD_ID + " .pmn-item-title, body.dark #" + CARD_ID + " .pmn-item-title," +
      "html.dark #" + CARD_ID + " .pmn-item-note, body.dark #" + CARD_ID + " .pmn-item-note {" +
      "  color: #f1f5f9;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-subtitle, body.dark #" + CARD_ID + " .pmn-subtitle," +
      "html.dark #" + CARD_ID + " .pmn-item-meta, body.dark #" + CARD_ID + " .pmn-item-meta," +
      "html.dark #" + CARD_ID + " .pmn-empty, body.dark #" + CARD_ID + " .pmn-empty {" +
      "  color: #94a3b8;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-input, body.dark #" + CARD_ID + " .pmn-input," +
      "html.dark #" + CARD_ID + " .pmn-textarea, body.dark #" + CARD_ID + " .pmn-textarea {" +
      "  background: #1e293b;" +
      "  color: #f1f5f9;" +
      "  border-color: #334155;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-item, body.dark #" + CARD_ID + " .pmn-item {" +
      "  background: #0f172a;" +
      "  border-color: #1f2937;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-toolbar, body.dark #" + CARD_ID + " .pmn-toolbar {" +
      "  border-top-color: #1f2937;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-btn-primary, body.dark #" + CARD_ID + " .pmn-btn-primary {" +
      "  background: #4f46e5;" +
      "  color: #ffffff;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-btn-primary:hover, body.dark #" + CARD_ID + " .pmn-btn-primary:hover {" +
      "  background: #4338ca;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-btn-secondary, body.dark #" + CARD_ID + " .pmn-btn-secondary," +
      "html.dark #" + CARD_ID + " .pmn-filter-btn, body.dark #" + CARD_ID + " .pmn-filter-btn {" +
      "  background: #1e293b;" +
      "  color: #f1f5f9;" +
      "  border-color: #475569;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-filter-btn[aria-pressed='true'], body.dark #" + CARD_ID + " .pmn-filter-btn[aria-pressed='true'] {" +
      "  background: #38bdf8;" +
      "  color: #0f172a;" +
      "  border-color: #38bdf8;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-btn-danger, body.dark #" + CARD_ID + " .pmn-btn-danger {" +
      "  background: #7f1d1d;" +
      "  color: #fecaca;" +
      "  border-color: #991b1b;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-badge-active, body.dark #" + CARD_ID + " .pmn-badge-active {" +
      "  background: #1e1b4b;" +
      "  color: #c7d2fe;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-badge-completed, body.dark #" + CARD_ID + " .pmn-badge-completed {" +
      "  background: #064e3b;" +
      "  color: #a7f3d0;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-feedback, body.dark #" + CARD_ID + " .pmn-feedback {" +
      "  color: #93c5fd;" +
      "}" +
      "html.dark #" + CARD_ID + " .pmn-input:focus-visible, body.dark #" + CARD_ID + " .pmn-input:focus-visible," +
      "html.dark #" + CARD_ID + " .pmn-textarea:focus-visible, body.dark #" + CARD_ID + " .pmn-textarea:focus-visible," +
      "html.dark #" + CARD_ID + " .pmn-btn:focus-visible, body.dark #" + CARD_ID + " .pmn-btn:focus-visible {" +
      "  outline-color: #38bdf8;" +
      "}" +
      "@media (max-width: 640px) {" +
      "  #" + CARD_ID + " { padding: 14px; }" +
      "  .pmn-form { grid-template-columns: 1fr; }" +
      "}";
    document.head.appendChild(style);
  }

  function formatNotesForCopy(items) {
    if (!items.length) {
      return "Parent Milestones & Encouragement Notes: No notes recorded yet.";
    }
    return items
      .map(function (item, idx) {
        var status = item.completed ? "Completed" : "Active";
        var dateLabel = item.targetDate ? "Target: " + item.targetDate : "No target date";
        var noteLine = item.note ? "\n   Note: " + item.note : "";
        return (idx + 1) + ". [" + status + "] " + item.title + " (" + dateLabel + ")" + noteLine;
      })
      .join("\n\n");
  }

  function setFeedback(el, message) {
    if (el) {
      el.textContent = message;
    }
  }

  function renderList(listEl, emptyEl, feedbackEl) {
    var allItems = loadMilestones();
    var filtered = allItems.filter(function (item) {
      if (currentFilter === "active") return !item.completed;
      if (currentFilter === "completed") return Boolean(item.completed);
      return true;
    });

    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      emptyEl.textContent =
        allItems.length === 0
          ? "No milestones saved yet. Add a milestone and encouragement note above."
          : "No milestones match the selected filter.";
      return;
    }

    emptyEl.hidden = true;

    filtered.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "pmn-item" + (item.completed ? " is-completed" : "");

      var top = document.createElement("div");
      top.className = "pmn-item-top";

      var titleEl = document.createElement("h3");
      titleEl.className = "pmn-item-title";
      titleEl.textContent = item.title;

      var badge = document.createElement("span");
      badge.className = "pmn-badge " + (item.completed ? "pmn-badge-completed" : "pmn-badge-active");
      badge.textContent = item.completed ? "Completed" : "Active";

      top.appendChild(titleEl);
      top.appendChild(badge);
      li.appendChild(top);

      if (item.targetDate) {
        var meta = document.createElement("div");
        meta.className = "pmn-item-meta";
        meta.textContent = "Target Date: " + item.targetDate;
        li.appendChild(meta);
      }

      if (item.note) {
        var noteEl = document.createElement("p");
        noteEl.className = "pmn-item-note";
        noteEl.textContent = item.note;
        li.appendChild(noteEl);
      }

      var actions = document.createElement("div");
      actions.className = "pmn-item-actions";

      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "pmn-btn pmn-btn-secondary";
      toggleBtn.textContent = item.completed ? "Mark Active" : "Mark Completed";
      toggleBtn.addEventListener("click", function () {
        var updated = loadMilestones().map(function (entry) {
          if (entry.id === item.id) {
            return {
              id: entry.id,
              title: entry.title,
              targetDate: entry.targetDate,
              note: entry.note,
              completed: !entry.completed
            };
          }
          return entry;
        });
        saveMilestones(updated);
        renderList(listEl, emptyEl, feedbackEl);
        setFeedback(
          feedbackEl,
          item.completed ? "Milestone marked as active." : "Milestone marked as completed."
        );
      });

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "pmn-btn pmn-btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        var remaining = loadMilestones().filter(function (entry) {
          return entry.id !== item.id;
        });
        saveMilestones(remaining);
        renderList(listEl, emptyEl, feedbackEl);
        setFeedback(feedbackEl, "Milestone deleted.");
      });

      actions.appendChild(toggleBtn);
      actions.appendChild(deleteBtn);
      li.appendChild(actions);
      listEl.appendChild(li);
    });
  }

  function buildCard() {
    if (document.getElementById(CARD_ID)) return;
    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "card";
    card.setAttribute("aria-labelledby", "pmnHeading");

    var header = document.createElement("div");
    header.className = "pmn-header";

    var headerText = document.createElement("div");
    var heading = document.createElement("h2");
    heading.id = "pmnHeading";
    heading.className = "pmn-title";
    heading.textContent = "Parent Milestones & Encouragement Notes";

    var subtitle = document.createElement("p");
    subtitle.className = "pmn-subtitle";
    subtitle.textContent =
      "Set study milestones, track target dates, and save encouraging notes for your student.";

    headerText.appendChild(heading);
    headerText.appendChild(subtitle);
    header.appendChild(headerText);
    card.appendChild(header);

    var form = document.createElement("form");
    form.className = "pmn-form";

    var titleField = document.createElement("div");
    titleField.className = "pmn-field";
    var titleLabel = document.createElement("label");
    titleLabel.className = "pmn-label";
    titleLabel.setAttribute("for", "pmnTitleInput");
    titleLabel.textContent = "Milestone Title";
    var titleInput = document.createElement("input");
    titleInput.id = "pmnTitleInput";
    titleInput.type = "text";
    titleInput.className = "pmn-input";
    titleInput.placeholder = "e.g., Complete weekly math practice";
    titleInput.required = true;
    titleField.appendChild(titleLabel);
    titleField.appendChild(titleInput);

    var dateField = document.createElement("div");
    dateField.className = "pmn-field";
    var dateLabel = document.createElement("label");
    dateLabel.className = "pmn-label";
    dateLabel.setAttribute("for", "pmnDateInput");
    dateLabel.textContent = "Target Date";
    var dateInput = document.createElement("input");
    dateInput.id = "pmnDateInput";
    dateInput.type = "date";
    dateInput.className = "pmn-input";
    dateField.appendChild(dateLabel);
    dateField.appendChild(dateInput);

    var noteField = document.createElement("div");
    noteField.className = "pmn-field pmn-field-full";
    var noteLabel = document.createElement("label");
    noteLabel.className = "pmn-label";
    noteLabel.setAttribute("for", "pmnNoteInput");
    noteLabel.textContent = "Encouragement Note";
    var noteInput = document.createElement("textarea");
    noteInput.id = "pmnNoteInput";
    noteInput.rows = 3;
    noteInput.className = "pmn-textarea";
    noteInput.placeholder = "Write an encouraging message for your student...";
    noteField.appendChild(noteLabel);
    noteField.appendChild(noteInput);

    var formActions = document.createElement("div");
    formActions.className = "pmn-form-actions";
    var saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "pmn-btn pmn-btn-primary";
    saveBtn.textContent = "Save Milestone";
    formActions.appendChild(saveBtn);

    form.appendChild(titleField);
    form.appendChild(dateField);
    form.appendChild(noteField);
    form.appendChild(formActions);
    card.appendChild(form);

    var toolbar = document.createElement("div");
    toolbar.className = "pmn-toolbar";

    var filters = document.createElement("div");
    filters.className = "pmn-filters";
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "Filter milestones by status");

    var filterDefs = [
      { key: "all", label: "All" },
      { key: "active", label: "Active" },
      { key: "completed", label: "Completed" }
    ];
    var filterButtons = [];

    var listEl = document.createElement("ul");
    listEl.className = "pmn-list";
    listEl.id = "pmnList";

    var emptyEl = document.createElement("p");
    emptyEl.className = "pmn-empty";
    emptyEl.id = "pmnEmpty";

    var feedbackEl = document.createElement("div");
    feedbackEl.className = "pmn-feedback";
    feedbackEl.id = "pmnFeedback";
    feedbackEl.setAttribute("role", "status");
    feedbackEl.setAttribute("aria-live", "polite");

    filterDefs.forEach(function (def) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pmn-btn pmn-filter-btn";
      btn.textContent = def.label;
      btn.setAttribute("aria-pressed", currentFilter === def.key ? "true" : "false");
      btn.addEventListener("click", function () {
        currentFilter = def.key;
        filterButtons.forEach(function (otherBtn, idx) {
          otherBtn.setAttribute(
            "aria-pressed",
            filterDefs[idx].key === currentFilter ? "true" : "false"
          );
        });
        renderList(listEl, emptyEl, feedbackEl);
      });
      filterButtons.push(btn);
      filters.appendChild(btn);
    });

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "pmn-btn pmn-btn-secondary";
    copyBtn.textContent = "Copy Notes";
    copyBtn.addEventListener("click", function () {
      var items = loadMilestones().filter(function (item) {
        if (currentFilter === "active") return !item.completed;
        if (currentFilter === "completed") return Boolean(item.completed);
        return true;
      });
      var text = formatNotesForCopy(items);
      copyToClipboard(text)
        .then(function () {
          setFeedback(feedbackEl, "Milestone notes copied to clipboard.");
        })
        .catch(function () {
          setFeedback(feedbackEl, "Unable to copy notes. Please try again.");
        });
    });

    toolbar.appendChild(filters);
    toolbar.appendChild(copyBtn);
    card.appendChild(toolbar);
    card.appendChild(listEl);
    card.appendChild(emptyEl);
    card.appendChild(feedbackEl);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var title = titleInput.value.trim();
      if (!title) {
        setFeedback(feedbackEl, "Please enter a milestone title.");
        titleInput.focus();
        return;
      }
      var items = loadMilestones();
      items.unshift({
        id: createId(),
        title: title,
        targetDate: dateInput.value || "",
        note: noteInput.value.trim(),
        completed: false
      });
      saveMilestones(items);
      form.reset();
      renderList(listEl, emptyEl, feedbackEl);
      setFeedback(feedbackEl, "Milestone saved.");
    });

    var main = document.querySelector("main") || document.body;
    main.appendChild(card);
    renderList(listEl, emptyEl, feedbackEl);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildCard);
  } else {
    buildCard();
  }
})();
