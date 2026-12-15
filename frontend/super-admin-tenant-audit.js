(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_sa_tenant_audit";
  var PLAN_TIERS = ["Starter", "Growth", "Enterprise"];
  var AUDIT_STATUSES = ["Healthy", "Near Limit", "Action Needed"];

  var DEFAULT_RECORDS = [
    {
      id: "tenant-1",
      tenantName: "Anatolia Prep Academy",
      planTier: "Enterprise",
      seatLimit: 500,
      auditStatus: "Healthy",
    },
    {
      id: "tenant-2",
      tenantName: "Bosphorus STEM Hub",
      planTier: "Growth",
      seatLimit: 150,
      auditStatus: "Near Limit",
    },
    {
      id: "tenant-3",
      tenantName: "Aegean Study Center",
      planTier: "Starter",
      seatLimit: 40,
      auditStatus: "Action Needed",
    },
  ];

  function loadRecords() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        saveRecords(DEFAULT_RECORDS);
        return DEFAULT_RECORDS.slice();
      }
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return DEFAULT_RECORDS.slice();
      }
      return parsed.filter(function (item) {
        return (
          item &&
          typeof item.tenantName === "string" &&
          PLAN_TIERS.indexOf(item.planTier) !== -1 &&
          AUDIT_STATUSES.indexOf(item.auditStatus) !== -1
        );
      });
    } catch (err) {
      return DEFAULT_RECORDS.slice();
    }
  }

  function saveRecords(records) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById("sa-tenant-audit-styles")) {
      return;
    }
    var style = document.createElement("style");
    style.id = "sa-tenant-audit-styles";
    style.textContent = [
      "#saTenantAuditCard, #saTenantAuditCard * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#saTenantAuditCard {",
      "  margin-top: 20px;",
      "  padding: 20px;",
      "  border-radius: 12px;",
      "  background: #111827;",
      "  border: 1px solid rgba(148, 163, 184, 0.28);",
      "  color: #f8fafc;",
      "  width: 100%;",
      "  overflow-x: hidden;",
      "}",
      ".sa-ta-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: flex-start;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".sa-ta-title {",
      "  margin: 0 0 4px;",
      "  font-size: 18px;",
      "  font-weight: 700;",
      "  color: #f8fafc;",
      "}",
      ".sa-ta-subtitle {",
      "  margin: 0;",
      "  font-size: 13px;",
      "  color: #94a3b8;",
      "}",
      ".sa-ta-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      ".sa-ta-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 8px 14px;",
      "  border-radius: 8px;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  border: 1px solid #475569;",
      "  background: #1e293b;",
      "  color: #f8fafc;",
      "  line-height: 1.4;",
      "}",
      ".sa-ta-btn:hover {",
      "  background: #334155;",
      "}",
      ".sa-ta-btn-primary {",
      "  background: #4338ca;",
      "  border-color: #4f46e5;",
      "  color: #ffffff;",
      "}",
      ".sa-ta-btn-primary:hover {",
      "  background: #3730a3;",
      "}",
      ".sa-ta-btn-danger {",
      "  background: #1e293b;",
      "  border-color: rgba(244, 63, 94, 0.5);",
      "  color: #fda4af;",
      "  padding: 6px 10px;",
      "  font-size: 12px;",
      "}",
      ".sa-ta-btn-danger:hover {",
      "  background: rgba(244, 63, 94, 0.18);",
      "}",
      ".sa-ta-counters {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));",
      "  gap: 10px;",
      "  margin-bottom: 16px;",
      "}",
      ".sa-ta-counter {",
      "  background: #0f172a;",
      "  border: 1px solid rgba(148, 163, 184, 0.22);",
      "  border-radius: 10px;",
      "  padding: 12px;",
      "}",
      ".sa-ta-counter-label {",
      "  display: block;",
      "  font-size: 12px;",
      "  color: #94a3b8;",
      "  margin-bottom: 4px;",
      "}",
      ".sa-ta-counter-value {",
      "  font-size: 20px;",
      "  font-weight: 700;",
      "  color: #f8fafc;",
      "}",
      ".sa-ta-form {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));",
      "  gap: 10px;",
      "  align-items: end;",
      "  padding: 14px;",
      "  background: #0f172a;",
      "  border: 1px solid rgba(148, 163, 184, 0.22);",
      "  border-radius: 10px;",
      "  margin-bottom: 16px;",
      "}",
      ".sa-ta-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 4px;",
      "  min-width: 0;",
      "}",
      ".sa-ta-label {",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  color: #cbd5e1;",
      "}",
      ".sa-ta-input, .sa-ta-select {",
      "  width: 100%;",
      "  padding: 8px 10px;",
      "  border-radius: 8px;",
      "  border: 1px solid #475569;",
      "  background: #111827;",
      "  color: #f8fafc;",
      "  font-size: 13px;",
      "}",
      ".sa-ta-toolbar {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 12px;",
      "}",
      ".sa-ta-filter-group {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 8px;",
      "}",
      ".sa-ta-feedback {",
      "  font-size: 13px;",
      "  color: #6ee7b7;",
      "  min-height: 18px;",
      "}",
      ".sa-ta-table-wrap {",
      "  width: 100%;",
      "  overflow-x: auto;",
      "  border: 1px solid rgba(148, 163, 184, 0.22);",
      "  border-radius: 10px;",
      "}",
      ".sa-ta-table {",
      "  width: 100%;",
      "  border-collapse: collapse;",
      "  font-size: 13px;",
      "  text-align: left;",
      "}",
      ".sa-ta-table th, .sa-ta-table td {",
      "  padding: 10px 12px;",
      "  border-bottom: 1px solid rgba(148, 163, 184, 0.16);",
      "  color: #f8fafc;",
      "}",
      ".sa-ta-table th {",
      "  background: #0f172a;",
      "  color: #cbd5e1;",
      "  font-weight: 600;",
      "  white-space: nowrap;",
      "}",
      ".sa-ta-badge {",
      "  display: inline-block;",
      "  padding: 3px 8px;",
      "  border-radius: 999px;",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  white-space: nowrap;",
      "}",
      ".sa-ta-badge-healthy {",
      "  background: rgba(16, 185, 129, 0.16);",
      "  color: #6ee7b7;",
      "  border: 1px solid rgba(16, 185, 129, 0.45);",
      "}",
      ".sa-ta-badge-near {",
      "  background: rgba(245, 158, 11, 0.16);",
      "  color: #fcd34d;",
      "  border: 1px solid rgba(245, 158, 11, 0.45);",
      "}",
      ".sa-ta-badge-action {",
      "  background: rgba(244, 63, 94, 0.16);",
      "  color: #fda4af;",
      "  border: 1px solid rgba(244, 63, 94, 0.45);",
      "}",
      ".sa-ta-empty {",
      "  padding: 18px;",
      "  text-align: center;",
      "  color: #94a3b8;",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function getStatusBadgeClass(status) {
    if (status === "Healthy") return "sa-ta-badge sa-ta-badge-healthy";
    if (status === "Near Limit") return "sa-ta-badge sa-ta-badge-near";
    return "sa-ta-badge sa-ta-badge-action";
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function buildCsvContent(records) {
    var header = ["Tenant Name", "Plan Tier", "Seat Limit", "Audit Status"];
    var lines = [header.map(escapeCsvCell).join(",")];
    records.forEach(function (rec) {
      lines.push(
        [rec.tenantName, rec.planTier, rec.seatLimit, rec.auditStatus]
          .map(escapeCsvCell)
          .join(",")
      );
    });
    return lines.join("\n");
  }

  function buildTextReport(records, filterValue) {
    var lines = [
      "Adimplan Tenant Quota Audit Report (" +
        (filterValue === "All" ? "All Statuses" : filterValue) +
        ")",
      "Generated: " + new Date().toISOString(),
      "Total Records: " + records.length,
      "----------------------------------------",
    ];
    records.forEach(function (rec, idx) {
      lines.push(
        idx +
          1 +
          ". " +
          rec.tenantName +
          " | Plan: " +
          rec.planTier +
          " | Seat Limit: " +
          rec.seatLimit +
          " | Status: " +
          rec.auditStatus
      );
    });
    return lines.join("\n");
  }

  function initTenantAudit() {
    if (document.getElementById("saTenantAuditCard")) {
      return;
    }

    injectStyles();

    var mountTarget =
      document.querySelector("main.content") ||
      document.querySelector("main") ||
      document.body;

    var records = loadRecords();
    var activeFilter = "All";

    var card = document.createElement("section");
    card.id = "saTenantAuditCard";
    card.className = "card";

    // Header
    var header = document.createElement("div");
    header.className = "sa-ta-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.className = "sa-ta-title";
    title.textContent = "Tenant Quota Audit & Export";
    var subtitle = document.createElement("p");
    subtitle.className = "sa-ta-subtitle";
    subtitle.textContent =
      "Audit tenant plan tiers, seat limits, and quota health in local storage.";
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var actions = document.createElement("div");
    actions.className = "sa-ta-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "sa-ta-btn";
    copyBtn.textContent = "Copy Audit Report";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "sa-ta-btn sa-ta-btn-primary";
    exportBtn.textContent = "Export CSV";

    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);

    header.appendChild(titleWrap);
    header.appendChild(actions);
    card.appendChild(header);

    // Summary counters
    var countersGrid = document.createElement("div");
    countersGrid.className = "sa-ta-counters";
    card.appendChild(countersGrid);

    // Add record form
    var form = document.createElement("form");
    form.className = "sa-ta-form";

    function createField(id, labelText, controlEl) {
      var wrap = document.createElement("div");
      wrap.className = "sa-ta-field";
      var label = document.createElement("label");
      label.className = "sa-ta-label";
      label.setAttribute("for", id);
      label.textContent = labelText;
      controlEl.id = id;
      wrap.appendChild(label);
      wrap.appendChild(controlEl);
      return wrap;
    }

    var nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "sa-ta-input";
    nameInput.placeholder = "e.g. Marmara Learning Lab";
    nameInput.required = true;

    var tierSelect = document.createElement("select");
    tierSelect.className = "sa-ta-select";
    PLAN_TIERS.forEach(function (tier) {
      var opt = document.createElement("option");
      opt.value = tier;
      opt.textContent = tier;
      tierSelect.appendChild(opt);
    });

    var seatInput = document.createElement("input");
    seatInput.type = "number";
    seatInput.className = "sa-ta-input";
    seatInput.min = "1";
    seatInput.step = "1";
    seatInput.value = "50";
    seatInput.required = true;

    var statusSelect = document.createElement("select");
    statusSelect.className = "sa-ta-select";
    AUDIT_STATUSES.forEach(function (st) {
      var opt = document.createElement("option");
      opt.value = st;
      opt.textContent = st;
      statusSelect.appendChild(opt);
    });

    var addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "sa-ta-btn sa-ta-btn-primary";
    addBtn.textContent = "Add Tenant Audit";

    form.appendChild(createField("saTaNameInput", "Tenant Name", nameInput));
    form.appendChild(createField("saTaTierSelect", "Plan Tier", tierSelect));
    form.appendChild(createField("saTaSeatInput", "Seat Limit", seatInput));
    form.appendChild(
      createField("saTaStatusSelect", "Audit Status", statusSelect)
    );
    form.appendChild(addBtn);
    card.appendChild(form);

    // Filter toolbar & feedback
    var toolbar = document.createElement("div");
    toolbar.className = "sa-ta-toolbar";

    var filterGroup = document.createElement("div");
    filterGroup.className = "sa-ta-filter-group";
    var filterLabel = document.createElement("label");
    filterLabel.className = "sa-ta-label";
    filterLabel.setAttribute("for", "saTaFilterSelect");
    filterLabel.textContent = "Filter by Audit Status:";

    var filterSelect = document.createElement("select");
    filterSelect.id = "saTaFilterSelect";
    filterSelect.className = "sa-ta-select";
    filterSelect.style.width = "auto";
    ["All"].concat(AUDIT_STATUSES).forEach(function (optVal) {
      var opt = document.createElement("option");
      opt.value = optVal;
      opt.textContent = optVal;
      filterSelect.appendChild(opt);
    });

    filterGroup.appendChild(filterLabel);
    filterGroup.appendChild(filterSelect);

    var feedback = document.createElement("div");
    feedback.className = "sa-ta-feedback";
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");

    toolbar.appendChild(filterGroup);
    toolbar.appendChild(feedback);
    card.appendChild(toolbar);

    // Table container
    var tableWrap = document.createElement("div");
    tableWrap.className = "sa-ta-table-wrap";
    var table = document.createElement("table");
    table.className = "sa-ta-table";

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    ["Tenant Name", "Plan Tier", "Seat Limit", "Audit Status", "Actions"].forEach(
      function (colTitle) {
        var th = document.createElement("th");
        th.scope = "col";
        th.textContent = colTitle;
        headRow.appendChild(th);
      }
    );
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    card.appendChild(tableWrap);

    function setFeedback(msg) {
      feedback.textContent = msg;
    }

    function getFilteredRecords() {
      if (activeFilter === "All") {
        return records;
      }
      return records.filter(function (rec) {
        return rec.auditStatus === activeFilter;
      });
    }

    function renderCounters() {
      while (countersGrid.firstChild) {
        countersGrid.removeChild(countersGrid.firstChild);
      }

      var counts = {
        Total: records.length,
        Healthy: 0,
        "Near Limit": 0,
        "Action Needed": 0,
      };
      records.forEach(function (rec) {
        if (Object.prototype.hasOwnProperty.call(counts, rec.auditStatus)) {
          counts[rec.auditStatus] += 1;
        }
      });

      [
        { label: "Total Tenants", value: counts.Total },
        { label: "Healthy", value: counts.Healthy },
        { label: "Near Limit", value: counts["Near Limit"] },
        { label: "Action Needed", value: counts["Action Needed"] },
      ].forEach(function (item) {
        var box = document.createElement("div");
        box.className = "sa-ta-counter";
        var lbl = document.createElement("span");
        lbl.className = "sa-ta-counter-label";
        lbl.textContent = item.label;
        var val = document.createElement("span");
        val.className = "sa-ta-counter-value";
        val.textContent = String(item.value);
        box.appendChild(lbl);
        box.appendChild(val);
        countersGrid.appendChild(box);
      });
    }

    function renderTable() {
      while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
      }

      var visible = getFilteredRecords();
      if (visible.length === 0) {
        var emptyRow = document.createElement("tr");
        var emptyCell = document.createElement("td");
        emptyCell.colSpan = 5;
        emptyCell.className = "sa-ta-empty";
        emptyCell.textContent = "No tenant audit records match the selected filter.";
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
      }

      visible.forEach(function (rec) {
        var tr = document.createElement("tr");

        var tdName = document.createElement("td");
        tdName.textContent = rec.tenantName;

        var tdTier = document.createElement("td");
        tdTier.textContent = rec.planTier;

        var tdSeats = document.createElement("td");
        tdSeats.textContent = String(rec.seatLimit);

        var tdStatus = document.createElement("td");
        var badge = document.createElement("span");
        badge.className = getStatusBadgeClass(rec.auditStatus);
        badge.textContent = rec.auditStatus;
        tdStatus.appendChild(badge);

        var tdActions = document.createElement("td");
        tdActions.style.display = "flex";
        tdActions.style.flexWrap = "wrap";
        tdActions.style.gap = "6px";
        tdActions.style.alignItems = "center";

        var rowStatusSelect = document.createElement("select");
        rowStatusSelect.className = "sa-ta-select";
        rowStatusSelect.style.width = "auto";
        rowStatusSelect.setAttribute(
          "aria-label",
          "Audit status for " + rec.tenantName
        );
        AUDIT_STATUSES.forEach(function (st) {
          var opt = document.createElement("option");
          opt.value = st;
          opt.textContent = st;
          if (st === rec.auditStatus) {
            opt.selected = true;
          }
          rowStatusSelect.appendChild(opt);
        });
        rowStatusSelect.addEventListener("change", function () {
          rec.auditStatus = rowStatusSelect.value;
          saveRecords(records);
          renderAll();
          setFeedback("Updated status for " + rec.tenantName + ".");
        });

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "sa-ta-btn sa-ta-btn-danger";
        removeBtn.textContent = "Remove";
        removeBtn.setAttribute("aria-label", "Remove " + rec.tenantName);
        removeBtn.addEventListener("click", function () {
          records = records.filter(function (item) {
            return item.id !== rec.id;
          });
          saveRecords(records);
          renderAll();
          setFeedback("Removed " + rec.tenantName + " from audit list.");
        });

        tdActions.appendChild(rowStatusSelect);
        tdActions.appendChild(removeBtn);

        tr.appendChild(tdName);
        tr.appendChild(tdTier);
        tr.appendChild(tdSeats);
        tr.appendChild(tdStatus);
        tr.appendChild(tdActions);
        tbody.appendChild(tr);
      });
    }

    function renderAll() {
      renderCounters();
      renderTable();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var cleanName = nameInput.value.trim();
      var parsedSeats = parseInt(seatInput.value, 10);
      if (!cleanName || isNaN(parsedSeats) || parsedSeats < 1) {
        setFeedback("Please enter a valid tenant name and seat limit.");
        return;
      }

      records.unshift({
        id: "tenant-" + Date.now(),
        tenantName: cleanName,
        planTier: tierSelect.value,
        seatLimit: parsedSeats,
        auditStatus: statusSelect.value,
      });
      saveRecords(records);
      nameInput.value = "";
      seatInput.value = "50";
      renderAll();
      setFeedback("Added tenant audit record for " + cleanName + ".");
    });

    filterSelect.addEventListener("change", function () {
      activeFilter = filterSelect.value;
      renderTable();
    });

    copyBtn.addEventListener("click", function () {
      var visible = getFilteredRecords();
      var report = buildTextReport(visible, activeFilter);
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard
          .writeText(report)
          .then(function () {
            setFeedback("Audit report copied to clipboard.");
          })
          .catch(function () {
            setFeedback("Unable to copy audit report to clipboard.");
          });
      } else {
        setFeedback("Clipboard API is not available in this browser.");
      }
    });

    exportBtn.addEventListener("click", function () {
      var visible = getFilteredRecords();
      var csv = buildCsvContent(visible);
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "adimplan-tenant-audit.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setFeedback("Exported adimplan-tenant-audit.csv.");
    });

    renderAll();
    mountTarget.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTenantAudit);
  } else {
    initTenantAudit();
  }
})();
