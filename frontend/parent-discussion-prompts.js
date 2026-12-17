(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_parent_prompts";

  var TOPICS = [
    {
      id: "encourage-effort",
      label: "Encourage Effort",
      prompts: [
        function (name) {
          return (
            "I noticed how consistently " +
            name +
            " worked through the weekly study plan. Which subject felt most rewarding to practice?"
          );
        },
        function (name) {
          return (
            "What study habit helped " +
            name +
            " stay focused during harder sessions this week?"
          );
        },
        function (name) {
          return (
            "How can we celebrate " +
            name +
            "'s progress this weekend so next week starts with positive momentum?"
          );
        },
      ],
    },
    {
      id: "discuss-missed-targets",
      label: "Discuss Missed Targets",
      prompts: [
        function (name) {
          return (
            "Looking at the topics " +
            name +
            " could not finish this week, what felt most challenging or time-consuming?"
          );
        },
        function (name) {
          return (
            "Did " +
            name +
            " run into unclear concepts, fatigue, or scheduling conflicts on those missed targets?"
          );
        },
        function (name) {
          return (
            "What small adjustment at home would make it easier for " +
            name +
            " to catch up without feeling overwhelmed?"
          );
        },
      ],
    },
    {
      id: "plan-next-week",
      label: "Plan Next Week",
      prompts: [
        function (name) {
          return (
            "Which two priority subjects should " +
            name +
            " tackle first when energy is highest next week?"
          );
        },
        function (name) {
          return (
            "What realistic daily study window works best for " +
            name +
            " alongside school and rest?"
          );
        },
        function (name) {
          return (
            "How should we schedule short breaks and a mid-week check-in to keep " +
            name +
            " on track?"
          );
        },
      ],
    },
    {
      id: "pre-exam-calmness",
      label: "Pre-Exam Calmness",
      prompts: [
        function (name) {
          return (
            "How is " +
            name +
            " feeling about upcoming mock exams, and which topic would bring the most peace of mind to review?"
          );
        },
        function (name) {
          return (
            "What evening wind-down routine helps " +
            name +
            " get restful sleep before a test day?"
          );
        },
        function (name) {
          return (
            "If " +
            name +
            " encounters a tough question during the exam, what calming reset strategy can we practice beforehand?"
          );
        },
      ],
    },
  ];

  function loadCustomPrompts() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(function (item) {
          return typeof item === "string" && item.trim().length > 0;
        });
      }
      return [];
    } catch (_err) {
      return [];
    }
  }

  function saveCustomPrompts(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById("adimplan-pdp-styles")) return;
    var style = document.createElement("style");
    style.id = "adimplan-pdp-styles";
    style.textContent = [
      ".pdp-card, .pdp-card *, .pdp-card *::before, .pdp-card *::after {",
      "  box-sizing: border-box;",
      "}",
      ".pdp-card {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  margin-top: 1.5rem;",
      "  padding: 1.25rem;",
      "  border-radius: var(--ap-radius-lg, 1rem);",
      "  background-color: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.08));",
      "  font-family: var(--ap-font-sans, 'Inter', sans-serif);",
      "}",
      ".pdp-header {",
      "  margin-bottom: 1rem;",
      "}",
      ".pdp-title {",
      "  margin: 0 0 0.25rem 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  line-height: 1.35;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".pdp-subtitle {",
      "  margin: 0;",
      "  font-size: 0.875rem;",
      "  line-height: 1.45;",
      "  color: var(--ap-muted, #5b6472);",
      "}",
      ".pdp-controls {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 0.875rem;",
      "  margin-bottom: 1rem;",
      "}",
      ".pdp-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 0.375rem;",
      "  min-width: 0;",
      "}",
      ".pdp-label {",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".pdp-input {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  min-width: 0;",
      "  padding: 0.5625rem 0.75rem;",
      "  border-radius: var(--ap-radius-sm, 0.5rem);",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background-color: var(--ap-surface-2, #f8fafc);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.875rem;",
      "  line-height: 1.4;",
      "}",
      ".pdp-input:focus {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 1px;",
      "}",
      ".pdp-topics {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 0.5rem;",
      "  max-width: 100%;",
      "}",
      ".pdp-topic-btn {",
      "  padding: 0.45rem 0.85rem;",
      "  border-radius: 9999px;",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background-color: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  line-height: 1.3;",
      "  cursor: pointer;",
      "  max-width: 100%;",
      "  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".pdp-topic-btn:hover {",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".pdp-topic-btn[aria-pressed='true'] {",
      "  background-color: var(--ap-brand-hover, #065f46);",
      "  border-color: var(--ap-brand-hover, #065f46);",
      "  color: #ffffff;",
      "}",
      ".pdp-prompts-list {",
      "  list-style: none;",
      "  margin: 0 0 1rem 0;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 0.625rem;",
      "}",
      ".pdp-prompt-item {",
      "  display: flex;",
      "  align-items: flex-start;",
      "  justify-content: space-between;",
      "  gap: 0.75rem;",
      "  padding: 0.75rem 0.875rem;",
      "  border-radius: var(--ap-radius-md, 0.75rem);",
      "  background-color: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  min-width: 0;",
      "}",
      ".pdp-prompt-text {",
      "  margin: 0;",
      "  font-size: 0.875rem;",
      "  line-height: 1.5;",
      "  color: var(--ap-ink, #1f2937);",
      "  overflow-wrap: anywhere;",
      "  flex: 1 1 auto;",
      "  min-width: 0;",
      "}",
      ".pdp-remove-btn {",
      "  flex-shrink: 0;",
      "  padding: 0.25rem 0.55rem;",
      "  border-radius: 0.375rem;",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background-color: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.75rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "}",
      ".pdp-custom-form {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 0.5rem;",
      "  margin-bottom: 1rem;",
      "  max-width: 100%;",
      "}",
      ".pdp-custom-input-wrap {",
      "  flex: 1 1 220px;",
      "  min-width: 0;",
      "}",
      ".pdp-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 0.625rem;",
      "  max-width: 100%;",
      "}",
      ".pdp-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 0.5625rem 1rem;",
      "  border-radius: var(--ap-radius-sm, 0.5rem);",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  line-height: 1.25;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  text-decoration: none;",
      "  max-width: 100%;",
      "}",
      ".pdp-btn-primary {",
      "  background-color: var(--ap-brand-hover, #065f46);",
      "  color: #ffffff;",
      "}",
      ".pdp-btn-primary:hover {",
      "  background-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".pdp-btn-secondary {",
      "  background-color: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border-color: var(--ap-border, #cbd5e1);",
      "}",
      ".pdp-btn-whatsapp {",
      "  background-color: #166534;",
      "  color: #ffffff;",
      "}",
      ".pdp-btn-whatsapp:hover {",
      "  background-color: #15803d;",
      "}",
      ".pdp-status {",
      "  margin: 0.625rem 0 0 0;",
      "  min-height: 1.25rem;",
      "  font-size: 0.8125rem;",
      "  font-weight: 500;",
      "  color: var(--ap-muted, #5b6472);",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function initParentDiscussionPrompts() {
    if (document.getElementById("parent-discussion-prompts-card")) return;

    injectStyles();

    var selectedTopicId = TOPICS[0].id;
    var customPrompts = loadCustomPrompts();

    var section = document.createElement("section");
    section.id = "parent-discussion-prompts-card";
    section.className = "pdp-card no-print";

    var header = document.createElement("div");
    header.className = "pdp-header";

    var title = document.createElement("h2");
    title.className = "pdp-title";
    title.textContent = "Parent Check-In & Discussion Prompts";

    var subtitle = document.createElement("p");
    subtitle.className = "pdp-subtitle";
    subtitle.textContent =
      "Choose a conversation focus to generate supportive check-in questions for your child.";

    header.appendChild(title);
    header.appendChild(subtitle);
    section.appendChild(header);

    var controls = document.createElement("div");
    controls.className = "pdp-controls";

    var nameField = document.createElement("div");
    nameField.className = "pdp-field";

    var nameLabel = document.createElement("label");
    nameLabel.className = "pdp-label";
    nameLabel.setAttribute("for", "pdp-student-name");
    nameLabel.textContent = "Student Name (Optional)";

    var nameInput = document.createElement("input");
    nameInput.id = "pdp-student-name";
    nameInput.type = "text";
    nameInput.className = "pdp-input";
    nameInput.placeholder = "Enter student name";

    var reportNameInput = document.getElementById("inputStudent");
    if (reportNameInput && reportNameInput.value && reportNameInput.value.trim()) {
      nameInput.value = reportNameInput.value.trim();
    }

    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    controls.appendChild(nameField);

    var topicField = document.createElement("div");
    topicField.className = "pdp-field";

    var topicLabel = document.createElement("span");
    topicLabel.className = "pdp-label";
    topicLabel.textContent = "Conversation Focus";

    var topicsWrap = document.createElement("div");
    topicsWrap.className = "pdp-topics";
    topicsWrap.setAttribute("role", "group");
    topicsWrap.setAttribute("aria-label", "Conversation Focus");

    var topicButtons = [];
    TOPICS.forEach(function (topic) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pdp-topic-btn";
      btn.textContent = topic.label;
      btn.setAttribute(
        "aria-pressed",
        topic.id === selectedTopicId ? "true" : "false"
      );
      btn.addEventListener("click", function () {
        selectedTopicId = topic.id;
        topicButtons.forEach(function (item) {
          item.btn.setAttribute(
            "aria-pressed",
            item.id === selectedTopicId ? "true" : "false"
          );
        });
        renderPrompts();
      });
      topicButtons.push({ id: topic.id, btn: btn });
      topicsWrap.appendChild(btn);
    });

    topicField.appendChild(topicLabel);
    topicField.appendChild(topicsWrap);
    controls.appendChild(topicField);
    section.appendChild(controls);

    var promptsList = document.createElement("ul");
    promptsList.className = "pdp-prompts-list";
    section.appendChild(promptsList);

    var customForm = document.createElement("form");
    customForm.className = "pdp-custom-form";

    var customWrap = document.createElement("div");
    customWrap.className = "pdp-field pdp-custom-input-wrap";

    var customLabel = document.createElement("label");
    customLabel.className = "pdp-label";
    customLabel.setAttribute("for", "pdp-custom-question");
    customLabel.textContent = "Custom Follow-Up Question";

    var customInput = document.createElement("input");
    customInput.id = "pdp-custom-question";
    customInput.type = "text";
    customInput.className = "pdp-input";
    customInput.placeholder = "Add your own follow-up question...";

    customWrap.appendChild(customLabel);
    customWrap.appendChild(customInput);

    var addBtnWrap = document.createElement("div");
    addBtnWrap.style.display = "flex";
    addBtnWrap.style.alignItems = "flex-end";

    var addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "pdp-btn pdp-btn-secondary";
    addBtn.textContent = "Add Question";

    addBtnWrap.appendChild(addBtn);
    customForm.appendChild(customWrap);
    customForm.appendChild(addBtnWrap);
    section.appendChild(customForm);

    var actions = document.createElement("div");
    actions.className = "pdp-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "pdp-btn pdp-btn-primary";
    copyBtn.textContent = "Copy Prompts";

    var whatsappLink = document.createElement("a");
    whatsappLink.className = "pdp-btn pdp-btn-whatsapp";
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.textContent = "Share via WhatsApp";

    actions.appendChild(copyBtn);
    actions.appendChild(whatsappLink);
    section.appendChild(actions);

    var statusEl = document.createElement("p");
    statusEl.className = "pdp-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    section.appendChild(statusEl);

    function getDisplayName() {
      var trimmed = nameInput.value.trim();
      return trimmed.length > 0 ? trimmed : "your child";
    }

    function getActiveTopic() {
      for (var i = 0; i < TOPICS.length; i += 1) {
        if (TOPICS[i].id === selectedTopicId) return TOPICS[i];
      }
      return TOPICS[0];
    }

    function getAllCurrentPrompts() {
      var topic = getActiveTopic();
      var studentName = getDisplayName();
      var builtIn = topic.prompts.map(function (fn) {
        return fn(studentName);
      });
      return builtIn.concat(customPrompts);
    }

    function buildShareText() {
      var topic = getActiveTopic();
      var lines = [
        "Parent Check-In & Discussion Prompts (" + topic.label + "):",
      ];
      getAllCurrentPrompts().forEach(function (prompt, index) {
        lines.push(index + 1 + ". " + prompt);
      });
      return lines.join("\n");
    }

    function updateWhatsappHref() {
      whatsappLink.href =
        "https://wa.me/?text=" + encodeURIComponent(buildShareText());
    }

    function renderPrompts() {
      while (promptsList.firstChild) {
        promptsList.removeChild(promptsList.firstChild);
      }

      var topic = getActiveTopic();
      var studentName = getDisplayName();

      topic.prompts.forEach(function (fn, index) {
        var li = document.createElement("li");
        li.className = "pdp-prompt-item";

        var p = document.createElement("p");
        p.className = "pdp-prompt-text";
        p.textContent = index + 1 + ". " + fn(studentName);

        li.appendChild(p);
        promptsList.appendChild(li);
      });

      customPrompts.forEach(function (question, customIndex) {
        var li = document.createElement("li");
        li.className = "pdp-prompt-item";

        var p = document.createElement("p");
        p.className = "pdp-prompt-text";
        p.textContent =
          topic.prompts.length + customIndex + 1 + ". " + question;

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "pdp-remove-btn";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", function () {
          customPrompts.splice(customIndex, 1);
          saveCustomPrompts(customPrompts);
          renderPrompts();
          statusEl.textContent = "Custom follow-up question removed.";
        });

        li.appendChild(p);
        li.appendChild(removeBtn);
        promptsList.appendChild(li);
      });

      updateWhatsappHref();
    }

    nameInput.addEventListener("input", function () {
      renderPrompts();
    });

    customForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = customInput.value.trim();
      if (!value) {
        statusEl.textContent = "Please enter a follow-up question before adding.";
        return;
      }
      customPrompts.push(value);
      saveCustomPrompts(customPrompts);
      customInput.value = "";
      renderPrompts();
      statusEl.textContent = "Custom follow-up question saved.";
    });

    copyBtn.addEventListener("click", function () {
      var text = buildShareText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            statusEl.textContent = "Discussion prompts copied to clipboard.";
          })
          .catch(function () {
            statusEl.textContent = "Unable to copy prompts automatically.";
          });
      } else {
        statusEl.textContent = "Clipboard access is not available in this browser.";
      }
    });

    var host =
      document.querySelector(".max-w-4xl.mx-auto") || document.body;
    host.appendChild(section);
    renderPrompts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initParentDiscussionPrompts);
  } else {
    initParentDiscussionPrompts();
  }
})();
