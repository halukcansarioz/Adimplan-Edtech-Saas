(function () {
  "use strict";
  var STYLE_ID = "apCoachModalsStyles";
  var DETAIL_ID = "apCoachStudentDetailView";
  var KEYS = {
    students: ["ap_coach_students_v1", "adimplan_coach_students", "ap_students_v1"],
    tasks: "ap_coach_tasks_v1",
    favTasks: "ap_coach_fav_tasks_v1",
    meetings: "ap_coach_meetings_v1",
    exams: "ap_coach_exams_v1",
    schoolGrades: "ap_coach_school_grades_v1",
    studentNotes: "ap_coach_student_notes_v1",
    topics: "ap_coach_topics_v1"
  };
  var DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var SUBJECTS = [
    "TYT Türkçe", "TYT Matematik", "TYT Fizik", "TYT Kimya", "TYT Biyoloji",
    "TYT Tarih", "TYT Coğrafya", "TYT Felsefe", "TYT Din Kültürü",
    "AYT Matematik", "AYT Fizik", "AYT Kimya", "AYT Biyoloji"
  ];
  var ACTIVITIES = [
    "Konu Çalış", "Test Çöz", "Tekrar Yap", "Konu Tekrar ve Test Çöz",
    "Video İzle", "Branş Denemesi", "Genel Deneme"
  ];
  var MEETING_TYPES = [
    "Koçluk Seansı", "Değerlendirme", "Sınav Hazırlık",
    "Takip Görüşmesi", "Veli Görüşmesi", "Diğer"
  ];
  var DETAIL_TABS = [
    ["overview", "Genel Bakış"],
    ["resources", "Kaynak & Yanlış"],
    ["tests", "Test Kayıtları"],
    ["exams", "Denemeler"],
    ["school", "Okul Notu"],
    ["topics", "Konular"],
    ["charts", "Grafikler"],
    ["flashcards", "Flashcard & Hareket"],
    ["parent", "Veli Özeti"]
  ];

  var detailState = { studentId: "", tab: "overview" };

  function isRealAccount() { return document.documentElement.classList.contains("real-account"); }
  function loadJson(key, fb) {
    try { var v = JSON.parse(window.localStorage.getItem(key) || "null"); return v == null ? fb : v; } catch (_e) { return fb; }
  }
  function saveJson(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (_e) {}
  }
  function getStudents() {
    for (var i = 0; i < KEYS.students.length; i++) {
      var list = loadJson(KEYS.students[i], null);
      if (Array.isArray(list) && list.length > 0) {
        return list.map(function (s, idx) {
          return {
            id: String(s.id || s.student_id || s.email || ("stu-" + idx)),
            name: String(s.name || s.full_name || s.fullName || "Öğrenci"),
            exam: String(s.exam || s.exam_type || s.examType || "YKS").toUpperCase()
          };
        });
      }
    }
    return [];
  }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function showToast(msg) {
    var old = document.getElementById("apModToast");
    if (old) old.remove();
    var t = el("div", "ap-mod-toast", msg);
    t.id = "apModToast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      ".ap-mod-bg{position:fixed;inset:0;background:rgba(15,23,42,.52);z-index:10020;display:flex;align-items:center;justify-content:center;padding:16px}" +
      ".ap-mod-box{width:100%;max-width:560px;background:#fff;border-radius:18px;padding:22px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 48px rgba(15,23,42,.22);color:#1f2937;box-sizing:border-box}" +
      ".ap-mod-box *{box-sizing:border-box}" +
      ".ap-mod-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}" +
      ".ap-mod-title{margin:0;font-size:1.2rem;font-weight:800;color:#111827}" +
      ".ap-mod-x{border:none;background:#f3f4f6;color:#4b5563;width:32px;height:32px;border-radius:8px;font-size:1.1rem;cursor:pointer}" +
      ".ap-mod-fav{background:#faf9f6;border:1px solid #e7e5e4;border-radius:12px;padding:12px 14px;margin-bottom:14px}" +
      ".ap-mod-lbl{display:block;font-size:.82rem;font-weight:700;color:#374151;margin:12px 0 6px}" +
      ".ap-mod-in,.ap-mod-sel,.ap-mod-ta{width:100%;padding:9px 12px;border:1px solid #d6d3d1;border-radius:10px;font-size:.9rem;font-family:inherit;background:#fff;color:#111827}" +
      ".ap-mod-pills{display:flex;flex-wrap:wrap;gap:7px}" +
      ".ap-mod-pill{padding:6px 12px;border-radius:999px;border:1px solid #e5e7eb;background:#fff;color:#374151;font-size:.82rem;font-weight:600;cursor:pointer}" +
      ".ap-mod-pill.on{background:#1e1b4b;border-color:#1e1b4b;color:#fff}" +
      ".ap-mod-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}" +
      ".ap-mod-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
      ".ap-mod-foot{display:flex;gap:10px;margin-top:18px}" +
      ".ap-mod-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:10px;border:1px solid transparent;font-size:.9rem;font-weight:700;cursor:pointer}" +
      ".ap-mod-cancel{background:#f3f4f6;color:#374151;flex:1}.ap-mod-save{background:#10b981;color:#fff;flex:2}.ap-mod-indigo{background:#4f46e5;color:#fff}" +
      ".ap-mod-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;background:#eef2ff;color:#3730a3;font-size:.8rem;font-weight:600}" +
      "#" + DETAIL_ID + "{max-width:1180px;margin:0 auto;padding:24px 20px 64px;color:#1f2937;box-sizing:border-box}" +
      "#" + DETAIL_ID + " *{box-sizing:border-box}" +
      ".ap-det-card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:18px;margin-bottom:14px}" +
      ".ap-det-tabs{display:flex;flex-wrap:wrap;gap:6px;background:#f5f5f4;padding:6px;border-radius:12px;margin-bottom:16px}" +
      ".ap-det-tab{padding:8px 12px;border-radius:9px;border:none;background:transparent;color:#4b5563;font-size:.82rem;font-weight:600;cursor:pointer}" +
      ".ap-det-tab.on{background:#fff;color:#0d7a5f;box-shadow:0 1px 2px rgba(0,0,0,.06)}" +
      ".ap-det-kpi{border-radius:12px;padding:14px;border:1px solid #e5e7eb}" +
      ".ap-det-kpi-y{background:#fefce8;border-color:#fde68a}.ap-det-kpi-g{background:#ecfdf5;border-color:#a7f3d0}.ap-det-kpi-p{background:#eef2ff;border-color:#c7d2fe}" +
      ".ap-det-gap{background:linear-gradient(135deg,#eef2ff 0%,#f5f3ff 100%);border:1px solid #c7d2fe;border-radius:16px;padding:20px;margin-bottom:14px;text-align:center}" +
      ".ap-mod-toast{position:fixed;right:18px;bottom:18px;z-index:10030;background:#064e3b;color:#fff;padding:11px 16px;border-radius:10px;font-size:.86rem;font-weight:600}" +
      "@media(max-width:768px){.ap-mod-g3,.ap-mod-g2{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }

  function openTaskModal(defaultDay) {
    injectStyles();
    var old = document.getElementById("apTaskModalBg");
    if (old) old.remove();

    var selectedDay = defaultDay || DAYS[0];
    var selectedSubject = SUBJECTS[0];
    var selectedActivity = ACTIVITIES[0];
    var searchVal = "";
    var stus = getStudents();
    var selectedStudent = stus.length > 0 ? stus[0].id : "";

    var bg = el("div", "ap-mod-bg");
    bg.id = "apTaskModalBg";
    var box = el("div", "ap-mod-box");
    bg.appendChild(box);
    document.body.appendChild(bg);

    function renderModal() {
      clearNode(box);
      var head = el("div", "ap-mod-head");
      var titleCol = el("div");
      titleCol.appendChild(el("h2", "ap-mod-title", "Görev Ekle"));
      titleCol.appendChild(el("div", "", selectedDay + " · " + todayIso()));
      var closeBtn = el("button", "ap-mod-x", "×");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Kapat");
      closeBtn.addEventListener("click", function () { bg.remove(); });
      head.appendChild(titleCol);
      head.appendChild(closeBtn);
      box.appendChild(head);

      var fav = el("div", "ap-mod-fav");
      var favHead = el("div", "ap-mod-head");
      favHead.style.marginBottom = "6px";
      favHead.appendChild(el("strong", "", "Sık Kullanılan Görevler"));
      var saveFavBtn = el("button", "ap-mod-pill", "Bu görevi kaydet");
      saveFavBtn.type = "button";
      saveFavBtn.addEventListener("click", function () {
        var favs = loadJson(KEYS.favTasks, []);
        favs.unshift({ id: "fv-" + Date.now(), day: selectedDay, subject: selectedSubject, activity: selectedActivity });
        saveJson(KEYS.favTasks, favs.slice(0, 12));
        showToast("Görev sık kullanılanlara eklendi.");
        renderModal();
      });
      favHead.appendChild(saveFavBtn);
      fav.appendChild(favHead);
      var favList = loadJson(KEYS.favTasks, []);
      if (favList.length === 0) {
        var fp = el("div", "", "Sık verdiğin görevi 'Bu görevi kaydet' ile sakla; sonra tek tıkla ekle.");
        fp.style.fontSize = "0.8rem"; fp.style.color = "#6b7280";
        fav.appendChild(fp);
      } else {
        var fpills = el("div", "ap-mod-pills");
        favList.forEach(function (f) {
          var fb = el("button", "ap-mod-pill", f.subject + " · " + f.activity);
          fb.type = "button";
          fb.addEventListener("click", function () {
            selectedDay = f.day; selectedSubject = f.subject; selectedActivity = f.activity;
            renderModal();
          });
          fpills.appendChild(fb);
        });
        fav.appendChild(fpills);
      }
      box.appendChild(fav);

      if (stus.length > 0) {
        box.appendChild(el("label", "ap-mod-lbl", "Öğrenci"));
        var stuSel = el("select", "ap-mod-sel");
        stus.forEach(function (s) {
          var o = document.createElement("option"); o.value = s.id; o.textContent = s.name;
          if (s.id === selectedStudent) o.selected = true; stuSel.appendChild(o);
        });
        stuSel.addEventListener("change", function () { selectedStudent = stuSel.value; });
        box.appendChild(stuSel);
      }

      box.appendChild(el("label", "ap-mod-lbl", "Gün"));
      var dayPills = el("div", "ap-mod-pills");
      DAYS.forEach(function (d) {
        var b = el("button", "ap-mod-pill" + (selectedDay === d ? " on" : ""), d);
        b.type = "button";
        b.addEventListener("click", function () { selectedDay = d; renderModal(); });
        dayPills.appendChild(b);
      });
      box.appendChild(dayPills);

      box.appendChild(el("label", "ap-mod-lbl", "Ders"));
      var sIn = el("input", "ap-mod-in");
      sIn.placeholder = "Derslerde ara...";
      sIn.value = searchVal;
      sIn.style.marginBottom = "8px";
      sIn.addEventListener("input", function () { searchVal = sIn.value; renderModal(); });
      box.appendChild(sIn);

      var subPills = el("div", "ap-mod-pills");
      var q = searchVal.trim().toLowerCase();
      SUBJECTS.filter(function (s) { return !q || s.toLowerCase().indexOf(q) !== -1; }).forEach(function (s) {
        var b = el("button", "ap-mod-pill" + (selectedSubject === s ? " on" : ""), s);
        b.type = "button";
        b.addEventListener("click", function () { selectedSubject = s; renderModal(); });
        subPills.appendChild(b);
      });
      box.appendChild(subPills);

      box.appendChild(el("label", "ap-mod-lbl", "Aktivite"));
      var actPills = el("div", "ap-mod-pills");
      ACTIVITIES.forEach(function (a) {
        var b = el("button", "ap-mod-pill" + (selectedActivity === a ? " on" : ""), a);
        b.type = "button";
        b.addEventListener("click", function () { selectedActivity = a; renderModal(); });
        actPills.appendChild(b);
      });
      box.appendChild(actPills);

      var foot = el("div", "ap-mod-foot");
      var cancelBtn = el("button", "ap-mod-btn ap-mod-cancel", "İptal");
      cancelBtn.type = "button";
      cancelBtn.addEventListener("click", function () { bg.remove(); });
      var saveBtn = el("button", "ap-mod-btn ap-mod-save", "Kaydet");
      saveBtn.type = "button";
      saveBtn.addEventListener("click", function () {
        var tasks = loadJson(KEYS.tasks, []);
        tasks.unshift({
          id: "tk-" + Date.now(),
          studentId: selectedStudent,
          day: selectedDay,
          subject: selectedSubject,
          activity: selectedActivity,
          date: todayIso(),
          done: false
        });
        saveJson(KEYS.tasks, tasks);
        bg.remove();
        showToast("Görev kaydedildi: " + selectedDay + " · " + selectedSubject);
        window.dispatchEvent(new CustomEvent("ap:coach-data-updated", { detail: { type: "tasks" } }));
      });
      foot.appendChild(cancelBtn);
      foot.appendChild(saveBtn);
      box.appendChild(foot);
    }
    renderModal();
  }

  function openMeetingModal() {
    injectStyles();
    var old = document.getElementById("apMeetModalBg");
    if (old) old.remove();

    var stus = getStudents();
    var selectedStudent = stus.length > 0 ? stus[0].id : "";
    var selectedType = MEETING_TYPES[0];
    var dateVal = todayIso();
    var startVal = "16:00";
    var endVal = "16:45";
    var notesVal = "";
    var actionsList = [];

    var bg = el("div", "ap-mod-bg");
    bg.id = "apMeetModalBg";
    var box = el("div", "ap-mod-box");
    bg.appendChild(box);
    document.body.appendChild(bg);

    function renderModal() {
      clearNode(box);
      var head = el("div", "ap-mod-head");
      head.appendChild(el("h2", "ap-mod-title", "Görüşme Ekle"));
      var closeBtn = el("button", "ap-mod-x", "×");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Kapat");
      closeBtn.addEventListener("click", function () { bg.remove(); });
      head.appendChild(closeBtn);
      box.appendChild(head);

      box.appendChild(el("label", "ap-mod-lbl", "Öğrenci *"));
      var stuSel = el("select", "ap-mod-sel");
      if (stus.length === 0) {
        var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Önce Öğrenciler bölümünden öğrenci ekleyin"; stuSel.appendChild(o0);
      } else {
        stus.forEach(function (s) {
          var o = document.createElement("option"); o.value = s.id; o.textContent = s.name;
          if (s.id === selectedStudent) o.selected = true; stuSel.appendChild(o);
        });
      }
      stuSel.addEventListener("change", function () { selectedStudent = stuSel.value; });
      box.appendChild(stuSel);

      var timeGrid = el("div", "ap-mod-g3");
      var dCol = el("div");
      dCol.appendChild(el("label", "ap-mod-lbl", "Tarih *"));
      var dIn = el("input", "ap-mod-in"); dIn.type = "date"; dIn.value = dateVal;
      dIn.addEventListener("change", function () { dateVal = dIn.value; });
      dCol.appendChild(dIn);

      var sCol = el("div");
      sCol.appendChild(el("label", "ap-mod-lbl", "Başlangıç"));
      var stIn = el("input", "ap-mod-in"); stIn.type = "time"; stIn.value = startVal;
      stIn.addEventListener("change", function () { startVal = stIn.value; });
      sCol.appendChild(stIn);

      var eCol = el("div");
      eCol.appendChild(el("label", "ap-mod-lbl", "Bitiş"));
      var enIn = el("input", "ap-mod-in"); enIn.type = "time"; enIn.value = endVal;
      enIn.addEventListener("change", function () { endVal = enIn.value; });
      eCol.appendChild(enIn);

      timeGrid.appendChild(dCol); timeGrid.appendChild(sCol); timeGrid.appendChild(eCol);
      box.appendChild(timeGrid);

      box.appendChild(el("label", "ap-mod-lbl", "Görüşme Türü *"));
      var tPills = el("div", "ap-mod-pills");
      MEETING_TYPES.forEach(function (mt) {
        var b = el("button", "ap-mod-pill" + (selectedType === mt ? " on" : ""), mt);
        b.type = "button";
        b.addEventListener("click", function () { selectedType = mt; renderModal(); });
        tPills.appendChild(b);
      });
      box.appendChild(tPills);

      box.appendChild(el("label", "ap-mod-lbl", "Notlar"));
      var ta = el("textarea", "ap-mod-ta");
      ta.rows = 3; ta.placeholder = "Görüşme notu veya açıklama..."; ta.value = notesVal;
      ta.addEventListener("input", function () { notesVal = ta.value; });
      box.appendChild(ta);

      box.appendChild(el("label", "ap-mod-lbl", "Verilen Sözler / Aksiyonlar"));
      var actRow = el("div", "ap-mod-foot");
      actRow.style.marginTop = "4px";
      var actIn = el("input", "ap-mod-in");
      actIn.placeholder = "Örn: Paragraf soru bankasını bitir";
      var actAdd = el("button", "ap-mod-btn ap-mod-indigo", "+");
      actAdd.type = "button";
      actAdd.addEventListener("click", function () {
        if (!actIn.value.trim()) return;
        actionsList.push(actIn.value.trim());
        renderModal();
      });
      actRow.appendChild(actIn); actRow.appendChild(actAdd);
      box.appendChild(actRow);

      if (actionsList.length > 0) {
        var chips = el("div", "ap-mod-pills");
        chips.style.marginTop = "8px";
        actionsList.forEach(function (item, idx) {
          var ch = el("span", "ap-mod-chip", item);
          var rm = el("button", "", "×");
          rm.type = "button"; rm.style.border = "none"; rm.style.background = "transparent"; rm.style.cursor = "pointer";
          rm.addEventListener("click", function () { actionsList.splice(idx, 1); renderModal(); });
          ch.appendChild(rm); chips.appendChild(ch);
        });
        box.appendChild(chips);
      }

      var foot = el("div", "ap-mod-foot");
      var cancelBtn = el("button", "ap-mod-btn ap-mod-cancel", "İptal");
      cancelBtn.type = "button";
      cancelBtn.addEventListener("click", function () { bg.remove(); });
      var saveBtn = el("button", "ap-mod-btn ap-mod-save", "Kaydet");
      saveBtn.type = "button";
      saveBtn.addEventListener("click", function () {
        var meetings = loadJson(KEYS.meetings, []);
        meetings.unshift({
          id: "mt-" + Date.now(),
          studentId: selectedStudent,
          date: dateVal,
          start: startVal,
          end: endVal,
          type: selectedType,
          notes: notesVal.trim(),
          actions: actionsList.slice()
        });
        saveJson(KEYS.meetings, meetings);
        bg.remove();
        showToast("Görüşme planlandı (" + selectedType + ").");
        window.dispatchEvent(new CustomEvent("ap:coach-data-updated", { detail: { type: "meetings" } }));
      });
      foot.appendChild(cancelBtn);
      foot.appendChild(saveBtn);
      box.appendChild(foot);
    }
    renderModal();
  }

  function openStudentDetail(studentId) {
    if (!isRealAccount()) return;
    injectStyles();
    var stus = getStudents();
    var stu = stus.find(function (s) { return s.id === studentId; }) || stus[0];
    if (!stu) { showToast("Görüntülenecek öğrenci bulunamadı."); return; }
    detailState.studentId = stu.id;

    var root = document.getElementById(DETAIL_ID);
    if (!root) {
      root = el("section");
      root.id = DETAIL_ID;
      root.setAttribute("data-ap-coach-view", "student-detail");
      (document.querySelector("main") || document.body).appendChild(root);
    }
    ["apCoachHomeDashboard", "apCoachSectionView", "apCoachViewsBundle", "apCoachAnalyticsView", "apCoachOpsView"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) { n.hidden = true; n.style.display = "none"; }
    });
    root.hidden = false;
    root.style.display = "block";
    renderStudentDetail(root, stu);
  }

  function renderStudentDetail(root, stu) {
    clearNode(root);
    var top = el("div", "ap-mod-head");
    var left = el("div");
    left.appendChild(el("h1", "ap-mod-title", stu.name + " · Öğrenci Detay (" + stu.exam + ")"));
    var backBtn = el("button", "ap-mod-pill", "← Panele Dön");
    backBtn.type = "button";
    backBtn.addEventListener("click", function () {
      root.hidden = true; root.style.display = "none";
      var bundle = document.getElementById("apCoachViewsBundle") || document.getElementById("apCoachHomeDashboard");
      if (bundle) { bundle.hidden = false; bundle.style.display = "block"; }
    });
    top.appendChild(left);
    top.appendChild(backBtn);
    root.appendChild(top);

    var pomCard = el("div", "ap-det-card");
    pomCard.appendChild(el("strong", "", "Pomodoro / Çalışma Süresi"));
    var kpiGrid = el("div", "ap-mod-g3");
    kpiGrid.style.marginTop = "10px";
    [
      { cls: "ap-det-kpi ap-det-kpi-y", lbl: "BUGÜN", val: "0 dk" },
      { cls: "ap-det-kpi ap-det-kpi-g", lbl: "BU HAFTA", val: "0 dk" },
      { cls: "ap-det-kpi ap-det-kpi-p", lbl: "TOPLAM", val: "0 dk" }
    ].forEach(function (k) {
      var b = el("div", k.cls);
      b.appendChild(el("div", "", k.lbl));
      b.appendChild(el("strong", "", k.val));
      kpiGrid.appendChild(b);
    });
    pomCard.appendChild(kpiGrid);
    root.appendChild(pomCard);

    var exams = loadJson(KEYS.exams, []).filter(function (e) { return e.studentId === stu.id; });
    var tasks = loadJson(KEYS.tasks, []).filter(function (t) { return t.studentId === stu.id; });
    var tabBar = el("div", "ap-det-tabs");
    DETAIL_TABS.forEach(function (td) {
      var label = td[1];
      if (td[0] === "exams") label += " (" + exams.length + ")";
      var tb = el("button", "ap-det-tab" + (detailState.tab === td[0] ? " on" : ""), label);
      tb.type = "button";
      tb.addEventListener("click", function () { detailState.tab = td[0]; renderStudentDetail(root, stu); });
      tabBar.appendChild(tb);
    });
    root.appendChild(tabBar);

    if (detailState.tab === "overview") {
      var gap = el("div", "ap-det-gap");
      gap.appendChild(el("strong", "", "Eksik Kapatma Merkezi"));
      gap.appendChild(el("p", "", "Son " + exams.length + " deneme tarandı — kritik eksik konu kaydı bulunmuyor."));
      root.appendChild(gap);

      var tCard = el("div", "ap-det-card");
      tCard.appendChild(el("strong", "", "Görevler (" + tasks.length + ")"));
      if (tasks.length === 0) tCard.appendChild(el("p", "", "Görev bulunmuyor."));
      else tasks.forEach(function (t) { tCard.appendChild(el("p", "", t.day + " · " + t.subject + " — " + t.activity)); });
      root.appendChild(tCard);

      var nCard = el("div", "ap-det-card");
      nCard.appendChild(el("strong", "", "Koç Notları"));
      var notesMap = loadJson(KEYS.studentNotes, {});
      var ta = el("textarea", "ap-mod-ta"); ta.rows = 3; ta.placeholder = "Not yaz...";
      ta.style.marginTop = "8px"; ta.value = String(notesMap[stu.id] || "");
      nCard.appendChild(ta);
      var saveN = el("button", "ap-mod-btn ap-mod-save", "Notu Kaydet");
      saveN.type = "button"; saveN.style.marginTop = "8px";
      saveN.addEventListener("click", function () {
        var m = loadJson(KEYS.studentNotes, {}); m[stu.id] = ta.value; saveJson(KEYS.studentNotes, m);
        showToast("Koç notu kaydedildi.");
      });
      nCard.appendChild(saveN);
      root.appendChild(nCard);
    } else if (detailState.tab === "exams") {
      var ec = el("div", "ap-det-card");
      ec.appendChild(el("strong", "", "Denemeler (" + exams.length + ")"));
      if (exams.length === 0) ec.appendChild(el("p", "", "Henüz deneme kaydı yok."));
      else exams.forEach(function (e) { ec.appendChild(el("p", "", e.title + " (" + e.date + ") — " + e.net + " net")); });
      root.appendChild(ec);
    } else if (detailState.tab === "school") {
      var sc = el("div", "ap-det-card");
      sc.appendChild(el("strong", "", "Okul Notu / OBP"));
      var grades = loadJson(KEYS.schoolGrades, {});
      var gIn = el("input", "ap-mod-in"); gIn.placeholder = "Örn: 92.5"; gIn.style.marginTop = "8px";
      gIn.value = String(grades[stu.id] || "");
      var gBtn = el("button", "ap-mod-btn ap-mod-save", "Kaydet"); gBtn.type = "button"; gBtn.style.marginTop = "8px";
      gBtn.addEventListener("click", function () {
        var gm = loadJson(KEYS.schoolGrades, {}); gm[stu.id] = gIn.value.trim(); saveJson(KEYS.schoolGrades, gm);
        showToast("Okul notu kaydedildi.");
      });
      sc.appendChild(gIn); sc.appendChild(gBtn);
      root.appendChild(sc);
    } else if (detailState.tab === "parent") {
      var pc = el("div", "ap-det-card");
      pc.appendChild(el("strong", "", "Veli Özeti"));
      var summary = stu.name + " (" + stu.exam + ") · Kayıtlı deneme: " + exams.length + ", planlı görev: " + tasks.length + ".";
      pc.appendChild(el("p", "", summary));
      var cp = el("button", "ap-mod-btn ap-mod-indigo", "Veli Özetini Kopyala"); cp.type = "button";
      cp.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(summary).then(function () { showToast("Veli özeti kopyalandı."); });
      });
      pc.appendChild(cp);
      root.appendChild(pc);
    } else {
      var gen = el("div", "ap-det-card");
      var found = DETAIL_TABS.find(function (t) { return t[0] === detailState.tab; });
      gen.appendChild(el("strong", "", found ? found[1] : "Detay"));
      gen.appendChild(el("p", "", "Bu sekmede henüz öğrenci kaydı bulunmuyor."));
      root.appendChild(gen);
    }
  }

  window.apCoachModals = {
    openTaskModal: openTaskModal,
    openMeetingModal: openMeetingModal,
    openStudentDetail: openStudentDetail
  };

  window.addEventListener("ap:coach-view-change", function () {
    var d = document.getElementById(DETAIL_ID);
    if (d) { d.hidden = true; d.style.display = "none"; }
  });
})();
