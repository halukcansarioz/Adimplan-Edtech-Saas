(function () {
  "use strict";

  var ROOT_ID = "apCoachActiveView";
  var HOME_ID = "apCoachHomeDashboard";
  var SIDEBAR_ID = "apRealCoachSidebar";
  var STYLE_ID = "apCoachViewsBundleStyles";

  var KEYS = {
    weekly: "adimplan_coach_weekly_tasks_v1",
    dailyNotes: "adimplan_coach_daily_notes_v1",
    sessions: "adimplan_coach_session_notes_v1",
    students: "adimplan_coach_students_v1",
    topics: "adimplan_coach_topics_v1",
  };

  var DAYS_SHORT = ["Pzt", "Sal", "Car", "Per", "Cum", "Cmt", "Paz"];
  var DAYS_TR = ["PZT", "SAL", "ÇAR", "PER", "CUM", "CMT", "PAZ"];
  var MONTHS_TR = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"
  ];
  var MONTHS_FULL = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  var DEFAULT_TOPICS_CATALOG = {
    TYT: [
      "Türkçe - Sözcükte Anlam",
      "Türkçe - Paragraf",
      "Matematik - Temel Kavramlar",
      "Matematik - Problemler",
      "Geometri - Üçgenler",
      "Fizik - Hareket ve Kuvvet",
      "Kimya - Atom ve Periyodik Sistem",
      "Biyoloji - Hücre"
    ],
    AYT: [
      "Matematik - Fonksiyonlar",
      "Matematik - Türev",
      "Matematik - İntegral",
      "Fizik - Elektrik ve Manyetizma",
      "Kimya - Kimyasal Denge",
      "Biyoloji - Sistemler"
    ],
    LGS: [
      "Türkçe - Paragraf ve Anlam",
      "Matematik - Çarpanlar ve Katlar",
      "Matematik - Cebirsel İfadeler",
      "Fen Bilimleri - Mevsimler ve İklim",
      "Fen Bilimleri - DNA ve Genetik Kod",
      "İnkılap Tarihi - Bir Kahraman Doğuyor"
    ]
  };

  var state = {
    activeView: null,
    fullscreen: false,
    weekOffset: 0,
    weekDuration: 1,
    weeklyExamFilter: "Tümü",
    weeklyStudentFilter: "all",
    dailyDate: toISODate(new Date()),
    dailyStudentFilter: "all",
    sessionsMonthOffset: 0,
    sessionsSelectedDate: toISODate(new Date()),
    studentsTab: "active",
    studentsSearch: "",
    studentsRiskFilter: "Tümü",
    topicsSearch: "",
    topicsSelectedStudentId: null,
    modal: null
  };

  function isRealAccount() {
    return document.documentElement.classList.contains("real-account");
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* ignore storage quota */
    }
  }

  function toISODate(d) {
    var dt = d instanceof Date ? d : new Date(d);
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var day = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function parseISODate(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return new Date();
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function getMonday(baseDate, weekOffset) {
    var d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
    var day = d.getDay();
    var diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff + (weekOffset || 0) * 7);
    return d;
  }

  function addDays(dateObj, n) {
    var d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    d.setDate(d.getDate() + n);
    return d;
  }

  function formatShortTR(d) {
    return d.getDate() + " " + MONTHS_TR[d.getMonth()];
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") {
          node.className = attrs[k];
        } else if (k === "style" && typeof attrs[k] === "object") {
          Object.assign(node.style, attrs[k]);
        } else if (k.indexOf("data-") === 0 || k === "type" || k === "value" || k === "placeholder" || k === "min" || k === "max" || k === "checked" || k === "disabled" || k === "href" || k === "aria-label" || k === "title") {
          if (k === "checked" || k === "disabled") {
            node[k] = Boolean(attrs[k]);
          } else {
            node.setAttribute(k, String(attrs[k]));
          }
        }
      });
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function clearEl(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      "#apCoachActiveView{display:none;background:#faf9f6;min-height:100vh;padding:18px 20px 40px;box-sizing:border-box;color:#1e1b4b;font-family:Inter,system-ui,-apple-system,sans-serif;max-width:100%;overflow-x:hidden;}",
      "#apCoachActiveView *{box-sizing:border-box;}",
      "#apCoachActiveView.apcv-fullscreen{position:fixed;inset:0;z-index:9990;overflow-y:auto;padding:20px;}",
      ".apcv-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;}",
      ".apcv-title{margin:0;font-size:22px;font-weight:800;color:#1e1b4b;}",
      ".apcv-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}",
      ".apcv-card{background:#ffffff;border:1px solid #e7e5e4;border-radius:14px;padding:16px;box-shadow:0 1px 3px rgba(30,27,75,0.05);}",
      ".apcv-btn{border:1px solid #d6d3d1;background:#ffffff;color:#1e1b4b;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;}",
      ".apcv-btn:hover{background:#f5f5f4;}",
      ".apcv-btn-primary{background:#1e1b4b;color:#ffffff;border-color:#1e1b4b;}",
      ".apcv-btn-primary:hover{background:#312e81;}",
      ".apcv-btn-emerald{background:#10b981;color:#ffffff;border-color:#10b981;}",
      ".apcv-btn-emerald:hover{background:#059669;}",
      ".apcv-btn-amber{background:#f59e0b;color:#ffffff;border-color:#f59e0b;}",
      ".apcv-btn-amber:hover{background:#d97706;}",
      ".apcv-btn-danger{background:#fef2f2;color:#b91c1c;border-color:#fecaca;}",
      ".apcv-pill-navy{background:#1e1b4b;color:#ffffff;padding:8px 14px;border-radius:999px;font-size:13px;font-weight:700;}",
      ".apcv-pill{border:1px solid #d6d3d1;background:#ffffff;color:#44403c;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;}",
      ".apcv-pill.active{background:#1e1b4b;color:#ffffff;border-color:#1e1b4b;}",
      ".apcv-input,.apcv-select,.apcv-textarea{width:100%;border:1px solid #d6d3d1;border-radius:10px;padding:8px 10px;font-size:13px;background:#ffffff;color:#1e1b4b;font-family:inherit;}",
      ".apcv-select-inline{width:auto;min-width:130px;}",
      ".table-wrap{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:6px;}",
      ".apcv-kanban{display:grid;grid-template-columns:repeat(7,minmax(175px,1fr));gap:10px;min-width:1050px;}",
      ".apcv-col{background:#ffffff;border:1px solid #e7e5e4;border-radius:12px;display:flex;flex-direction:column;min-height:260px;overflow:hidden;}",
      ".apcv-col-head{background:#1e1b4b;color:#ffffff;padding:10px 12px;font-size:13px;font-weight:700;display:flex;justify-content:space-between;align-items:center;}",
      ".apcv-col-body{padding:10px;display:flex;flex-direction:column;gap:8px;flex:1;}",
      ".apcv-task{border:1px solid #e7e5e4;border-radius:10px;padding:8px 10px;background:#faf9f6;display:flex;flex-direction:column;gap:4px;}",
      ".apcv-task.done{opacity:0.65;text-decoration:line-through;}",
      ".apcv-quick-add{border:2px dashed #cbd5e1;border-radius:10px;padding:10px;text-align:center;color:#64748b;font-size:13px;font-weight:600;cursor:pointer;background:transparent;width:100%;margin-top:auto;}",
      ".apcv-quick-add:hover{border-color:#1e1b4b;color:#1e1b4b;}",
      ".apcv-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0;}",
      ".apcv-strip-day{background:#ffffff;border:1px solid #e7e5e4;border-radius:10px;padding:8px 4px;text-align:center;cursor:pointer;font-size:12px;font-weight:700;}",
      ".apcv-strip-day.active{background:#1e1b4b;color:#ffffff;border-color:#1e1b4b;}",
      ".apcv-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px;}",
      ".apcv-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px;}",
      ".apcv-grid-2{display:grid;grid-template-columns:280px minmax(0,1fr);gap:14px;}",
      ".apcv-cards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;}",
      ".apcv-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:10px;}",
      ".apcv-cal-cell{min-height:54px;border:1px solid #e7e5e4;border-radius:10px;padding:6px;background:#faf9f6;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;font-size:12px;}",
      ".apcv-cal-cell.active{border-color:#1e1b4b;background:#eef2ff;}",
      ".apcv-progress{height:8px;border-radius:999px;background:#e7e5e4;overflow:hidden;}",
      ".apcv-progress-fill{height:100%;background:#10b981;border-radius:999px;}",
      ".apcv-modal-backdrop{position:fixed;inset:0;background:rgba(15,23,42,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;}",
      ".apcv-modal{background:#ffffff;border-radius:16px;padding:20px;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 40px rgba(0,0,0,0.2);display:flex;flex-direction:column;gap:12px;}",
      ".apcv-field{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;}",
      ".apcv-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;}",
      "@media (max-width:768px){#apCoachActiveView{padding:12px 10px 32px;}.apcv-grid-3,.apcv-grid-4,.apcv-grid-2{grid-template-columns:1fr;}.apcv-cards-grid{grid-template-columns:1fr;}}"
    ].join("");
    var style = el("style", { id: STYLE_ID }, css);
    document.head.appendChild(style);
  }

  function ensureRoot() {
    var root = document.getElementById(ROOT_ID);
    if (root) return root;
    root = el("section", { id: ROOT_ID, "aria-label": "Koç Aktif Görünüm" });
    var home = document.getElementById(HOME_ID);
    if (home && home.parentNode) {
      home.parentNode.insertBefore(root, home.nextSibling);
    } else {
      var main = document.querySelector("main") || document.body;
      main.appendChild(root);
    }
    return root;
  }

  function getStudents() {
    return readJSON(KEYS.students, []);
  }

  function saveStudents(list) {
    writeJSON(KEYS.students, list);
  }

  function getTasks() {
    return readJSON(KEYS.weekly, []);
  }

  function saveTasks(list) {
    writeJSON(KEYS.weekly, list);
  }

  function getSessions() {
    return readJSON(KEYS.sessions, []);
  }

  function saveSessions(list) {
    writeJSON(KEYS.sessions, list);
  }

  function getTopicsMap() {
    return readJSON(KEYS.topics, {});
  }

  function saveTopicsMap(map) {
    writeJSON(KEYS.topics, map);
  }

  function getDailyNotes() {
    return readJSON(KEYS.dailyNotes, {});
  }

  function saveDailyNotes(map) {
    writeJSON(KEYS.dailyNotes, map);
  }

  function getStudentTopicProgress(student) {
    var map = getTopicsMap();
    var entry = map[student.id];
    var exam = student.examType === "LGS" ? "LGS" : "TYT";
    var base = DEFAULT_TOPICS_CATALOG[exam] || DEFAULT_TOPICS_CATALOG.TYT;
    var custom = entry && Array.isArray(entry.custom) ? entry.custom : [];
    var all = base.concat(custom);
    var completed = entry && Array.isArray(entry.completed) ? entry.completed : [];
    var doneCount = all.filter(function (t) { return completed.indexOf(t) !== -1; }).length;
    var pct = all.length ? Math.round((doneCount / all.length) * 100) : 0;
    return { total: all.length, done: doneCount, pct: pct, all: all, completed: completed, custom: custom };
  }

  function openModal(titleText, buildBodyFn) {
    closeModal();
    var backdrop = el("div", { className: "apcv-modal-backdrop", id: "apcvModalBackdrop" });
    var modal = el("div", { className: "apcv-modal" });
    var head = el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } });
    head.appendChild(el("h3", { style: { margin: 0, fontSize: "17px", fontWeight: "800" } }, titleText));
    var xBtn = el("button", { type: "button", className: "apcv-btn" }, "Kapat");
    xBtn.addEventListener("click", closeModal);
    head.appendChild(xBtn);
    modal.appendChild(head);
    buildBodyFn(modal);
    backdrop.appendChild(modal);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);
  }

  function closeModal() {
    var existing = document.getElementById("apcvModalBackdrop");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function buildStudentSelect(selectedVal, includeAllLabel) {
    var sel = el("select", { className: "apcv-select apcv-select-inline" });
    if (includeAllLabel) {
      sel.appendChild(el("option", { value: "all" }, includeAllLabel));
    }
    var students = getStudents().filter(function (s) { return !s.archived; });
    students.forEach(function (s) {
      var opt = el("option", { value: s.id }, s.name + " (" + (s.examType || "YKS") + ")");
      if (selectedVal === s.id) opt.selected = true;
      sel.appendChild(opt);
    });
    if (!students.length && !includeAllLabel) {
      sel.appendChild(el("option", { value: "" }, "Öğrenci yok"));
    }
    return sel;
  }

  function renderWeekly(root) {
    var monday = getMonday(new Date(), state.weekOffset);
    var totalDays = 7 * state.weekDuration;
    var endDate = addDays(monday, totalDays - 1);

    var header = el("div", { className: "apcv-header" });
    header.appendChild(el("h2", { className: "apcv-title" }, "Haftalık Program"));

    var toolbar = el("div", { className: "apcv-toolbar" });
    var fsBtn = el("button", { type: "button", className: "apcv-btn" }, state.fullscreen ? "Normal Ekran" : "Tam Ekran");
    fsBtn.addEventListener("click", function () {
      state.fullscreen = !state.fullscreen;
      root.classList.toggle("apcv-fullscreen", state.fullscreen);
      renderActive();
    });
    toolbar.appendChild(fsBtn);

    var prevBtn = el("button", { type: "button", className: "apcv-btn" }, "< Önceki");
    prevBtn.addEventListener("click", function () {
      state.weekOffset -= 1;
      renderActive();
    });
    toolbar.appendChild(prevBtn);

    toolbar.appendChild(el("span", { className: "apcv-pill-navy" }, formatShortTR(monday) + " – " + formatShortTR(endDate) + " " + endDate.getFullYear()));

    var nextBtn = el("button", { type: "button", className: "apcv-btn" }, "Sonraki >");
    nextBtn.addEventListener("click", function () {
      state.weekOffset += 1;
      renderActive();
    });
    toolbar.appendChild(nextBtn);

    var durSelect = el("select", { className: "apcv-select apcv-select-inline", "aria-label": "Program Süresi" });
    [1, 2, 3, 4].forEach(function (w) {
      var opt = el("option", { value: String(w) }, "Süre: " + w + " Hf");
      if (state.weekDuration === w) opt.selected = true;
      durSelect.appendChild(opt);
    });
    durSelect.addEventListener("change", function () {
      state.weekDuration = Number(durSelect.value) || 1;
      renderActive();
    });
    toolbar.appendChild(durSelect);

    var pdfBtn = el("button", { type: "button", className: "apcv-btn" }, "PDF");
    pdfBtn.addEventListener("click", function () { window.print(); });
    toolbar.appendChild(pdfBtn);

    var bulkBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-primary" }, "Toplu Ata");
    bulkBtn.addEventListener("click", function () { openBulkAssignModal(monday); });
    toolbar.appendChild(bulkBtn);

    var addBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "+ Görev Ekle");
    addBtn.addEventListener("click", function () { openAddTaskModal(toISODate(monday)); });
    toolbar.appendChild(addBtn);

    header.appendChild(toolbar);
    root.appendChild(header);

    var filterBar = el("div", { className: "apcv-toolbar", style: { marginBottom: "14px" } });
    ["Tümü", "YKS", "LGS"].forEach(function (ex) {
      var p = el("button", { type: "button", className: "apcv-pill" + (state.weeklyExamFilter === ex ? " active" : "") }, ex);
      p.addEventListener("click", function () {
        state.weeklyExamFilter = ex;
        renderActive();
      });
      filterBar.appendChild(p);
    });

    var stuSel = buildStudentSelect(state.weeklyStudentFilter, "Tüm Öğrenciler");
    stuSel.addEventListener("change", function () {
      state.weeklyStudentFilter = stuSel.value;
      renderActive();
    });
    filterBar.appendChild(stuSel);
    root.appendChild(filterBar);

    var tasks = getTasks();
    var studentsMap = {};
    getStudents().forEach(function (s) { studentsMap[s.id] = s; });

    for (var w = 0; w < state.weekDuration; w++) {
      if (state.weekDuration > 1) {
        root.appendChild(el("div", { style: { fontWeight: "700", fontSize: "13px", margin: "10px 0 6px", color: "#4338ca" } }, (w + 1) + ". Hafta"));
      }
      var wrap = el("div", { className: "table-wrap" });
      var board = el("div", { className: "apcv-kanban" });

      for (var dIdx = 0; dIdx < 7; dIdx++) {
        (function (dayDate, dayLabel) {
          var iso = toISODate(dayDate);
          var col = el("div", { className: "apcv-col" });
          var colHead = el("div", { className: "apcv-col-head" });
          colHead.appendChild(el("span", null, dayLabel));
          colHead.appendChild(el("span", { style: { opacity: "0.85", fontSize: "12px" } }, formatShortTR(dayDate)));
          col.appendChild(colHead);

          var body = el("div", { className: "apcv-col-body" });
          var dayTasks = tasks.filter(function (t) {
            if (t.date !== iso) return false;
            if (state.weeklyStudentFilter !== "all" && t.studentId !== state.weeklyStudentFilter) return false;
            if (state.weeklyExamFilter !== "Tümü") {
              var st = studentsMap[t.studentId];
              var ex = t.examType || (st && st.examType) || "YKS";
              if (ex !== state.weeklyExamFilter) return false;
            }
            return true;
          });

          dayTasks.forEach(function (task) {
            var card = el("div", { className: "apcv-task" + (task.done ? " done" : "") });
            card.appendChild(el("div", { style: { fontWeight: "700", fontSize: "13px" } }, task.title));
            var stObj = studentsMap[task.studentId];
            var metaText = (stObj ? stObj.name : "Genel") + (task.duration ? " • " + task.duration + " dk" : "");
            card.appendChild(el("div", { style: { fontSize: "11px", color: "#57534e" } }, metaText));

            var acts = el("div", { style: { display: "flex", gap: "6px", marginTop: "4px" } });
            var toggleBtn = el("button", { type: "button", className: "apcv-btn", style: { padding: "3px 8px", fontSize: "11px" } }, task.done ? "Geri Al" : "Tamamla");
            toggleBtn.addEventListener("click", function () {
              var all = getTasks().map(function (x) {
                if (x.id === task.id) x.done = !x.done;
                return x;
              });
              saveTasks(all);
              renderActive();
            });
            var delBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-danger", style: { padding: "3px 8px", fontSize: "11px" } }, "Sil");
            delBtn.addEventListener("click", function () {
              saveTasks(getTasks().filter(function (x) { return x.id !== task.id; }));
              renderActive();
            });
            acts.appendChild(toggleBtn);
            acts.appendChild(delBtn);
            card.appendChild(acts);
            body.appendChild(card);
          });

          var quick = el("button", { type: "button", className: "apcv-quick-add" }, "+");
          quick.setAttribute("aria-label", dayLabel + " görev ekle");
          quick.addEventListener("click", function () { openAddTaskModal(iso); });
          body.appendChild(quick);

          col.appendChild(body);
          board.appendChild(col);
        })(addDays(monday, w * 7 + dIdx), DAYS_SHORT[dIdx]);
      }

      wrap.appendChild(board);
      root.appendChild(wrap);
    }
  }

  function openAddTaskModal(defaultDate) {
    openModal("Yeni Görev Ekle", function (modal) {
      var titleInput = el("input", { className: "apcv-input", type: "text", placeholder: "Örn: 40 Paragraf Sorusu" });
      var dateInput = el("input", { className: "apcv-input", type: "date", value: defaultDate || toISODate(new Date()) });
      var durInput = el("input", { className: "apcv-input", type: "number", value: "40", min: "5", max: "300" });
      var stuSel = buildStudentSelect(state.weeklyStudentFilter !== "all" ? state.weeklyStudentFilter : "", "Genel (Tüm Öğrenciler)");
      stuSel.className = "apcv-select";

      var f1 = el("label", { className: "apcv-field" }, "Görev Başlığı");
      f1.appendChild(titleInput);
      var f2 = el("label", { className: "apcv-field" }, "Öğrenci");
      f2.appendChild(stuSel);
      var f3 = el("label", { className: "apcv-field" }, "Tarih");
      f3.appendChild(dateInput);
      var f4 = el("label", { className: "apcv-field" }, "Süre (dk)");
      f4.appendChild(durInput);

      var saveBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "Kaydet");
      saveBtn.addEventListener("click", function () {
        var title = titleInput.value.trim();
        if (!title) return;
        var students = getStudents();
        var st = students.find(function (s) { return s.id === stuSel.value; });
        var list = getTasks();
        list.push({
          id: uid("task"),
          title: title,
          date: dateInput.value || toISODate(new Date()),
          studentId: stuSel.value === "all" ? "" : stuSel.value,
          examType: st ? st.examType : "YKS",
          duration: Number(durInput.value) || 30,
          done: false
        });
        saveTasks(list);
        closeModal();
        renderActive();
      });

      modal.appendChild(f1);
      modal.appendChild(f2);
      modal.appendChild(f3);
      modal.appendChild(f4);
      modal.appendChild(saveBtn);
    });
  }

  function openBulkAssignModal(monday) {
    openModal("Toplu Görev Ata", function (modal) {
      var titleInput = el("input", { className: "apcv-input", type: "text", placeholder: "Örn: Günlük 20 Problem" });
      var examSel = el("select", { className: "apcv-select" });
      ["Tümü", "YKS", "LGS"].forEach(function (ex) { examSel.appendChild(el("option", { value: ex }, ex)); });
      var daySel = el("select", { className: "apcv-select" });
      DAYS_SHORT.forEach(function (d, idx) {
        daySel.appendChild(el("option", { value: toISODate(addDays(monday, idx)) }, d + " (" + formatShortTR(addDays(monday, idx)) + ")"));
      });
      var durInput = el("input", { className: "apcv-input", type: "number", value: "30", min: "5" });

      var f1 = el("label", { className: "apcv-field" }, "Görev");
      f1.appendChild(titleInput);
      var f2 = el("label", { className: "apcv-field" }, "Hedef Sınav Grubu");
      f2.appendChild(examSel);
      var f3 = el("label", { className: "apcv-field" }, "Gün");
      f3.appendChild(daySel);
      var f4 = el("label", { className: "apcv-field" }, "Süre (dk)");
      f4.appendChild(durInput);

      var saveBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-primary" }, "Toplu Ekle");
      saveBtn.addEventListener("click", function () {
        var title = titleInput.value.trim();
        if (!title) return;
        var targets = getStudents().filter(function (s) {
          return !s.archived && (examSel.value === "Tümü" || s.examType === examSel.value);
        });
        var list = getTasks();
        if (!targets.length) {
          list.push({
            id: uid("task"),
            title: title,
            date: daySel.value,
            studentId: "",
            examType: examSel.value === "Tümü" ? "YKS" : examSel.value,
            duration: Number(durInput.value) || 30,
            done: false
          });
        } else {
          targets.forEach(function (st) {
            list.push({
              id: uid("task"),
              title: title,
              date: daySel.value,
              studentId: st.id,
              examType: st.examType || "YKS",
              duration: Number(durInput.value) || 30,
              done: false
            });
          });
        }
        saveTasks(list);
        closeModal();
        renderActive();
      });

      modal.appendChild(f1);
      modal.appendChild(f2);
      modal.appendChild(f3);
      modal.appendChild(f4);
      modal.appendChild(saveBtn);
    });
  }

  function renderDaily(root) {
    var header = el("div", { className: "apcv-header" });
    header.appendChild(el("h2", { className: "apcv-title" }, "Günlük Program"));

    var toolbar = el("div", { className: "apcv-toolbar" });
    var datePicker = el("input", { type: "date", className: "apcv-input", value: state.dailyDate, style: { width: "auto" } });
    datePicker.addEventListener("change", function () {
      if (datePicker.value) {
        state.dailyDate = datePicker.value;
        renderActive();
      }
    });
    toolbar.appendChild(datePicker);

    var pdfBtn = el("button", { type: "button", className: "apcv-btn" }, "PDF");
    pdfBtn.addEventListener("click", function () { window.print(); });
    toolbar.appendChild(pdfBtn);
    header.appendChild(toolbar);
    root.appendChild(header);

    var pillsBar = el("div", { className: "apcv-toolbar", style: { marginBottom: "10px" } });
    var allPill = el("button", { type: "button", className: "apcv-pill" + (state.dailyStudentFilter === "all" ? " active" : "") }, "Tüm Öğrenciler");
    allPill.addEventListener("click", function () {
      state.dailyStudentFilter = "all";
      renderActive();
    });
    pillsBar.appendChild(allPill);

    var activeStudents = getStudents().filter(function (s) { return !s.archived; });
    activeStudents.forEach(function (st) {
      var p = el("button", { type: "button", className: "apcv-pill" + (state.dailyStudentFilter === st.id ? " active" : "") }, st.name);
      p.addEventListener("click", function () {
        state.dailyStudentFilter = st.id;
        renderActive();
      });
      pillsBar.appendChild(p);
    });
    root.appendChild(pillsBar);

    var selDateObj = parseISODate(state.dailyDate);
    var monday = getMonday(selDateObj, 0);
    var strip = el("div", { className: "apcv-strip" });
    for (var i = 0; i < 7; i++) {
      (function (idx) {
        var d = addDays(monday, idx);
        var iso = toISODate(d);
        var cell = el("button", { type: "button", className: "apcv-strip-day" + (iso === state.dailyDate ? " active" : "") });
        cell.appendChild(el("div", null, DAYS_TR[idx]));
        cell.appendChild(el("div", { style: { fontSize: "11px", opacity: "0.8" } }, String(d.getDate())));
        cell.addEventListener("click", function () {
          state.dailyDate = iso;
          renderActive();
        });
        strip.appendChild(cell);
      })(i);
    }
    root.appendChild(strip);

    var dayTasks = getTasks().filter(function (t) {
      if (t.date !== state.dailyDate) return false;
      if (state.dailyStudentFilter !== "all" && t.studentId !== state.dailyStudentFilter) return false;
      return true;
    });

    var totalMin = dayTasks.reduce(function (acc, t) { return acc + (Number(t.duration) || 0); }, 0);
    var doneCount = dayTasks.filter(function (t) { return t.done; }).length;
    var pomodoros = Math.round(totalMin / 25);

    var cards = el("div", { className: "apcv-grid-3" });
    var c1 = el("div", { className: "apcv-card", style: { background: "#fef9c3", borderColor: "#fde047" } });
    c1.appendChild(el("div", { style: { fontSize: "11px", fontWeight: "800", color: "#854d0e" } }, "ÇALIŞMA SÜRESİ (POMODORO)"));
    c1.appendChild(el("div", { style: { fontSize: "22px", fontWeight: "800", marginTop: "6px" } }, totalMin + " dk (" + pomodoros + " Pomodoro)"));
    cards.appendChild(c1);

    var c2 = el("div", { className: "apcv-card", style: { background: "#dcfce7", borderColor: "#86efac" } });
    c2.appendChild(el("div", { style: { fontSize: "11px", fontWeight: "800", color: "#166534" } }, "GÖREVLER"));
    c2.appendChild(el("div", { style: { fontSize: "22px", fontWeight: "800", marginTop: "6px" } }, doneCount + " / " + dayTasks.length));
    cards.appendChild(c2);

    var notesMap = getDailyNotes();
    var noteKey = state.dailyDate + "_" + state.dailyStudentFilter;
    var c3 = el("div", { className: "apcv-card", style: { background: "#ede9fe", borderColor: "#c4b5fd" } });
    c3.appendChild(el("div", { style: { fontSize: "11px", fontWeight: "800", color: "#5b21b6", marginBottom: "6px" } }, "KOÇ NOTU"));
    var noteInput = el("input", { type: "text", className: "apcv-input", placeholder: "Bugün için koç notu...", value: notesMap[noteKey] || "" });
    noteInput.addEventListener("change", function () {
      var m = getDailyNotes();
      m[noteKey] = noteInput.value;
      saveDailyNotes(m);
    });
    c3.appendChild(noteInput);
    cards.appendChild(c3);
    root.appendChild(cards);

    var listCard = el("div", { className: "apcv-card" });
    if (!dayTasks.length) {
      var emptyWrap = el("div", { style: { textAlign: "center", padding: "24px 12px" } });
      emptyWrap.appendChild(el("div", { style: { fontSize: "15px", fontWeight: "700", marginBottom: "8px" } }, "Bugün için görev yok"));
      var goWeekly = el("button", { type: "button", className: "apcv-btn apcv-btn-primary" }, "Haftalık Program'dan görev planla →");
      goWeekly.addEventListener("click", function () { openView("weekly"); });
      emptyWrap.appendChild(goWeekly);
      listCard.appendChild(emptyWrap);
    } else {
      dayTasks.forEach(function (task) {
        var row = el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f5f5f4", gap: "10px" } });
        var left = el("div", { style: { display: "flex", alignItems: "center", gap: "10px" } });
        var cb = el("input", { type: "checkbox", checked: task.done });
        cb.addEventListener("change", function () {
          var all = getTasks().map(function (x) {
            if (x.id === task.id) x.done = cb.checked;
            return x;
          });
          saveTasks(all);
          renderActive();
        });
        left.appendChild(cb);
        left.appendChild(el("span", { style: { fontWeight: "600", textDecoration: task.done ? "line-through" : "none" } }, task.title));
        row.appendChild(left);
        row.appendChild(el("span", { style: { fontSize: "12px", color: "#57534e" } }, (task.duration || 30) + " dk"));
        listCard.appendChild(row);
      });
    }
    root.appendChild(listCard);
  }

  function renderSessions(root) {
    var header = el("div", { className: "apcv-header" });
    header.appendChild(el("h2", { className: "apcv-title" }, "Görüşmeler"));

    var toolbar = el("div", { className: "apcv-toolbar" });
    toolbar.appendChild(el("span", { className: "apcv-pill active" }, "Bu Hafta"));
    var addBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "+ Görüşme Ekle");
    addBtn.addEventListener("click", openAddSessionModal);
    toolbar.appendChild(addBtn);
    header.appendChild(toolbar);
    root.appendChild(header);

    var sessions = getSessions();
    var todayISO = toISODate(new Date());
    var mon = getMonday(new Date(), 0);
    var sun = addDays(mon, 6);
    var monISO = toISODate(mon);
    var sunISO = toISODate(sun);

    var todayList = sessions.filter(function (s) { return s.date === todayISO; });
    var doneCount = sessions.filter(function (s) { return s.done || s.completed; }).length;
    var upcoming = sessions.filter(function (s) { return !(s.done || s.completed) && s.date >= todayISO; }).sort(function (a, b) {
      return (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""));
    });
    var weekSessions = sessions.filter(function (s) { return s.date >= monISO && s.date <= sunISO; });

    var kpis = el("div", { className: "apcv-grid-4" });
    [
      { label: "BUGÜN PLANLI", val: String(todayList.length) },
      { label: "TAMAMLANAN", val: String(doneCount) },
      { label: "SIRADAKİ", val: upcoming.length ? (upcoming[0].time || upcoming[0].date) : "—" },
      { label: "BU HAFTA", val: String(weekSessions.length) }
    ].forEach(function (k) {
      var card = el("div", { className: "apcv-card" });
      card.appendChild(el("div", { style: { fontSize: "11px", fontWeight: "800", color: "#64748b" } }, k.label));
      card.appendChild(el("div", { style: { fontSize: "22px", fontWeight: "800", marginTop: "6px" } }, k.val));
      kpis.appendChild(card);
    });
    root.appendChild(kpis);

    var calCard = el("div", { className: "apcv-card", style: { marginBottom: "16px" } });
    var calHead = el("div", { className: "apcv-header", style: { marginBottom: "8px" } });
    var refDate = new Date();
    var viewMonth = new Date(refDate.getFullYear(), refDate.getMonth() + state.sessionsMonthOffset, 1);
    calHead.appendChild(el("h3", { style: { margin: 0, fontSize: "16px", fontWeight: "800" } }, "Takvim — " + MONTHS_FULL[viewMonth.getMonth()] + " " + viewMonth.getFullYear()));
    var calNav = el("div", { className: "apcv-toolbar" });
    var todayBtn = el("button", { type: "button", className: "apcv-btn" }, "Bugün");
    todayBtn.addEventListener("click", function () {
      state.sessionsMonthOffset = 0;
      state.sessionsSelectedDate = todayISO;
      renderActive();
    });
    var pBtn = el("button", { type: "button", className: "apcv-btn" }, "<");
    pBtn.addEventListener("click", function () { state.sessionsMonthOffset -= 1; renderActive(); });
    var nBtn = el("button", { type: "button", className: "apcv-btn" }, ">");
    nBtn.addEventListener("click", function () { state.sessionsMonthOffset += 1; renderActive(); });
    calNav.appendChild(todayBtn);
    calNav.appendChild(pBtn);
    calNav.appendChild(nBtn);
    calHead.appendChild(calNav);
    calCard.appendChild(calHead);

    var calGrid = el("div", { className: "apcv-cal-grid" });
    DAYS_SHORT.forEach(function (dn) {
      calGrid.appendChild(el("div", { style: { textAlign: "center", fontSize: "11px", fontWeight: "700", color: "#64748b" } }, dn));
    });
    var firstDay = viewMonth.getDay();
    var pad = firstDay === 0 ? 6 : firstDay - 1;
    for (var b = 0; b < pad; b++) calGrid.appendChild(el("div", null, ""));
    var daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
    for (var dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      (function (dn) {
        var cellDate = toISODate(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), dn));
        var count = sessions.filter(function (s) { return s.date === cellDate; }).length;
        var cell = el("div", { className: "apcv-cal-cell" + (cellDate === state.sessionsSelectedDate ? " active" : "") });
        cell.appendChild(el("span", { style: { fontWeight: "700" } }, String(dn)));
        if (count > 0) {
          cell.appendChild(el("span", { className: "apcv-badge", style: { background: "#10b981", color: "#ffffff", alignSelf: "flex-start" } }, count + " seans"));
        }
        cell.addEventListener("click", function () {
          state.sessionsSelectedDate = cellDate;
          renderActive();
        });
        calGrid.appendChild(cell);
      })(dayNum);
    }
    calCard.appendChild(calGrid);
    root.appendChild(calCard);

    var todaySection = el("div", { className: "apcv-card", style: { marginBottom: "16px" } });
    var tsHead = el("div", { className: "apcv-header", style: { marginBottom: "8px" } });
    tsHead.appendChild(el("h3", { style: { margin: 0, fontSize: "16px", fontWeight: "800" } }, "Bugünün Seansları"));
    var planBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-primary" }, "+ Yeni Görüşme Planla");
    planBtn.addEventListener("click", openAddSessionModal);
    tsHead.appendChild(planBtn);
    todaySection.appendChild(tsHead);
    renderSessionRows(todaySection, todayList);
    root.appendChild(todaySection);

    var weekSection = el("div", { className: "apcv-card" });
    weekSection.appendChild(el("h3", { style: { margin: "0 0 8px", fontSize: "16px", fontWeight: "800" } }, "Haftalık Tüm Seanslar"));
    renderSessionRows(weekSection, weekSessions);
    root.appendChild(weekSection);
  }

  function renderSessionRows(container, list) {
    if (!list.length) {
      container.appendChild(el("div", { style: { color: "#64748b", fontSize: "13px" } }, "Planlı görüşme bulunmuyor."));
      return;
    }
    list.forEach(function (s) {
      var row = el("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f5f5f4", gap: "8px" } });
      var info = el("div", null);
      info.appendChild(el("div", { style: { fontWeight: "700", fontSize: "13px" } }, (s.studentName || s.student || "Öğrenci") + " — " + (s.type || "Bireysel")));
      info.appendChild(el("div", { style: { fontSize: "12px", color: "#57534e" } }, (s.date || "") + " " + (s.time || "") + (s.notes ? " • " + s.notes : "")));
      row.appendChild(info);

      var acts = el("div", { style: { display: "flex", gap: "6px" } });
      var doneBtn = el("button", { type: "button", className: "apcv-btn" }, (s.done || s.completed) ? "Tamamlandı" : "Tamamla");
      doneBtn.addEventListener("click", function () {
        var all = getSessions().map(function (x) {
          if (x.id === s.id) x.done = !x.done;
          return x;
        });
        saveSessions(all);
        renderActive();
      });
      var delBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-danger" }, "Sil");
      delBtn.addEventListener("click", function () {
        saveSessions(getSessions().filter(function (x) { return x.id !== s.id; }));
        renderActive();
      });
      acts.appendChild(doneBtn);
      acts.appendChild(delBtn);
      row.appendChild(acts);
      container.appendChild(row);
    });
  }

  function openAddSessionModal() {
    openModal("Yeni Görüşme Planla", function (modal) {
      var stuSel = buildStudentSelect("", "");
      stuSel.className = "apcv-select";
      var dateInput = el("input", { type: "date", className: "apcv-input", value: state.sessionsSelectedDate || toISODate(new Date()) });
      var timeInput = el("input", { type: "time", className: "apcv-input", value: "16:00" });
      var typeSel = el("select", { className: "apcv-select" });
      ["Haftalık Değerlendirme", "Deneme Analizi", "Veli Görüşmesi", "Motivasyon"].forEach(function (t) {
        typeSel.appendChild(el("option", { value: t }, t));
      });
      var notesInput = el("textarea", { className: "apcv-textarea", rows: "3", placeholder: "Görüşme notları..." });

      var f1 = el("label", { className: "apcv-field" }, "Öğrenci");
      f1.appendChild(stuSel);
      var f2 = el("label", { className: "apcv-field" }, "Tarih");
      f2.appendChild(dateInput);
      var f3 = el("label", { className: "apcv-field" }, "Saat");
      f3.appendChild(timeInput);
      var f4 = el("label", { className: "apcv-field" }, "Görüşme Türü");
      f4.appendChild(typeSel);
      var f5 = el("label", { className: "apcv-field" }, "Notlar");
      f5.appendChild(notesInput);

      var saveBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "Görüşmeyi Kaydet");
      saveBtn.addEventListener("click", function () {
        var students = getStudents();
        var st = students.find(function (x) { return x.id === stuSel.value; });
        var list = getSessions();
        list.push({
          id: uid("sess"),
          studentId: stuSel.value,
          studentName: st ? st.name : "Öğrenci",
          date: dateInput.value || toISODate(new Date()),
          time: timeInput.value || "16:00",
          type: typeSel.value,
          notes: notesInput.value.trim(),
          done: false
        });
        saveSessions(list);
        closeModal();
        renderActive();
      });

      modal.appendChild(f1);
      modal.appendChild(f2);
      modal.appendChild(f3);
      modal.appendChild(f4);
      modal.appendChild(f5);
      modal.appendChild(saveBtn);
    });
  }

  function renderStudents(root) {
    var header = el("div", { className: "apcv-header" });
    header.appendChild(el("h2", { className: "apcv-title" }, "Öğrenciler"));

    var toolbar = el("div", { className: "apcv-toolbar" });
    var actTab = el("button", { type: "button", className: "apcv-pill" + (state.studentsTab === "active" ? " active" : "") }, "Aktif");
    actTab.addEventListener("click", function () { state.studentsTab = "active"; renderActive(); });
    var archTab = el("button", { type: "button", className: "apcv-pill" + (state.studentsTab === "archived" ? " active" : "") }, "Arşiv");
    archTab.addEventListener("click", function () { state.studentsTab = "archived"; renderActive(); });
    var addBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "+ Öğrenci Ekle");
    addBtn.addEventListener("click", openAddStudentModal);
    toolbar.appendChild(actTab);
    toolbar.appendChild(archTab);
    toolbar.appendChild(addBtn);
    header.appendChild(toolbar);
    root.appendChild(header);

    var filters = el("div", { className: "apcv-toolbar", style: { marginBottom: "14px" } });
    var searchInput = el("input", { type: "text", className: "apcv-input", placeholder: "Öğrenci ara...", value: state.studentsSearch, style: { maxWidth: "240px" } });
    searchInput.addEventListener("input", function () {
      state.studentsSearch = searchInput.value;
      renderActive();
    });
    filters.appendChild(searchInput);

    ["Tümü", "Riskli", "Orta Riskli", "Pasif"].forEach(function (rf) {
      var p = el("button", { type: "button", className: "apcv-pill" + (state.studentsRiskFilter === rf ? " active" : "") }, rf);
      p.addEventListener("click", function () { state.studentsRiskFilter = rf; renderActive(); });
      filters.appendChild(p);
    });
    root.appendChild(filters);

    var q = state.studentsSearch.trim().toLowerCase();
    var list = getStudents().filter(function (s) {
      var isArch = Boolean(s.archived);
      if (state.studentsTab === "active" && isArch) return false;
      if (state.studentsTab === "archived" && !isArch) return false;
      if (q && (s.name || "").toLowerCase().indexOf(q) === -1) return false;
      if (state.studentsRiskFilter !== "Tümü" && (s.risk || "Düzenli") !== state.studentsRiskFilter) return false;
      return true;
    });

    if (!list.length) {
      var emptyCard = el("div", { className: "apcv-card", style: { textAlign: "center", padding: "28px" } });
      emptyCard.appendChild(el("div", { style: { fontWeight: "700", marginBottom: "8px" } }, "Kayıtlı öğrenci bulunmuyor."));
      emptyCard.appendChild(el("div", { style: { fontSize: "13px", color: "#64748b" } }, "Başlamak için + Öğrenci Ekle düğmesini kullanabilirsiniz."));
      root.appendChild(emptyCard);
      return;
    }

    var grid = el("div", { className: "apcv-cards-grid" });
    list.forEach(function (st) {
      var card = el("div", { className: "apcv-card", style: { display: "flex", flexDirection: "column", gap: "10px" } });
      var top = el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" } });
      var left = el("div", { style: { display: "flex", alignItems: "center", gap: "10px" } });
      var initials = (st.name || "Ö").split(" ").map(function (w) { return w[0] || ""; }).join("").slice(0, 2).toUpperCase();
      left.appendChild(el("div", { style: { width: "38px", height: "38px", borderRadius: "999px", background: "#1e1b4b", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "13px", flexShrink: "0" } }, initials));
      var nameBox = el("div", null);
      nameBox.appendChild(el("div", { style: { fontWeight: "800", fontSize: "15px" } }, st.name));
      nameBox.appendChild(el("span", { className: "apcv-badge", style: { background: "#eef2ff", color: "#3730a3", marginTop: "2px" } }, st.examType || "YKS"));
      left.appendChild(nameBox);
      top.appendChild(left);
      top.appendChild(el("span", { className: "apcv-badge", style: { background: "#dcfce7", color: "#166534" } }, st.risk || "Düzenli"));
      card.appendChild(top);

      var prog = getStudentTopicProgress(st);
      var progWrap = el("div", null);
      progWrap.appendChild(el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" } }, "Konu İlerlemesi: %" + prog.pct));
      var bar = el("div", { className: "apcv-progress" });
      bar.appendChild(el("div", { className: "apcv-progress-fill", style: { width: prog.pct + "%" } }));
      progWrap.appendChild(bar);
      card.appendChild(progWrap);

      card.appendChild(el("div", { style: { fontSize: "12px", color: "#57534e" } }, "Kalan seans: " + (st.remainingSessions != null ? st.remainingSessions : (st.monthlySessions || 0))));

      var btns = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } });
      var msgBtn = el("button", { type: "button", className: "apcv-btn", style: { padding: "5px 8px", fontSize: "12px" } }, "Mesaj");
      msgBtn.addEventListener("click", function () {
        openModal(st.name + " — Mesaj", function (m) {
          var ta = el("textarea", { className: "apcv-textarea", rows: "3", placeholder: "Öğrenciye not / mesaj..." });
          var send = el("button", { type: "button", className: "apcv-btn apcv-btn-primary" }, "Kaydet");
          send.addEventListener("click", closeModal);
          m.appendChild(ta);
          m.appendChild(send);
        });
      });
      var taskBtn = el("button", { type: "button", className: "apcv-btn", style: { padding: "5px 8px", fontSize: "12px" } }, "Görev");
      taskBtn.addEventListener("click", function () {
        state.weeklyStudentFilter = st.id;
        openView("weekly");
      });
      var repBtn = el("button", { type: "button", className: "apcv-btn", style: { padding: "5px 8px", fontSize: "12px" } }, "Rapor");
      repBtn.addEventListener("click", function () {
        state.topicsSelectedStudentId = st.id;
        openView("topics");
      });
      var detBtn = el("button", { type: "button", className: "apcv-btn", style: { padding: "5px 8px", fontSize: "12px" } }, "Detay");
      detBtn.addEventListener("click", function () {
        openModal(st.name + " — Detay", function (m) {
          m.appendChild(el("div", null, "Sınav Türü: " + (st.examType || "YKS")));
          m.appendChild(el("div", null, "Aylık Seans: " + (st.monthlySessions || 0)));
          m.appendChild(el("div", null, "Konu Tamamlama: " + prog.done + " / " + prog.total + " (%" + prog.pct + ")"));
        });
      });
      var archBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-amber", style: { padding: "5px 8px", fontSize: "12px" } }, st.archived ? "Geri Yükle" : "Arşivle");
      archBtn.addEventListener("click", function () {
        var updated = getStudents().map(function (x) {
          if (x.id === st.id) x.archived = !x.archived;
          return x;
        });
        saveStudents(updated);
        renderActive();
      });

      btns.appendChild(msgBtn);
      btns.appendChild(taskBtn);
      btns.appendChild(repBtn);
      btns.appendChild(detBtn);
      btns.appendChild(archBtn);
      card.appendChild(btns);
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  function openAddStudentModal() {
    openModal("Yeni Öğrenci Ekle", function (modal) {
      var nameInput = el("input", { type: "text", className: "apcv-input", placeholder: "Ad Soyad" });
      var examSel = el("select", { className: "apcv-select" });
      ["YKS", "LGS"].forEach(function (ex) { examSel.appendChild(el("option", { value: ex }, ex)); });
      var sessInput = el("input", { type: "number", className: "apcv-input", value: "4", min: "1", max: "30" });

      var f1 = el("label", { className: "apcv-field" }, "Ad Soyad");
      f1.appendChild(nameInput);
      var f2 = el("label", { className: "apcv-field" }, "Sınav Türü");
      f2.appendChild(examSel);
      var f3 = el("label", { className: "apcv-field" }, "Aylık Seans");
      f3.appendChild(sessInput);

      var saveBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "Öğrenciyi Kaydet");
      saveBtn.addEventListener("click", function () {
        var name = nameInput.value.trim();
        if (!name) return;
        var list = getStudents();
        list.push({
          id: uid("stu"),
          name: name,
          examType: examSel.value,
          monthlySessions: Number(sessInput.value) || 4,
          remainingSessions: Number(sessInput.value) || 4,
          risk: "Düzenli",
          archived: false
        });
        saveStudents(list);
        closeModal();
        renderActive();
      });

      modal.appendChild(f1);
      modal.appendChild(f2);
      modal.appendChild(f3);
      modal.appendChild(saveBtn);
    });
  }

  function renderTopics(root) {
    var header = el("div", { className: "apcv-header" });
    header.appendChild(el("h2", { className: "apcv-title" }, "Konu Takibi"));
    root.appendChild(header);

    var layout = el("div", { className: "apcv-grid-2" });
    var leftCard = el("div", { className: "apcv-card" });
    var search = el("input", { type: "text", className: "apcv-input", placeholder: "Öğrenci ara...", value: state.topicsSearch, style: { marginBottom: "10px" } });
    search.addEventListener("input", function () {
      state.topicsSearch = search.value;
      renderActive();
    });
    leftCard.appendChild(search);

    var students = getStudents().filter(function (s) {
      return !s.archived && (!state.topicsSearch.trim() || (s.name || "").toLowerCase().indexOf(state.topicsSearch.trim().toLowerCase()) !== -1);
    });
    if (!students.length) {
      leftCard.appendChild(el("div", { style: { fontSize: "13px", color: "#64748b" } }, "Öğrenci bulunamadı."));
    } else {
      students.forEach(function (st) {
        var item = el("button", {
          type: "button",
          className: "apcv-btn" + (state.topicsSelectedStudentId === st.id ? " apcv-btn-primary" : ""),
          style: { width: "100%", justifyContent: "space-between", marginBottom: "6px" }
        });
        item.appendChild(el("span", null, st.name));
        item.appendChild(el("span", { style: { fontSize: "11px", opacity: "0.85" } }, st.examType || "YKS"));
        item.addEventListener("click", function () {
          state.topicsSelectedStudentId = st.id;
          renderActive();
        });
        leftCard.appendChild(item);
      });
    }
    layout.appendChild(leftCard);

    var rightCard = el("div", { className: "apcv-card" });
    var selected = getStudents().find(function (s) { return s.id === state.topicsSelectedStudentId; });
    if (!selected) {
      rightCard.appendChild(el("div", { style: { textAlign: "center", padding: "36px 12px", color: "#64748b", fontWeight: "700" } }, "Bir öğrenci seç"));
    } else {
      var prog = getStudentTopicProgress(selected);
      rightCard.appendChild(el("h3", { style: { margin: "0 0 8px", fontSize: "17px", fontWeight: "800" } }, selected.name + " (" + (selected.examType || "YKS") + ")"));
      rightCard.appendChild(el("div", { style: { fontSize: "13px", marginBottom: "6px" } }, "İlerleme: " + prog.done + " / " + prog.total + " (%" + prog.pct + ")"));
      var bar = el("div", { className: "apcv-progress", style: { marginBottom: "14px" } });
      bar.appendChild(el("div", { className: "apcv-progress-fill", style: { width: prog.pct + "%" } }));
      rightCard.appendChild(bar);

      prog.all.forEach(function (topicName) {
        var row = el("label", { style: { display: "flex", alignItems: "center", gap: "8px", padding: "6px 0", borderBottom: "1px solid #f5f5f4", fontSize: "13px", cursor: "pointer" } });
        var isDone = prog.completed.indexOf(topicName) !== -1;
        var cb = el("input", { type: "checkbox", checked: isDone });
        cb.addEventListener("change", function () {
          var map = getTopicsMap();
          var entry = map[selected.id] || { completed: [], custom: [] };
          if (cb.checked) {
            if (entry.completed.indexOf(topicName) === -1) entry.completed.push(topicName);
          } else {
            entry.completed = entry.completed.filter(function (t) { return t !== topicName; });
          }
          map[selected.id] = entry;
          saveTopicsMap(map);
          renderActive();
        });
        row.appendChild(cb);
        row.appendChild(el("span", null, topicName));
        rightCard.appendChild(row);
      });

      var addRow = el("div", { style: { display: "flex", gap: "8px", marginTop: "14px" } });
      var manualInput = el("input", { type: "text", className: "apcv-input", placeholder: "Yeni konu adı..." });
      var manualBtn = el("button", { type: "button", className: "apcv-btn apcv-btn-emerald" }, "+ Manuel konu ekle");
      manualBtn.addEventListener("click", function () {
        var val = manualInput.value.trim();
        if (!val) return;
        var map = getTopicsMap();
        var entry = map[selected.id] || { completed: [], custom: [] };
        if (entry.custom.indexOf(val) === -1) entry.custom.push(val);
        map[selected.id] = entry;
        saveTopicsMap(map);
        renderActive();
      });
      addRow.appendChild(manualInput);
      addRow.appendChild(manualBtn);
      rightCard.appendChild(addRow);
    }

    layout.appendChild(rightCard);
    root.appendChild(layout);
  }

  function renderActive() {
    if (!isRealAccount() || !state.activeView) return;
    injectStyles();
    var root = ensureRoot();
    clearEl(root);
    root.style.display = "block";
    var home = document.getElementById(HOME_ID);
    if (home) home.style.display = "none";

    if (state.activeView === "weekly") renderWeekly(root);
    else if (state.activeView === "daily") renderDaily(root);
    else if (state.activeView === "sessions") renderSessions(root);
    else if (state.activeView === "students") renderStudents(root);
    else if (state.activeView === "topics") renderTopics(root);
  }

  function openView(key) {
    if (!isRealAccount()) return;
    if (key === "home") {
      closeView();
      return;
    }
    if (["weekly", "daily", "sessions", "students", "topics"].indexOf(key) === -1) return;
    state.activeView = key;
    renderActive();
  }

  function closeView() {
    state.activeView = null;
    state.fullscreen = false;
    var root = document.getElementById(ROOT_ID);
    if (root) {
      root.classList.remove("apcv-fullscreen");
      root.style.display = "none";
    }
    var home = document.getElementById(HOME_ID);
    if (home) home.style.display = "";
  }

  function mapLabelToKey(text) {
    var t = String(text || "").trim();
    if (t.indexOf("Haftalık Program") !== -1) return "weekly";
    if (t.indexOf("Günlük Program") !== -1) return "daily";
    if (t.indexOf("Görüşmeler") !== -1) return "sessions";
    if (t.indexOf("Öğrenciler") !== -1) return "students";
    if (t.indexOf("Konu Takibi") !== -1) return "topics";
    if (t.indexOf("Ana Sayfa") !== -1) return "home";
    return null;
  }

  function bindSidebar() {
    document.addEventListener("click", function (e) {
      if (!isRealAccount()) return;
      var sidebar = document.getElementById(SIDEBAR_ID);
      if (!sidebar || !sidebar.contains(e.target)) return;
      var link = e.target.closest("a, button");
      if (!link) return;
      var key = mapLabelToKey(link.textContent);
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();
      if (key === "home") closeView();
      else openView(key);
    }, true);
  }

  window.AdimplanCoachViews = {
    open: openView,
    close: closeView,
    getActive: function () { return state.activeView; }
  };

  bindSidebar();
})();
