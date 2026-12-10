(function () {
  "use strict";

  var ROOT_ID = "apCoachRiskRadar";
  var STYLE_ID = "apCoachRiskRadarStyles";

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function loadFirstArray(keys) {
    for (var i = 0; i < keys.length; i += 1) {
      var val = safeParse(localStorage.getItem(keys[i]), null);
      if (Array.isArray(val) && val.length > 0) return val;
    }
    return [];
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + ROOT_ID + ",",
      "#" + ROOT_ID + " * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#" + ROOT_ID + " {",
      "  width: 100%;",
      "  margin: 16px 0;",
      "  padding: 18px;",
      "  border-radius: var(--radius, 14px);",
      "  background: var(--card, #ffffff);",
      "  color: var(--ink, #1e293b);",
      "  border: 1px solid var(--border, #e2e8f0);",
      "  box-shadow: var(--shadow, 0 4px 20px rgba(15, 23, 42, 0.08));",
      "  overflow-x: hidden;",
      "}",
      "#" + ROOT_ID + " .ap-crr-head {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 14px;",
      "}",
      "#" + ROOT_ID + " .ap-crr-title {",
      "  margin: 0;",
      "  font-size: 1.08rem;",
      "  font-weight: 700;",
      "  color: var(--ink, #1e293b);",
      "}",
      "#" + ROOT_ID + " .ap-crr-sub {",
      "  font-size: 0.84rem;",
      "  color: var(--muted, #64748b);",
      "}",
      "#" + ROOT_ID + " .ap-crr-list {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "}",
      "#" + ROOT_ID + " .ap-crr-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  padding: 12px 14px;",
      "  border-radius: 10px;",
      "  background: var(--bg, #f8fafc);",
      "  border: 1px solid var(--border, #e2e8f0);",
      "}",
      "#" + ROOT_ID + " .ap-crr-info {",
      "  flex: 1 1 220px;",
      "  min-width: 0;",
      "}",
      "#" + ROOT_ID + " .ap-crr-top {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 8px;",
      "  margin-bottom: 4px;",
      "}",
      "#" + ROOT_ID + " .ap-crr-name {",
      "  font-weight: 600;",
      "  font-size: 0.95rem;",
      "  color: var(--ink, #1e293b);",
      "  word-break: break-word;",
      "}",
      "#" + ROOT_ID + " .ap-crr-reason {",
      "  font-size: 0.84rem;",
      "  color: var(--muted, #64748b);",
      "  word-break: break-word;",
      "}",
      "#" + ROOT_ID + " .ap-crr-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  padding: 2px 9px;",
      "  border-radius: 999px;",
      "  font-size: 0.75rem;",
      "  font-weight: 700;",
      "  white-space: nowrap;",
      "}",
      "#" + ROOT_ID + " .ap-crr-badge--high {",
      "  background: #fee2e2;",
      "  color: #991b1b;",
      "}",
      "#" + ROOT_ID + " .ap-crr-badge--warn {",
      "  background: #fef3c7;",
      "  color: #92400e;",
      "}",
      "#" + ROOT_ID + " .ap-crr-badge--ok {",
      "  background: var(--success-soft, #dcfce7);",
      "  color: var(--success, #16a34a);",
      "}",
      "#" + ROOT_ID + " .ap-crr-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  flex: 0 0 auto;",
      "}",
      "#" + ROOT_ID + " .ap-crr-btn {",
      "  appearance: none;",
      "  border: 1px solid var(--border, #e2e8f0);",
      "  border-radius: 8px;",
      "  padding: 7px 12px;",
      "  font-size: 0.82rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  background: var(--card, #ffffff);",
      "  color: var(--ink, #1e293b);",
      "}",
      "#" + ROOT_ID + " .ap-crr-btn--wa {",
      "  background: #15803d;",
      "  color: #ffffff;",
      "  border-color: transparent;",
      "}", 
      "#" + ROOT_ID + " .ap-crr-empty {",
      "  padding: 12px 0; font-size: 0.85rem; color: var(--muted, #64748b); }",
      "html[data-theme='dark'] #" + ROOT_ID + " .ap-crr-badge--high, body[data-theme='dark'] #" + ROOT_ID + " .ap-crr-badge--high, html.dark #" + ROOT_ID + " .ap-crr-badge--high, body.dark #" + ROOT_ID + " .ap-crr-badge--high { background: #7f1d1d; color: #fecaca; }",
      "html[data-theme='dark'] #" + ROOT_ID + " .ap-crr-badge--warn, body[data-theme='dark'] #" + ROOT_ID + " .ap-crr-badge--warn, html.dark #" + ROOT_ID + " .ap-crr-badge--warn, body.dark #" + ROOT_ID + " .ap-crr-badge--warn { background: #78350f; color: #fde68a; }",
      "@media (prefers-color-scheme: dark) { html:not([data-theme='light']) #" + ROOT_ID + " .ap-crr-badge--high { background: #7f1d1d; color: #fecaca; } html:not([data-theme='light']) #" + ROOT_ID + " .ap-crr-badge--warn { background: #78350f; color: #fde68a; } }",
      "#" + ROOT_ID + " .ap-crr-status {",
      "  margin-top: 10px;",
      "  min-height: 1.2em;",
      "  font-size: 0.82rem;",
      "  color: var(--primary, #2563eb);",
      "}",
      "@media (max-width: 640px) {",
      "  #" + ROOT_ID + " {",
      "    padding: 14px;",
      "  }",
      "  #" + ROOT_ID + " .ap-crr-actions {",
      "    width: 100%;",
      "  }",
      "  #" + ROOT_ID + " .ap-crr-btn {",
      "    flex: 1 1 130px;",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function classifyStudent(student, tasks, trials) {
    var id = student.id || student.studentId || student.name || "";
    var name = student.name || student.fullName || "Öğrenci";
    var phone = String(student.phone || student.tel || "").replace(/[^0-9]/g, "");

    var studentTasks = tasks.filter(function (t) {
      return (t.studentId || t.student || "") === id;
    });
    var overdue = studentTasks.filter(function (t) {
      return !t.done && !t.completed && t.overdue;
    }).length;
    var pending = studentTasks.filter(function (t) {
      return !t.done && !t.completed;
    }).length;

    var studentTrials = trials.filter(function (tr) {
      return (tr.studentId || tr.student || "") === id;
    });
    var lastTrial = studentTrials.length > 0 ? studentTrials[studentTrials.length - 1] : null;
    var inactiveDays = Number(student.inactiveDays || student.daysSinceActive || 0);

    if (overdue >= 2 || inactiveDays >= 5) {
      return {
        name: name,
        phone: phone,
        level: "Yüksek Öncelik",
        badgeClass: "ap-crr-badge--high",
        priority: 0,
        reason: overdue >= 2
          ? overdue + " geciken görev bulunuyor"
          : inactiveDays + " gündür aktif çalışma kaydı yok"
      };
    }

    if (pending >= 2 || inactiveDays >= 3 || (lastTrial && Number(lastTrial.net || 0) < 40)) {
      return {
        name: name,
        phone: phone,
        level: "Takip",
        badgeClass: "ap-crr-badge--warn",
        priority: 1,
        reason: pending >= 2
          ? pending + " bekleyen görev tamamlanmayı bekliyor"
          : "Son deneme ve çalışma temposu takip gerektiriyor"
      };
    }

    return {
      name: name,
      phone: phone,
      level: "İyi Durum",
      badgeClass: "ap-crr-badge--ok",
      priority: 2,
      reason: "Planlı çalışma ve deneme takibi düzenli ilerliyor"
    };
  }

  function buildItems() {
    var rawStudents = Array.isArray(window.__apCoachStudents) && window.__apCoachStudents.length
      ? window.__apCoachStudents
      : loadFirstArray(["ap_coach_students_v1", "adimplan_coach_students", "ap_students_v1"]);
    var tasks = loadFirstArray(["ap_coach_tasks_v1", "adimplan_coach_tasks"]);
    var trials = loadFirstArray(["ap_coach_trials_v1", "adimplan_trials_v1", "ap_trials_v1"]);

    if (!rawStudents.length) { 
      var isDemo = false; try { isDemo = localStorage.getItem("ivme_demo") === "true"; } catch (_e) { isDemo = false; }
      if (!isDemo) { return { isDemo: false, items: [] }; }
      return {
        isDemo: true,
        items: [
          {
            name: "Elif Yılmaz",
            phone: "",
            level: "Yüksek Öncelik",
            badgeClass: "ap-crr-badge--high",
            priority: 0,
            reason: "Son 5 gündür deneme ve görev girişi yok"
          },
          {
            name: "Mert Kaya",
            phone: "",
            level: "Takip",
            badgeClass: "ap-crr-badge--warn",
            priority: 1,
            reason: "2 bekleyen haftalık görev tamamlanmayı bekliyor"
          },
          {
            name: "Zeynep Demir",
            phone: "",
            level: "İyi Durum",
            badgeClass: "ap-crr-badge--ok",
            priority: 2,
            reason: "Haftalık hedef ve deneme temposu düzenli"
          }
        ]
      };
    }

    var mapped = rawStudents.map(function (st) {
      return classifyStudent(st, tasks, trials);
    });
    mapped.sort(function (a, b) {
      return a.priority - b.priority;
    });
    return { isDemo: false, items: mapped.slice(0, 6) };
  }

  function buildReminderText(item) {
    return (
      "Merhaba " +
      item.name +
      ", AdımPlan koçluk takibinde durumun \"" +
      item.level +
      "\" olarak görünüyor (" +
      item.reason +
      "). Bugün kısa bir çalışma planıyla ilerleyelim mi?"
    );
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          onDone(true);
        },
        function () {
          fallbackCopy(text, onDone);
        }
      );
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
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
      onDone(Boolean(ok));
    } catch (_err) {
      onDone(false);
    }
  }

  function findHost() {
    return (
      document.querySelector("#realAccountPanel .ap-main") ||
      document.querySelector("#realAccountPanel main") ||
      document.querySelector("main") ||
      document.body
    );
  }

  function render() {
    injectStyles();
    var host = findHost();
    if (!host) return;

    var existing = document.getElementById(ROOT_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    var data = buildItems();
    var card = document.createElement("section");
    card.id = ROOT_ID;
    card.setAttribute("aria-labelledby", "apCoachRiskRadarTitle");

    var head = document.createElement("div");
    head.className = "ap-crr-head";

    var title = document.createElement("h2");
    title.id = "apCoachRiskRadarTitle";
    title.className = "ap-crr-title";
    title.textContent = "Öğrenci Risk & İlgi Radarı";

    var sub = document.createElement("span");
    sub.className = "ap-crr-sub";
    sub.textContent = data.isDemo
      ? "Örnek / Demo Özet • " + data.items.length + " öğrenci"
      : data.items.length + " öğrenci izleniyor";

    head.appendChild(title);
    head.appendChild(sub);
    card.appendChild(head);

    var statusEl = document.createElement("div");
    statusEl.className = "ap-crr-status";
    statusEl.setAttribute("aria-live", "polite");

    var list = document.createElement("div");
    list.className = "ap-crr-list";
    if (!data.items.length) { var emptyEl = document.createElement("div"); emptyEl.className = "ap-crr-empty"; emptyEl.textContent = "Henüz kayıtlı öğrenci bulunmuyor."; list.appendChild(emptyEl); }
    data.items.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "ap-crr-row";

      var info = document.createElement("div");
      info.className = "ap-crr-info";

      var top = document.createElement("div");
      top.className = "ap-crr-top";

      var nameEl = document.createElement("span");
      nameEl.className = "ap-crr-name";
      nameEl.textContent = item.name;

      var badge = document.createElement("span");
      badge.className = "ap-crr-badge " + item.badgeClass;
      badge.textContent = item.level;

      top.appendChild(nameEl);
      top.appendChild(badge);

      var reason = document.createElement("div");
      reason.className = "ap-crr-reason";
      reason.textContent = item.reason;

      info.appendChild(top);
      info.appendChild(reason);

      var actions = document.createElement("div");
      actions.className = "ap-crr-actions";

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "ap-crr-btn";
      copyBtn.textContent = "Hatırlatma Kopyala";
      copyBtn.setAttribute("aria-label", "Hatırlatma Kopyala — " + item.name);
      copyBtn.addEventListener("click", function () {
        var msg = buildReminderText(item);
        copyText(msg, function (ok) {
          statusEl.textContent = ok
            ? item.name + " için hatırlatma metni panoya kopyalandı."
            : "Kopyalama sırasında bir sorun oluştu.";
        });
      });

      var waBtn = document.createElement("button");
      waBtn.type = "button";
      waBtn.className = "ap-crr-btn ap-crr-btn--wa";
      waBtn.textContent = "WhatsApp";
      waBtn.setAttribute("aria-label", "WhatsApp — " + item.name + " için mesaj gönder");
      waBtn.addEventListener("click", function () {
        var msg = encodeURIComponent(buildReminderText(item));
        var url = item.phone
          ? "https://wa.me/" + item.phone + "?text=" + msg
          : "https://wa.me/?text=" + msg;
        window.open(url, "_blank", "noopener,noreferrer");
        statusEl.textContent = item.name + " için WhatsApp penceresi açıldı.";
      });

      actions.appendChild(copyBtn);
      actions.appendChild(waBtn);

      row.appendChild(info);
      row.appendChild(actions);
      list.appendChild(row);
    });

    card.appendChild(list);
    card.appendChild(statusEl);

    var dashboard = document.getElementById("apCoachHomeDashboard");
    if (dashboard && dashboard.parentNode === host) {
      dashboard.insertAdjacentElement("afterend", card);
    } else {
      host.appendChild(card);
    }
  }

  function init() {
    render();
    window.addEventListener("ap:coach-data-updated", render);
    window.addEventListener("storage", render);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
