/**
 * Coach Workload & Capacity Balance module for AdimPlan Institution Admin.
 * Persists coach capacity records in localStorage and provides live utilization
 * metrics, status badges, clipboard summary export, and CSV download.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_admin_coach_workload";
  var STYLE_ID = "adimplan-coach-workload-styles";
  var CARD_ID = "adimplanCoachWorkloadCard";

  function loadRecords() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveRecords(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (err) {
      // Ignore storage quota errors
    }
  }

  function computeMetrics(assigned, capacity) {
    var safeAssigned = Math.max(0, Number(assigned) || 0);
    var safeCapacity = Math.max(1, Number(capacity) || 1);
    var pct = Math.round((safeAssigned / safeCapacity) * 100);
    var status = "Optimal";
    var badgeClass = "cw-badge cw-badge-optimal";
    if (pct > 100) {
      status = "Overloaded";
      badgeClass = "cw-badge cw-badge-overloaded";
    } else if (pct >= 80) {
      status = "Near Capacity";
      badgeClass = "cw-badge cw-badge-near";
    }
    return { pct: pct, status: status, badgeClass: badgeClass };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" + CARD_ID + " { max-width: 100%; box-sizing: border-box; background: var(--card, #ffffff); color: var(--tx, #0f172a); border: 1px solid var(--bd, #e2e8f0); border-radius: 14px; padding: 20px; margin-bottom: 20px; }" +
      "#" + CARD_ID + " * { box-sizing: border-box; max-width: 100%; }" +
      ".cw-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }" +
      ".cw-title { font-size: 16px; font-weight: 700; color: var(--tx, #0f172a); margin: 0; }" +
      ".cw-subtitle { font-size: 12px; color: var(--mu, #475569); margin: 4px 0 0 0; }" +
      ".cw-actions { display: flex; flex-wrap: wrap; gap: 8px; }" +
      ".cw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; align-items: end; margin-bottom: 12px; }" +
      ".cw-field { display: flex; flex-direction: column; gap: 4px; }" +
      ".cw-label { font-size: 12px; font-weight: 600; color: var(--tx, #0f172a); }" +
      ".cw-input { width: 100%; padding: 9px 12px; border: 1px solid var(--bd, #cbd5e1); border-radius: 10px; font-size: 13px; background: var(--bg, #f8fafc); color: var(--tx, #0f172a); }" +
      ".cw-input:focus { outline: 2px solid #4f46e5; outline-offset: 1px; }" +
      ".cw-btn { display: inline-flex; align-items: center; justify-content: center; padding: 9px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid var(--bd, #cbd5e1); background: var(--bg, #f8fafc); color: var(--tx, #0f172a); }" +
      ".cw-btn-primary { background: #4338ca; color: #ffffff; border-color: #4338ca; }" +
      ".cw-btn-danger { background: #fee2e2; color: #991b1b; border-color: #fecaca; padding: 6px 10px; font-size: 12px; }" +
      ".cw-preview { font-size: 12px; color: var(--mu, #475569); margin-bottom: 14px; min-height: 18px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }" +
      ".cw-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }" +
      ".cw-table { width: 100%; border-collapse: collapse; font-size: 13px; }" +
      ".cw-table th, .cw-table td { padding: 10px 12px; border-bottom: 1px solid var(--bd, #e2e8f0); text-align: left; vertical-align: middle; }" +
      ".cw-table th { font-size: 12px; font-weight: 700; color: var(--tx, #0f172a); background: var(--bg, #f8fafc); }" +
      ".cw-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; white-space: nowrap; }" +
      ".cw-badge-optimal { background: #d1fae5; color: #065f46; }" +
      ".cw-badge-near { background: #fef3c7; color: #92400e; }" +
      ".cw-badge-overloaded { background: #fee2e2; color: #991b1b; }" +
      ".cw-feedback { font-size: 12px; font-weight: 600; color: var(--tx, #0f172a); margin-top: 10px; min-height: 18px; }" +
      ".cw-empty { text-align: center; color: var(--mu, #475569); padding: 18px 12px; }" +
      "html.dark #" + CARD_ID + ", body.dark #" + CARD_ID + " { background: var(--card, #111827); color: var(--tx, #f1f5f9); border-color: var(--bd, #1f2937); }" +
      "html.dark .cw-subtitle, body.dark .cw-subtitle, html.dark .cw-preview, body.dark .cw-preview, html.dark .cw-empty, body.dark .cw-empty { color: #cbd5e1; }" +
      "html.dark .cw-input, body.dark .cw-input { background: #0f172a; color: #f8fafc; border-color: #334155; }" +
      "html.dark .cw-btn, body.dark .cw-btn { background: #1e293b; color: #f8fafc; border-color: #334155; }" +
      "html.dark .cw-btn-primary, body.dark .cw-btn-primary { background: #4f46e5; color: #ffffff; border-color: #4f46e5; }" +
      "html.dark .cw-btn-danger, body.dark .cw-btn-danger { background: rgba(239, 68, 68, 0.22); color: #fecaca; border-color: rgba(239, 68, 68, 0.45); }" +
      "html.dark .cw-table th, body.dark .cw-table th { background: #1e293b; color: #f8fafc; }" +
      "html.dark .cw-badge-optimal, body.dark .cw-badge-optimal { background: rgba(16, 185, 129, 0.22); color: #a7f3d0; }" +
      "html.dark .cw-badge-near, body.dark .cw-badge-near { background: rgba(245, 158, 11, 0.22); color: #fde68a; }" +
      "html.dark .cw-badge-overloaded, body.dark .cw-badge-overloaded { background: rgba(239, 68, 68, 0.22); color: #fecaca; }";
    document.head.appendChild(style);
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function buildCard() {
    if (document.getElementById(CARD_ID)) return;
    var mountTarget =
      document.querySelector("main.content") ||
      document.querySelector(".main") ||
      document.body;
    if (!mountTarget) return;

    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "card";

    var header = document.createElement("div");
    header.className = "cw-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h3");
    title.className = "cw-title";
    title.textContent = "Coach Workload & Capacity Balance";
    var subtitle = document.createElement("p");
    subtitle.className = "cw-subtitle";
    subtitle.textContent = "Track coach student allocations, live capacity percentage, and balance status.";
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var actions = document.createElement("div");
    actions.className = "cw-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "cw-btn";
    copyBtn.textContent = "Copy Workload Summary";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "cw-btn";
    exportBtn.textContent = "Export CSV";

    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);
    header.appendChild(titleWrap);
    header.appendChild(actions);
    card.appendChild(header);

    var form = document.createElement("form");
    form.className = "cw-form";

    function createField(id, labelText, type, minVal, placeholder) {
      var wrap = document.createElement("div");
      wrap.className = "cw-field";
      var label = document.createElement("label");
      label.className = "cw-label";
      label.setAttribute("for", id);
      label.textContent = labelText;
      var input = document.createElement("input");
      input.id = id;
      input.className = "cw-input";
      input.type = type;
      input.required = true;
      if (minVal !== null) input.min = String(minVal);
      if (placeholder) input.placeholder = placeholder;
      wrap.appendChild(label);
      wrap.appendChild(input);
      return { wrap: wrap, input: input };
    }

    var nameField = createField("cwCoachName", "Coach Name", "text", null, "e.g. Alex Morgan");
    var assignedField = createField("cwAssignedStudents", "Assigned Students", "number", 0, "0");
    var capacityField = createField("cwMaxCapacity", "Max Capacity", "number", 1, "20");

    var submitWrap = document.createElement("div");
    submitWrap.className = "cw-field";
    var addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "cw-btn cw-btn-primary";
    addBtn.textContent = "Add Coach";
    submitWrap.appendChild(addBtn);

    form.appendChild(nameField.wrap);
    form.appendChild(assignedField.wrap);
    form.appendChild(capacityField.wrap);
    form.appendChild(submitWrap);
    card.appendChild(form);

    var previewEl = document.createElement("div");
    previewEl.className = "cw-preview";
    card.appendChild(previewEl);

    var tableWrap = document.createElement("div");
    tableWrap.className = "cw-table-wrap";
    var table = document.createElement("table");
    table.className = "cw-table";

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    ["Coach Name", "Assigned Students", "Max Capacity", "Occupancy (%)", "Status", "Action"].forEach(function (col) {
      var th = document.createElement("th");
      th.textContent = col;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    card.appendChild(tableWrap);

    var feedbackEl = document.createElement("div");
    feedbackEl.className = "cw-feedback";
    feedbackEl.setAttribute("role", "status");
    feedbackEl.setAttribute("aria-live", "polite");
    card.appendChild(feedbackEl);

    var records = loadRecords();

    function updatePreview() {
      previewEl.textContent = "";
      var assignedVal = assignedField.input.value;
      var capVal = capacityField.input.value;
      if (assignedVal === "" || capVal === "" || Number(capVal) <= 0) return;
      var metrics = computeMetrics(assignedVal, capVal);
      var textNode = document.createTextNode("Live Preview: " + metrics.pct + "% occupancy ");
      var badge = document.createElement("span");
      badge.className = metrics.badgeClass;
      badge.textContent = metrics.status;
      previewEl.appendChild(textNode);
      previewEl.appendChild(badge);
    }

    function renderRows() {
      tbody.textContent = "";
      if (!records.length) {
        var emptyRow = document.createElement("tr");
        var emptyCell = document.createElement("td");
        emptyCell.colSpan = 6;
        emptyCell.className = "cw-empty";
        emptyCell.textContent = "No coach workload records yet. Add a coach above to begin.";
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
      }

      records.forEach(function (rec) {
        var metrics = computeMetrics(rec.assignedStudents, rec.maxCapacity);
        var tr = document.createElement("tr");

        var tdName = document.createElement("td");
        tdName.textContent = rec.coachName;

        var tdAssigned = document.createElement("td");
        tdAssigned.textContent = String(rec.assignedStudents);

        var tdCapacity = document.createElement("td");
        tdCapacity.textContent = String(rec.maxCapacity);

        var tdPct = document.createElement("td");
        tdPct.textContent = metrics.pct + "%";

        var tdStatus = document.createElement("td");
        var badge = document.createElement("span");
        badge.className = metrics.badgeClass;
        badge.textContent = metrics.status;
        tdStatus.appendChild(badge);

        var tdAction = document.createElement("td");
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "cw-btn cw-btn-danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", function () {
          records = records.filter(function (item) {
            return item.id !== rec.id;
          });
          saveRecords(records);
          renderRows();
          feedbackEl.textContent = "Removed " + rec.coachName + ".";
        });
        tdAction.appendChild(delBtn);

        tr.appendChild(tdName);
        tr.appendChild(tdAssigned);
        tr.appendChild(tdCapacity);
        tr.appendChild(tdPct);
        tr.appendChild(tdStatus);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
      });
    }

    assignedField.input.addEventListener("input", updatePreview);
    capacityField.input.addEventListener("input", updatePreview);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var coachName = nameField.input.value.trim();
      var assigned = parseInt(assignedField.input.value, 10);
      var capacity = parseInt(capacityField.input.value, 10);

      if (!coachName || isNaN(assigned) || assigned < 0 || isNaN(capacity) || capacity < 1) {
        feedbackEl.textContent = "Please enter a valid coach name, assigned students (>= 0), and max capacity (>= 1).";
        return;
      }

      records.push({
        id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7),
        coachName: coachName,
        assignedStudents: assigned,
        maxCapacity: capacity
      });
      saveRecords(records);
      renderRows();
      form.reset();
      updatePreview();
      feedbackEl.textContent = "Added " + coachName + " to workload balance.";
    });

    copyBtn.addEventListener("click", function () {
      if (!records.length) {
        feedbackEl.textContent = "No coach records available to copy.";
        return;
      }
      var lines = ["Coach Workload & Capacity Balance Summary:"];
      records.forEach(function (rec) {
        var metrics = computeMetrics(rec.assignedStudents, rec.maxCapacity);
        lines.push(
          "- " +
            rec.coachName +
            ": " +
            rec.assignedStudents +
            "/" +
            rec.maxCapacity +
            " (" +
            metrics.pct +
            "% - " +
            metrics.status +
            ")"
        );
      });
      var summary = lines.join("\n");
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            feedbackEl.textContent = "Workload summary copied to clipboard.";
          })
          .catch(function () {
            feedbackEl.textContent = "Unable to access clipboard.";
          });
      } else {
        feedbackEl.textContent = "Clipboard API is not available in this browser.";
      }
    });

    exportBtn.addEventListener("click", function () {
      if (!records.length) {
        feedbackEl.textContent = "No coach records available to export.";
        return;
      }
      var headerRow = ["Coach Name", "Assigned Students", "Max Capacity", "Occupancy (%)", "Status"];
      var csvRows = [headerRow.map(escapeCsvCell).join(",")];
      records.forEach(function (rec) {
        var metrics = computeMetrics(rec.assignedStudents, rec.maxCapacity);
        csvRows.push(
          [
            rec.coachName,
            rec.assignedStudents,
            rec.maxCapacity,
            metrics.pct + "%",
            metrics.status
          ]
            .map(escapeCsvCell)
            .join(",")
        );
      });
      var blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "adimplan-coach-workload.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      feedbackEl.textContent = "Exported adimplan-coach-workload.csv.";
    });

    mountTarget.appendChild(card);
    renderRows();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildCard);
  } else {
    buildCard();
  }
})();
