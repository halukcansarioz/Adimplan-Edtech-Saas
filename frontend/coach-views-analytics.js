(function () {
  "use strict";

  var ROOT_ID = "apCoachActiveView";
  var HOME_ID = "apCoachHomeDashboard";
  var SIDEBAR_ID = "apRealCoachSidebar";
  var STYLE_ID = "apCoachViewsAnalyticsStyles";

  var KEYS = {
    students: "adimplan_coach_students_v1",
    goals: "adimplan_coach_custom_goals_v1",
    studentResources: "adimplan_coach_student_resources_v1",
    library: "adimplan_coach_library_v1",
    customTopics: "adimplan_coach_custom_topics_v1",
    exams: "adimplan_coach_exams_v1",
    mistakes: "adimplan_coach_mistakes_v1"
  };

  var LIBRARY_TABS = [
    "LGS",
    "6. Sınıf",
    "7. Sınıf",
    "8. Sınıf",
    "9. Sınıf",
    "10. Sınıf",
    "11. Sınıf",
    "12. Sınıf",
    "YKS (TYT/AYT)",
    "KPSS Lisans",
    "KPSS Ön Lisans",
    "KPSS Orta Öğ.",
    "ALES",
    "DGS",
    "YDS",
    "TUS"
  ];

  var GOAL_TYPES = ["Soru Sayısı", "Net", "Konu %", "Çalışma Süresi dk"];
  var GOAL_PERIODS = ["Bu Hafta", "Bu Ay"];
  var EXAM_TYPES = ["TYT", "AYT", "LGS"];
  var MISTAKE_FILTERS = ["Tümü", "YKS", "LGS"];

  var state = {
    activeView: null,
    goalStudentId: "",
    goalTab: "active",
    resourceSearch: "",
    selectedStudentId: "",
    libraryTab: "LGS",
    examStudentId: "",
    mistakeSearch: "",
    mistakeExamFilter: "Tümü",
    mistakeStudentId: ""
  };

  function isRealAccount() {
    return document.documentElement && document.documentElement.classList.contains("real-account");
  }

  function readList(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeList(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.isArray(arr) ? arr : []));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function getStudents() {
    return readList(KEYS.students).map(function (s, idx) {
      var id = String(s.id || s.uid || s.email || idx);
      var name = String(s.name || s.fullName || s.displayName || s.email || "Öğrenci");
      var email = String(s.email || "");
      var exam = String(s.exam || s.examType || s.grade || "");
      return { id: id, name: name, email: email, exam: exam };
    });
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function createSvgIcon(kind) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "#ea580c");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (kind === "book") {
      var p1 = document.createElementNS(ns, "path");
      p1.setAttribute("d", "M4 19.5A2.5 2.5 0 0 1 6.5 17H20");
      var p2 = document.createElementNS(ns, "path");
      p2.setAttribute("d", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z");
      svg.appendChild(p1);
      svg.appendChild(p2);
    } else if (kind === "warning") {
      var w1 = document.createElementNS(ns, "path");
      w1.setAttribute("d", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z");
      var w2 = document.createElementNS(ns, "line");
      w2.setAttribute("x1", "12");
      w2.setAttribute("y1", "9");
      w2.setAttribute("x2", "12");
      w2.setAttribute("y2", "13");
      var w3 = document.createElementNS(ns, "line");
      w3.setAttribute("x1", "12");
      w3.setAttribute("y1", "17");
      w3.setAttribute("x2", "12.01");
      w3.setAttribute("y2", "17");
      svg.appendChild(w1);
      svg.appendChild(w2);
      svg.appendChild(w3);
    }
    return svg;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-cva-wrap{background:#faf9f6;min-height:100%;padding:20px;box-sizing:border-box;max-width:100%;overflow-x:hidden;color:#1f2937;font-family:inherit;}",
      ".ap-cva-wrap *,.ap-cva-modal-backdrop *{box-sizing:border-box;}",
      ".ap-cva-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;}",
      ".ap-cva-title-row{display:flex;align-items:center;gap:10px;min-width:0;}",
      ".ap-cva-icon-box{width:40px;height:40px;border-radius:12px;background:#fff7ed;border:1px solid #fed7aa;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}",
      ".ap-cva-title{margin:0;font-size:22px;font-weight:700;color:#111827;line-height:1.25;}",
      ".ap-cva-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}",
      ".ap-cva-btn{appearance:none;border:1px solid #e5e7eb;background:#ffffff;color:#1f2937;border-radius:10px;padding:9px 14px;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;line-height:1.2;transition:background .15s,border-color .15s;}",
      ".ap-cva-btn:hover{background:#f3f4f6;}",
      ".ap-cva-btn-primary{background:#ea580c;border-color:#ea580c;color:#ffffff;}",
      ".ap-cva-btn-primary:hover{background:#c2410c;border-color:#c2410c;}",
      ".ap-cva-btn-sm{padding:6px 10px;font-size:12px;border-radius:8px;}",
      ".ap-cva-btn-danger{color:#b91c1c;border-color:#fecaca;background:#fff5f5;}",
      ".ap-cva-btn-danger:hover{background:#fee2e2;}",
      ".ap-cva-card{background:#ffffff;border:1px solid #ebe6dc;border-radius:16px;padding:16px;box-shadow:0 1px 3px rgba(17,24,39,.04);margin-bottom:14px;max-width:100%;overflow:hidden;}",
      ".ap-cva-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:16px;}",
      ".ap-cva-input,.ap-cva-select{width:100%;max-width:100%;padding:9px 12px;border:1px solid #d1d5db;border-radius:10px;background:#ffffff;color:#111827;font-size:14px;font-family:inherit;}",
      ".ap-cva-toolbar .ap-cva-input,.ap-cva-toolbar .ap-cva-select{width:auto;min-width:180px;flex:1 1 200px;}",
      ".ap-cva-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;}",
      ".ap-cva-tabs-scroll{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:8px;padding-bottom:6px;margin-bottom:16px;-webkit-overflow-scrolling:touch;max-width:100%;}",
      ".ap-cva-tab{appearance:none;border:1px solid #e5e7eb;background:#ffffff;color:#4b5563;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;flex-shrink:0;}",
      ".ap-cva-tab.is-active{background:#ea580c;border-color:#ea580c;color:#ffffff;}",
      ".ap-cva-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;}",
      ".ap-cva-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px;margin-bottom:16px;}",
      ".ap-cva-stat-label{font-size:12px;color:#6b7280;margin-bottom:4px;font-weight:600;}",
      ".ap-cva-stat-val{font-size:22px;font-weight:700;color:#111827;}",
      ".ap-cva-progress-track{width:100%;height:10px;background:#f3f0e8;border-radius:999px;overflow:hidden;margin:8px 0;}",
      ".ap-cva-progress-fill{height:100%;background:#ea580c;border-radius:999px;transition:width .2s ease;}",
      ".ap-cva-meta{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:#6b7280;margin-top:4px;}",
      ".ap-cva-badge{display:inline-flex;align-items:center;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:600;background:#fff7ed;color:#c2410c;border:1px solid #fed7aa;}",
      ".ap-cva-empty{background:#ffffff;border:1px dashed #d6cfc2;border-radius:16px;padding:28px 18px;text-align:center;color:#6b7280;font-size:14px;}",
      ".ap-cva-student-card{cursor:pointer;transition:border-color .15s,box-shadow .15s;}",
      ".ap-cva-student-card.is-selected{border-color:#ea580c;box-shadow:0 0 0 2px rgba(234,88,12,.15);}",
      ".ap-cva-modal-backdrop{position:fixed;inset:0;background:rgba(17,24,39,.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;}",
      ".ap-cva-modal{background:#ffffff;border-radius:16px;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 20px 40px rgba(0,0,0,.18);}",
      ".ap-cva-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;}",
      ".ap-cva-modal-title{margin:0;font-size:18px;font-weight:700;color:#111827;}",
      ".ap-cva-field{margin-bottom:12px;}",
      ".ap-cva-label{display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:5px;}",
      ".ap-cva-row-between{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}",
      "@media (max-width:480px){.ap-cva-wrap{padding:12px;}.ap-cva-title{font-size:19px;}.ap-cva-card{padding:14px;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function openModal(titleText, buildBody) {
    var existing = document.getElementById("apCvaModalBackdrop");
    if (existing) existing.remove();

    var backdrop = el("div", "ap-cva-modal-backdrop");
    backdrop.id = "apCvaModalBackdrop";

    var modal = el("div", "ap-cva-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    var head = el("div", "ap-cva-modal-head");
    head.appendChild(el("h3", "ap-cva-modal-title", titleText));
    var closeBtn = el("button", "ap-cva-btn ap-cva-btn-sm", "Kapat");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", function () {
      backdrop.remove();
    });
    head.appendChild(closeBtn);
    modal.appendChild(head);

    var body = el("div");
    buildBody(body, function () {
      backdrop.remove();
    });
    modal.appendChild(body);

    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop) backdrop.remove();
    });

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
  }

  function makeSelect(options, selectedVal, placeholder) {
    var select = el("select", "ap-cva-select");
    if (placeholder) {
      var opt0 = el("option", "", placeholder);
      opt0.value = "";
      select.appendChild(opt0);
    }
    options.forEach(function (opt) {
      var o = el("option", "", typeof opt === "string" ? opt : opt.label);
      o.value = typeof opt === "string" ? opt : opt.value;
      if (o.value === selectedVal) o.selected = true;
      select.appendChild(o);
    });
    return select;
  }

  function makeField(labelText, inputEl) {
    var wrap = el("div", "ap-cva-field");
    var lbl = el("label", "ap-cva-label", labelText);
    wrap.appendChild(lbl);
    wrap.appendChild(inputEl);
    return wrap;
  }

  function studentSelectOptions(students) {
    return students.map(function (s) {
      return { value: s.id, label: s.name + (s.email ? " (" + s.email + ")" : "") };
    });
  }

  function findStudentName(students, id, fallback) {
    for (var i = 0; i < students.length; i++) {
      if (students[i].id === id) return students[i].name;
    }
    return fallback || "Öğrenci";
  }

  // 1. Hedefler
  function renderGoals(root) {
    var students = getStudents();
    var goals = readList(KEYS.goals);

    var header = el("div", "ap-cva-header");
    var titleRow = el("div", "ap-cva-title-row");
    titleRow.appendChild(el("h2", "ap-cva-title", "Hedefler"));
    header.appendChild(titleRow);

    var addBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Yeni Hedef");
    addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      openGoalModal(students, root);
    });
    header.appendChild(addBtn);
    root.appendChild(header);

    var toolbar = el("div", "ap-cva-toolbar");
    var studentFilter = makeSelect(studentSelectOptions(students), state.goalStudentId, "ÖĞRENCİ SEÇ");
    studentFilter.addEventListener("change", function () {
      state.goalStudentId = studentFilter.value;
      renderCurrentView();
    });
    toolbar.appendChild(studentFilter);
    root.appendChild(toolbar);

    var filteredByStudent = goals.filter(function (g) {
      return !state.goalStudentId || g.studentId === state.goalStudentId;
    });
    var activeGoals = filteredByStudent.filter(function (g) {
      return g.status !== "completed";
    });
    var pastGoals = filteredByStudent.filter(function (g) {
      return g.status === "completed";
    });

    var tabs = el("div", "ap-cva-tabs");
    var activeTabBtn = el("button", "ap-cva-tab" + (state.goalTab === "active" ? " is-active" : ""), "Aktif (" + activeGoals.length + ")");
    activeTabBtn.type = "button";
    activeTabBtn.addEventListener("click", function () {
      state.goalTab = "active";
      renderCurrentView();
    });
    var pastTabBtn = el("button", "ap-cva-tab" + (state.goalTab === "past" ? " is-active" : ""), "Geçmiş (" + pastGoals.length + ")");
    pastTabBtn.type = "button";
    pastTabBtn.addEventListener("click", function () {
      state.goalTab = "past";
      renderCurrentView();
    });
    tabs.appendChild(activeTabBtn);
    tabs.appendChild(pastTabBtn);
    root.appendChild(tabs);

    var list = state.goalTab === "active" ? activeGoals : pastGoals;
    if (list.length === 0) {
      var emptyMsg = state.goalTab === "active"
        ? "Aktif hedef yok. + Yeni Hedef ile başlayabilirsin."
        : "Geçmiş hedef yok.";
      root.appendChild(el("div", "ap-cva-empty", emptyMsg));
      return;
    }

    list.forEach(function (g) {
      var card = el("div", "ap-cva-card");
      var top = el("div", "ap-cva-row-between");
      var left = el("div");
      left.appendChild(el("strong", "", g.subject + " — " + g.type));
      var meta = el("div", "ap-cva-meta");
      meta.appendChild(el("span", "ap-cva-badge", g.period));
      meta.appendChild(el("span", "", findStudentName(students, g.studentId, g.studentName)));
      left.appendChild(meta);
      top.appendChild(left);

      var targetNum = Math.max(1, Number(g.target) || 1);
      var currentNum = Math.max(0, Number(g.current) || 0);
      var pct = Math.min(100, Math.round((currentNum / targetNum) * 100));
      top.appendChild(el("strong", "", currentNum + " / " + targetNum + " (" + pct + "%)"));
      card.appendChild(top);

      var track = el("div", "ap-cva-progress-track");
      var fill = el("div", "ap-cva-progress-fill");
      fill.style.width = pct + "%";
      track.appendChild(fill);
      card.appendChild(track);

      var btnRow = el("div", "ap-cva-actions");
      if (g.status !== "completed") {
        var incBtn = el("button", "ap-cva-btn ap-cva-btn-sm", "+ İlerleme Ekle");
        incBtn.type = "button";
        incBtn.addEventListener("click", function () {
          var step = g.type === "Net" ? 1 : Math.max(1, Math.round(targetNum * 0.1));
          var all = readList(KEYS.goals);
          all.forEach(function (item) {
            if (item.id === g.id) {
              item.current = Math.min(targetNum, (Number(item.current) || 0) + step);
              if (item.current >= targetNum) item.status = "completed";
            }
          });
          writeList(KEYS.goals, all);
          renderCurrentView();
        });
        btnRow.appendChild(incBtn);

        var doneBtn = el("button", "ap-cva-btn ap-cva-btn-sm", "Tamamla");
        doneBtn.type = "button";
        doneBtn.addEventListener("click", function () {
          var all = readList(KEYS.goals);
          all.forEach(function (item) {
            if (item.id === g.id) item.status = "completed";
          });
          writeList(KEYS.goals, all);
          renderCurrentView();
        });
        btnRow.appendChild(doneBtn);
      }

      var delBtn = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Sil");
      delBtn.type = "button";
      delBtn.addEventListener("click", function () {
        var all = readList(KEYS.goals).filter(function (item) { return item.id !== g.id; });
        writeList(KEYS.goals, all);
        renderCurrentView();
      });
      btnRow.appendChild(delBtn);
      card.appendChild(btnRow);

      root.appendChild(card);
    });
  }

  function openGoalModal(students) {
    openModal("Yeni Hedef", function (body, close) {
      var form = el("form");
      var stuSel = makeSelect(
        studentSelectOptions(students),
        state.goalStudentId || (students[0] ? students[0].id : ""),
        students.length ? "Öğrenci seçin" : "Kayıtlı öğrenci yok"
      );
      var subjIn = el("input", "ap-cva-input");
      subjIn.type = "text";
      subjIn.required = true;
      subjIn.placeholder = "Örn: Matematik";

      var typeSel = makeSelect(GOAL_TYPES, GOAL_TYPES[0]);
      var periodSel = makeSelect(GOAL_PERIODS, GOAL_PERIODS[0]);
      var targetIn = el("input", "ap-cva-input");
      targetIn.type = "number";
      targetIn.min = "1";
      targetIn.step = "any";
      targetIn.required = true;
      targetIn.placeholder = "Örn: 100";

      form.appendChild(makeField("Öğrenci", stuSel));
      form.appendChild(makeField("Ders", subjIn));
      form.appendChild(makeField("Hedef Türü", typeSel));
      form.appendChild(makeField("Dönem", periodSel));
      form.appendChild(makeField("Hedef Sayı", targetIn));

      var submitBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "Hedefi Kaydet");
      submitBtn.type = "submit";
      form.appendChild(submitBtn);

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var list = readList(KEYS.goals);
        list.unshift({
          id: uid("goal"),
          studentId: stuSel.value,
          studentName: findStudentName(students, stuSel.value, "Genel"),
          subject: subjIn.value.trim(),
          type: typeSel.value,
          period: periodSel.value,
          target: Number(targetIn.value) || 1,
          current: 0,
          status: "active",
          createdAt: new Date().toISOString()
        });
        writeList(KEYS.goals, list);
        close();
        renderCurrentView();
      });

      body.appendChild(form);
    });
  }

  // 2. Kaynaklar
  function renderResources(root) {
    var students = getStudents();
    var assignments = readList(KEYS.studentResources);
    var libraryBooks = readList(KEYS.library);

    var header = el("div", "ap-cva-header");
    var titleRow = el("div", "ap-cva-title-row");
    var iconBox = el("span", "ap-cva-icon-box");
    iconBox.appendChild(createSvgIcon("book"));
    titleRow.appendChild(iconBox);
    titleRow.appendChild(el("h2", "ap-cva-title", "Kaynaklar"));
    header.appendChild(titleRow);
    root.appendChild(header);

    var toolbar = el("div", "ap-cva-toolbar");
    var searchIn = el("input", "ap-cva-input");
    searchIn.type = "search";
    searchIn.placeholder = "Öğrenci adı veya e-posta ile ara...";
    searchIn.value = state.resourceSearch;
    searchIn.addEventListener("input", function () {
      state.resourceSearch = searchIn.value;
      renderCurrentView();
    });
    toolbar.appendChild(searchIn);
    root.appendChild(toolbar);

    var q = state.resourceSearch.trim().toLowerCase();
    var filtered = students.filter(function (s) {
      if (!q) return true;
      return s.name.toLowerCase().indexOf(q) !== -1 || s.email.toLowerCase().indexOf(q) !== -1;
    });

    root.appendChild(el("h3", "ap-cva-stat-label", "Öğrencilerim (" + filtered.length + ")"));

    if (filtered.length === 0) {
      root.appendChild(el("div", "ap-cva-empty", "Eşleşen kayıtlı öğrenci bulunamadı."));
      return;
    }

    var grid = el("div", "ap-cva-grid");
    filtered.forEach(function (s) {
      var card = el("div", "ap-cva-card ap-cva-student-card" + (state.selectedStudentId === s.id ? " is-selected" : ""));
      card.appendChild(el("strong", "", s.name));
      if (s.email) card.appendChild(el("div", "ap-cva-meta", s.email));
      var count = assignments.filter(function (a) { return a.studentId === s.id; }).length;
      var meta = el("div", "ap-cva-meta");
      meta.appendChild(el("span", "ap-cva-badge", count + " Kaynak"));
      card.appendChild(meta);
      card.addEventListener("click", function () {
        state.selectedStudentId = s.id;
        renderCurrentView();
      });
      grid.appendChild(card);
    });
    root.appendChild(grid);

    if (state.selectedStudentId) {
      var selectedStu = null;
      for (var i = 0; i < students.length; i++) {
        if (students[i].id === state.selectedStudentId) selectedStu = students[i];
      }
      if (selectedStu) {
        var detailCard = el("div", "ap-cva-card");
        detailCard.appendChild(el("h3", "ap-cva-modal-title", selectedStu.name + " — Atanan Kaynaklar"));

        var stuRes = assignments.filter(function (a) { return a.studentId === selectedStu.id; });
        if (stuRes.length === 0) {
          detailCard.appendChild(el("p", "ap-cva-meta", "Bu öğrenciye henüz kaynak atanmamış."));
        } else {
          stuRes.forEach(function (res) {
            var itemBox = el("div", "ap-cva-card");
            var row = el("div", "ap-cva-row-between");
            row.appendChild(el("strong", "", res.bookName + (res.subject ? " (" + res.subject + ")" : "")));
            var totalT = Math.max(1, Number(res.totalTests) || 1);
            var doneT = Math.max(0, Number(res.completedTests) || 0);
            var pct = Math.min(100, Math.round((doneT / totalT) * 100));
            row.appendChild(el("span", "", doneT + " / " + totalT + " Test (" + pct + "%)"));
            itemBox.appendChild(row);

            var track = el("div", "ap-cva-progress-track");
            var fill = el("div", "ap-cva-progress-fill");
            fill.style.width = pct + "%";
            track.appendChild(fill);
            itemBox.appendChild(track);

            var btns = el("div", "ap-cva-actions");
            var plusBtn = el("button", "ap-cva-btn ap-cva-btn-sm", "+1 Test");
            plusBtn.type = "button";
            plusBtn.addEventListener("click", function () {
              var all = readList(KEYS.studentResources);
              all.forEach(function (x) {
                if (x.id === res.id) x.completedTests = Math.min(totalT, (Number(x.completedTests) || 0) + 1);
              });
              writeList(KEYS.studentResources, all);
              renderCurrentView();
            });
            var rmBtn = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Kaldır");
            rmBtn.type = "button";
            rmBtn.addEventListener("click", function () {
              var all = readList(KEYS.studentResources).filter(function (x) { return x.id !== res.id; });
              writeList(KEYS.studentResources, all);
              renderCurrentView();
            });
            btns.appendChild(plusBtn);
            btns.appendChild(rmBtn);
            itemBox.appendChild(btns);
            detailCard.appendChild(itemBox);
          });
        }

        var assignForm = el("form");
        assignForm.appendChild(el("h4", "ap-cva-label", "+ Kaynak Ata"));
        if (libraryBooks.length > 0) {
          var libSel = makeSelect(
            libraryBooks.map(function (b) { return { value: b.id, label: b.bookName + " (" + b.subject + ")" }; }),
            "",
            "Kütüphaneden seç (opsiyonel)"
          );
          libSel.addEventListener("change", function () {
            for (var k = 0; k < libraryBooks.length; k++) {
              if (libraryBooks[k].id === libSel.value) {
                bookIn.value = libraryBooks[k].bookName;
                subjIn.value = libraryBooks[k].subject || "";
                testsIn.value = String(libraryBooks[k].totalTests || 10);
              }
            }
          });
          assignForm.appendChild(makeField("Kütüphane Kitabı", libSel));
        }

        var bookIn = el("input", "ap-cva-input");
        bookIn.type = "text";
        bookIn.required = true;
        bookIn.placeholder = "Kaynak / Kitap Adı";

        var subjIn = el("input", "ap-cva-input");
        subjIn.type = "text";
        subjIn.placeholder = "Ders (Örn: TYT Matematik)";

        var testsIn = el("input", "ap-cva-input");
        testsIn.type = "number";
        testsIn.min = "1";
        testsIn.required = true;
        testsIn.value = "20";

        assignForm.appendChild(makeField("Kitap Adı", bookIn));
        assignForm.appendChild(makeField("Ders", subjIn));
        assignForm.appendChild(makeField("Toplam Test", testsIn));

        var assignBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Kaynak Ata");
        assignBtn.type = "submit";
        assignForm.appendChild(assignBtn);

        assignForm.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var all = readList(KEYS.studentResources);
          all.push({
            id: uid("sres"),
            studentId: selectedStu.id,
            bookName: bookIn.value.trim(),
            subject: subjIn.value.trim(),
            totalTests: Number(testsIn.value) || 1,
            completedTests: 0,
            assignedAt: new Date().toISOString()
          });
          writeList(KEYS.studentResources, all);
          renderCurrentView();
        });

        detailCard.appendChild(assignForm);
        root.appendChild(detailCard);
      }
    }
  }

  // 3. Kaynak Kütüphanem
  function renderLibrary(root) {
    var books = readList(KEYS.library);

    var header = el("div", "ap-cva-header");
    header.appendChild(el("h2", "ap-cva-title", "Kaynak Kütüphanem"));
    var actions = el("div", "ap-cva-actions");

    var topicsBtn = el("button", "ap-cva-btn", "Özel Konularım");
    topicsBtn.type = "button";
    topicsBtn.addEventListener("click", openCustomTopicsModal);

    var addBookBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Kaynak Ekle");
    addBookBtn.type = "button";
    addBookBtn.addEventListener("click", openLibraryModal);

    actions.appendChild(topicsBtn);
    actions.appendChild(addBookBtn);
    header.appendChild(actions);
    root.appendChild(header);

    var tabsWrap = el("div", "ap-cva-tabs-scroll");
    LIBRARY_TABS.forEach(function (tabName) {
      var btn = el("button", "ap-cva-tab" + (state.libraryTab === tabName ? " is-active" : ""), tabName);
      btn.type = "button";
      btn.addEventListener("click", function () {
        state.libraryTab = tabName;
        renderCurrentView();
      });
      tabsWrap.appendChild(btn);
    });
    root.appendChild(tabsWrap);

    var filtered = books.filter(function (b) {
      return b.grade === state.libraryTab;
    });

    if (filtered.length === 0) {
      var empty = el("div", "ap-cva-empty");
      empty.appendChild(el("p", "", state.libraryTab + " kategorisinde henüz kaynak yok."));
      var emptyAdd = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Kaynak Ekle");
      emptyAdd.type = "button";
      emptyAdd.addEventListener("click", openLibraryModal);
      empty.appendChild(emptyAdd);
      root.appendChild(empty);
      return;
    }

    var grid = el("div", "ap-cva-grid");
    filtered.forEach(function (b) {
      var card = el("div", "ap-cva-card");
      card.appendChild(el("strong", "", b.bookName));
      var meta = el("div", "ap-cva-meta");
      if (b.publisher) meta.appendChild(el("span", "", b.publisher));
      if (b.subject) meta.appendChild(el("span", "ap-cva-badge", b.subject));
      meta.appendChild(el("span", "", (b.totalTests || 0) + " Test"));
      card.appendChild(meta);

      var act = el("div", "ap-cva-actions");
      act.style.marginTop = "10px";
      var del = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Sil");
      del.type = "button";
      del.addEventListener("click", function () {
        var next = readList(KEYS.library).filter(function (x) { return x.id !== b.id; });
        writeList(KEYS.library, next);
        renderCurrentView();
      });
      act.appendChild(del);
      card.appendChild(act);
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  function openLibraryModal() {
    openModal("+ Kaynak Ekle", function (body, close) {
      var form = el("form");
      var nameIn = el("input", "ap-cva-input");
      nameIn.type = "text";
      nameIn.required = true;
      nameIn.placeholder = "Örn: Orijinal TYT Matematik";

      var pubIn = el("input", "ap-cva-input");
      pubIn.type = "text";
      pubIn.placeholder = "Yayınevi";

      var gradeSel = makeSelect(LIBRARY_TABS, state.libraryTab);
      var subjIn = el("input", "ap-cva-input");
      subjIn.type = "text";
      subjIn.required = true;
      subjIn.placeholder = "Ders";

      var testsIn = el("input", "ap-cva-input");
      testsIn.type = "number";
      testsIn.min = "1";
      testsIn.required = true;
      testsIn.value = "20";

      form.appendChild(makeField("Kitap Adı", nameIn));
      form.appendChild(makeField("Yayınevi", pubIn));
      form.appendChild(makeField("Sınıf/Sınav", gradeSel));
      form.appendChild(makeField("Ders", subjIn));
      form.appendChild(makeField("Toplam Test", testsIn));

      var saveBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "Kaydet");
      saveBtn.type = "submit";
      form.appendChild(saveBtn);

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var list = readList(KEYS.library);
        list.unshift({
          id: uid("lib"),
          bookName: nameIn.value.trim(),
          publisher: pubIn.value.trim(),
          grade: gradeSel.value,
          subject: subjIn.value.trim(),
          totalTests: Number(testsIn.value) || 1
        });
        writeList(KEYS.library, list);
        state.libraryTab = gradeSel.value;
        close();
        renderCurrentView();
      });
      body.appendChild(form);
    });
  }

  function openCustomTopicsModal() {
    openModal("Özel Konularım", function (body) {
      function drawTopics() {
        clearNode(body);
        var topics = readList(KEYS.customTopics);
        var form = el("form");
        var subjIn = el("input", "ap-cva-input");
        subjIn.type = "text";
        subjIn.required = true;
        subjIn.placeholder = "Ders (Örn: Fizik)";

        var topicIn = el("input", "ap-cva-input");
        topicIn.type = "text";
        topicIn.required = true;
        topicIn.placeholder = "Özel Konu Adı";

        form.appendChild(makeField("Ders", subjIn));
        form.appendChild(makeField("Konu", topicIn));
        var addBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "Konu Ekle");
        addBtn.type = "submit";
        form.appendChild(addBtn);

        form.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var all = readList(KEYS.customTopics);
          all.unshift({ id: uid("topic"), subject: subjIn.value.trim(), topic: topicIn.value.trim() });
          writeList(KEYS.customTopics, all);
          drawTopics();
        });
        body.appendChild(form);

        if (topics.length === 0) {
          body.appendChild(el("p", "ap-cva-meta", "Henüz özel konu eklenmedi."));
        } else {
          topics.forEach(function (t) {
            var row = el("div", "ap-cva-card ap-cva-row-between");
            row.style.marginTop = "10px";
            row.appendChild(el("span", "", t.subject + " — " + t.topic));
            var rm = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Sil");
            rm.type = "button";
            rm.addEventListener("click", function () {
              writeList(KEYS.customTopics, readList(KEYS.customTopics).filter(function (x) { return x.id !== t.id; }));
              drawTopics();
            });
            row.appendChild(rm);
            body.appendChild(row);
          });
        }
      }
      drawTopics();
    });
  }

  // 4. Deneme Analitiği
  function renderExams(root) {
    var students = getStudents();
    var exams = readList(KEYS.exams);

    var header = el("div", "ap-cva-header");
    header.appendChild(el("h2", "ap-cva-title", "Deneme Analitiği"));
    var addBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Deneme Ekle");
    addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      openExamModal(students);
    });
    header.appendChild(addBtn);
    root.appendChild(header);

    var toolbar = el("div", "ap-cva-toolbar");
    var stuSel = makeSelect(studentSelectOptions(students), state.examStudentId, "Tüm Öğrenciler");
    stuSel.addEventListener("change", function () {
      state.examStudentId = stuSel.value;
      renderCurrentView();
    });
    toolbar.appendChild(stuSel);
    root.appendChild(toolbar);

    var filtered = exams.filter(function (ex) {
      return !state.examStudentId || ex.studentId === state.examStudentId;
    });

    if (filtered.length === 0) {
      root.appendChild(el("div", "ap-cva-empty", "Henüz genel deneme kaydı yok. Öğrencilerin deneme girince burada analiz görünür."));
      return;
    }

    var nets = filtered.map(function (ex) { return Number(ex.net) || 0; });
    var sum = nets.reduce(function (a, b) { return a + b; }, 0);
    var avg = (sum / nets.length).toFixed(2);
    var maxNet = Math.max.apply(null, nets);

    var stats = el("div", "ap-cva-stats");
    var c1 = el("div", "ap-cva-card");
    c1.appendChild(el("div", "ap-cva-stat-label", "Ortalama Net"));
    c1.appendChild(el("div", "ap-cva-stat-val", avg));
    var c2 = el("div", "ap-cva-card");
    c2.appendChild(el("div", "ap-cva-stat-label", "En Yüksek Net"));
    c2.appendChild(el("div", "ap-cva-stat-val", String(maxNet)));
    var c3 = el("div", "ap-cva-card");
    c3.appendChild(el("div", "ap-cva-stat-label", "Toplam Deneme"));
    c3.appendChild(el("div", "ap-cva-stat-val", String(filtered.length)));
    stats.appendChild(c1);
    stats.appendChild(c2);
    stats.appendChild(c3);
    root.appendChild(stats);

    var trendCard = el("div", "ap-cva-card");
    trendCard.appendChild(el("h3", "ap-cva-label", "Net Trendi"));
    var scaleMax = Math.max(120, maxNet, 1);

    filtered.slice().sort(function (a, b) {
      return String(a.date || "").localeCompare(String(b.date || ""));
    }).forEach(function (ex) {
      var row = el("div", "ap-cva-field");
      var top = el("div", "ap-cva-row-between");
      var info = el("div");
      info.appendChild(el("strong", "", ex.examName));
      var meta = el("div", "ap-cva-meta");
      meta.appendChild(el("span", "ap-cva-badge", ex.type || "TYT"));
      meta.appendChild(el("span", "", findStudentName(students, ex.studentId, ex.studentName)));
      if (ex.date) meta.appendChild(el("span", "", ex.date));
      info.appendChild(meta);
      top.appendChild(info);

      var right = el("div", "ap-cva-actions");
      right.appendChild(el("strong", "", String(ex.net) + " Net"));
      var del = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Sil");
      del.type = "button";
      del.addEventListener("click", function () {
        writeList(KEYS.exams, readList(KEYS.exams).filter(function (x) { return x.id !== ex.id; }));
        renderCurrentView();
      });
      right.appendChild(del);
      top.appendChild(right);
      row.appendChild(top);

      var pct = Math.max(0, Math.min(100, Math.round(((Number(ex.net) || 0) / scaleMax) * 100)));
      var track = el("div", "ap-cva-progress-track");
      var fill = el("div", "ap-cva-progress-fill");
      fill.style.width = pct + "%";
      track.appendChild(fill);
      row.appendChild(track);
      trendCard.appendChild(row);
    });
    root.appendChild(trendCard);
  }

  function openExamModal(students) {
    openModal("+ Deneme Ekle", function (body, close) {
      var form = el("form");
      var stuSel = makeSelect(
        studentSelectOptions(students),
        state.examStudentId || (students[0] ? students[0].id : ""),
        students.length ? "Öğrenci seçin" : "Kayıtlı öğrenci yok"
      );
      var nameIn = el("input", "ap-cva-input");
      nameIn.type = "text";
      nameIn.required = true;
      nameIn.placeholder = "Örn: Özdebir TYT-1";

      var dateIn = el("input", "ap-cva-input");
      dateIn.type = "date";
      dateIn.required = true;

      var typeSel = makeSelect(EXAM_TYPES, "TYT");
      var netIn = el("input", "ap-cva-input");
      netIn.type = "number";
      netIn.step = "0.25";
      netIn.required = true;
      netIn.placeholder = "Örn: 82.5";

      form.appendChild(makeField("Öğrenci", stuSel));
      form.appendChild(makeField("Deneme Adı", nameIn));
      form.appendChild(makeField("Tarih", dateIn));
      form.appendChild(makeField("Tür", typeSel));
      form.appendChild(makeField("Toplam Net", netIn));

      var btn = el("button", "ap-cva-btn ap-cva-btn-primary", "Kaydet");
      btn.type = "submit";
      form.appendChild(btn);

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var list = readList(KEYS.exams);
        list.unshift({
          id: uid("exam"),
          studentId: stuSel.value,
          studentName: findStudentName(students, stuSel.value, "Genel"),
          examName: nameIn.value.trim(),
          date: dateIn.value,
          type: typeSel.value,
          net: Number(netIn.value) || 0
        });
        writeList(KEYS.exams, list);
        close();
        renderCurrentView();
      });
      body.appendChild(form);
    });
  }

  // 5. Yanlış Analizi
  function renderMistakes(root) {
    var students = getStudents();
    var mistakes = readList(KEYS.mistakes);

    var header = el("div", "ap-cva-header");
    var titleRow = el("div", "ap-cva-title-row");
    var iconBox = el("span", "ap-cva-icon-box");
    iconBox.appendChild(createSvgIcon("warning"));
    titleRow.appendChild(iconBox);
    titleRow.appendChild(el("h2", "ap-cva-title", "Yanlış Analizi"));
    header.appendChild(titleRow);

    var addBtn = el("button", "ap-cva-btn ap-cva-btn-primary", "+ Yanlış Kaydı Ekle");
    addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      openMistakeModal(students);
    });
    header.appendChild(addBtn);
    root.appendChild(header);

    var toolbar = el("div", "ap-cva-toolbar");
    var searchIn = el("input", "ap-cva-input");
    searchIn.type = "search";
    searchIn.placeholder = "Öğrenci ara...";
    searchIn.value = state.mistakeSearch;
    searchIn.addEventListener("input", function () {
      state.mistakeSearch = searchIn.value;
      renderCurrentView();
    });
    toolbar.appendChild(searchIn);

    var filterWrap = el("div", "ap-cva-tabs");
    filterWrap.style.marginBottom = "0";
    MISTAKE_FILTERS.forEach(function (f) {
      var b = el("button", "ap-cva-tab" + (state.mistakeExamFilter === f ? " is-active" : ""), f);
      b.type = "button";
      b.addEventListener("click", function () {
        state.mistakeExamFilter = f;
        renderCurrentView();
      });
      filterWrap.appendChild(b);
    });
    toolbar.appendChild(filterWrap);
    root.appendChild(toolbar);

    var q = state.mistakeSearch.trim().toLowerCase();
    var filteredStudents = students.filter(function (s) {
      var matchQ = !q || s.name.toLowerCase().indexOf(q) !== -1 || s.email.toLowerCase().indexOf(q) !== -1;
      var matchExam = state.mistakeExamFilter === "Tümü" || s.exam.toUpperCase().indexOf(state.mistakeExamFilter) !== -1;
      return matchQ && matchExam;
    });

    if (filteredStudents.length > 0) {
      var sGrid = el("div", "ap-cva-grid");
      sGrid.style.marginBottom = "16px";
      filteredStudents.forEach(function (s) {
        var isSel = state.mistakeStudentId === s.id;
        var card = el("div", "ap-cva-card ap-cva-student-card" + (isSel ? " is-selected" : ""));
        card.appendChild(el("strong", "", s.name));
        var totalW = mistakes.filter(function (m) { return m.studentId === s.id; })
          .reduce(function (acc, m) { return acc + (Number(m.count) || 0); }, 0);
        var meta = el("div", "ap-cva-meta");
        if (s.exam) meta.appendChild(el("span", "ap-cva-badge", s.exam));
        meta.appendChild(el("span", "", totalW + " Yanlış"));
        card.appendChild(meta);
        card.addEventListener("click", function () {
          state.mistakeStudentId = isSel ? "" : s.id;
          renderCurrentView();
        });
        sGrid.appendChild(card);
      });
      root.appendChild(sGrid);
    }

    var filteredMistakes = mistakes.filter(function (m) {
      return !state.mistakeStudentId || m.studentId === state.mistakeStudentId;
    });

    if (filteredMistakes.length === 0) {
      root.appendChild(el("div", "ap-cva-empty", "Henüz yanlış kaydı yok. + Yanlış Kaydı Ekle ile ekleyebilirsiniz."));
      return;
    }

    var grouped = {};
    var maxGroup = 1;
    filteredMistakes.forEach(function (m) {
      var key = (m.subject || "Genel") + " — " + (m.topic || "Konu");
      grouped[key] = (grouped[key] || 0) + (Number(m.count) || 0);
      if (grouped[key] > maxGroup) maxGroup = grouped[key];
    });

    var distCard = el("div", "ap-cva-card");
    distCard.appendChild(el("h3", "ap-cva-label", "Ders / Konu Bazlı Yanlış Dağılımı"));
    Object.keys(grouped).sort(function (a, b) { return grouped[b] - grouped[a]; }).forEach(function (k) {
      var row = el("div", "ap-cva-field");
      var top = el("div", "ap-cva-row-between");
      top.appendChild(el("span", "", k));
      top.appendChild(el("strong", "", grouped[k] + " Yanlış"));
      row.appendChild(top);
      var track = el("div", "ap-cva-progress-track");
      var fill = el("div", "ap-cva-progress-fill");
      fill.style.width = Math.round((grouped[k] / maxGroup) * 100) + "%";
      track.appendChild(fill);
      row.appendChild(track);
      distCard.appendChild(row);
    });
    root.appendChild(distCard);

    filteredMistakes.forEach(function (m) {
      var item = el("div", "ap-cva-card ap-cva-row-between");
      var left = el("div");
      left.appendChild(el("strong", "", m.subject + " — " + m.topic));
      var meta = el("div", "ap-cva-meta");
      meta.appendChild(el("span", "", findStudentName(students, m.studentId, m.studentName)));
      meta.appendChild(el("span", "ap-cva-badge", m.count + " Yanlış"));
      left.appendChild(meta);
      item.appendChild(left);

      var del = el("button", "ap-cva-btn ap-cva-btn-sm ap-cva-btn-danger", "Sil");
      del.type = "button";
      del.addEventListener("click", function () {
        writeList(KEYS.mistakes, readList(KEYS.mistakes).filter(function (x) { return x.id !== m.id; }));
        renderCurrentView();
      });
      item.appendChild(del);
      root.appendChild(item);
    });
  }

  function openMistakeModal(students) {
    openModal("+ Yanlış Kaydı Ekle", function (body, close) {
      var form = el("form");
      var stuSel = makeSelect(
        studentSelectOptions(students),
        state.mistakeStudentId || (students[0] ? students[0].id : ""),
        students.length ? "Öğrenci seçin" : "Kayıtlı öğrenci yok"
      );
      var subjIn = el("input", "ap-cva-input");
      subjIn.type = "text";
      subjIn.required = true;
      subjIn.placeholder = "Ders (Örn: Matematik)";

      var topicIn = el("input", "ap-cva-input");
      topicIn.type = "text";
      topicIn.required = true;
      topicIn.placeholder = "Konu (Örn: Problemler)";

      var countIn = el("input", "ap-cva-input");
      countIn.type = "number";
      countIn.min = "1";
      countIn.required = true;
      countIn.value = "1";

      form.appendChild(makeField("Öğrenci", stuSel));
      form.appendChild(makeField("Ders", subjIn));
      form.appendChild(makeField("Konu", topicIn));
      form.appendChild(makeField("Yanlış Sayısı", countIn));

      var btn = el("button", "ap-cva-btn ap-cva-btn-primary", "Kaydet");
      btn.type = "submit";
      form.appendChild(btn);

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var list = readList(KEYS.mistakes);
        list.unshift({
          id: uid("err"),
          studentId: stuSel.value,
          studentName: findStudentName(students, stuSel.value, "Genel"),
          subject: subjIn.value.trim(),
          topic: topicIn.value.trim(),
          count: Number(countIn.value) || 1
        });
        writeList(KEYS.mistakes, list);
        close();
        renderCurrentView();
      });
      body.appendChild(form);
    });
  }

  function renderCurrentView() {
    if (!isRealAccount() || !state.activeView) return;
    injectStyles();

    var homeEl = document.getElementById(HOME_ID);
    var activeEl = document.getElementById(ROOT_ID);
    if (!activeEl) return;

    if (homeEl) homeEl.style.display = "none";
    activeEl.style.display = "block";
    activeEl.hidden = false;
    clearNode(activeEl);

    var wrap = el("div", "ap-cva-wrap");
    if (state.activeView === "goals") renderGoals(wrap);
    else if (state.activeView === "resources") renderResources(wrap);
    else if (state.activeView === "library") renderLibrary(wrap);
    else if (state.activeView === "exams") renderExams(wrap);
    else if (state.activeView === "mistakes") renderMistakes(wrap);

    activeEl.appendChild(wrap);
  }

  function matchSidebarView(labelText) {
    var clean = String(labelText || "").replace(/\s+/g, " ").trim();
    if (clean === "Hedefler") return "goals";
    if (clean === "Kaynaklar") return "resources";
    if (clean === "Kaynak Kütüphanem") return "library";
    if (clean === "Deneme Analitiği") return "exams";
    if (clean === "Yanlış Analizi") return "mistakes";
    return null;
  }

  function bindSidebar() {
    document.addEventListener("click", function (ev) {
      if (!isRealAccount()) return;
      var sidebar = document.getElementById(SIDEBAR_ID);
      if (!sidebar || !sidebar.contains(ev.target)) return;

      var item = ev.target.closest("a, button, [role='button']");
      if (!item || !sidebar.contains(item)) return;

      var view = matchSidebarView(item.textContent);
      if (!view) return;

      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();

      var allItems = sidebar.querySelectorAll("a, button, [role='button']");
      for (var i = 0; i < allItems.length; i++) {
        allItems[i].classList.remove("active", "is-active");
        allItems[i].removeAttribute("aria-current");
      }
      item.classList.add("active");
      item.setAttribute("aria-current", "page");

      state.activeView = view;
      renderCurrentView();
    }, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindSidebar);
  } else {
    bindSidebar();
  }
})();
