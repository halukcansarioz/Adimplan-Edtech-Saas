(function () {
  "use strict";

  var DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  var TYT = [
    "TYT Türkçe", "TYT Matematik", "TYT Geometri", "TYT Fizik", "TYT Kimya",
    "TYT Biyoloji", "TYT Tarih", "TYT Coğrafya", "TYT Felsefe",
    "TYT Din Kültürü ve Ahlak Bilgisi"
  ];
  var AYT = {
    SAY: ["AYT Matematik", "AYT Geometri", "AYT Fizik", "AYT Kimya", "AYT Biyoloji"],
    EA: ["AYT Matematik", "AYT Geometri", "AYT Türk Dili ve Edebiyatı", "AYT Tarih-1", "AYT Coğrafya-1"],
    SOZ: ["AYT Türk Dili ve Edebiyatı", "AYT Tarih-1", "AYT Coğrafya-1", "AYT Tarih-2", "AYT Coğrafya-2", "AYT Felsefe Grubu", "AYT Din Kültürü ve Ahlak Bilgisi"],
    DIL: ["YDT İngilizce", "YDT Almanca", "YDT Fransızca", "YDT Arapça", "YDT Rusça"]
  };
  var TYPE_NAMES = ["Konu", "Soru", "Konu Tekrarı", "Kitap Okuma", "Deneme", "Branş Denemesi", "Tekrar", "Video"];
  var TYPE_COLORS = {
    "Konu": "#2563eb", "Soru": "#059669", "Deneme": "#dc2626", "Tekrar": "#d97706",
    "Konu Tekrarı": "#7c3aed", "Kitap Okuma": "#0f766e", "Branş Denemesi": "#ea580c", "Video": "#7c3aed"
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function student() {
    return typeof window.cur === "function" ? window.cur() : null;
  }

  function subjectsForTrack(track) {
    return TYT.concat(AYT[track] || AYT.SAY);
  }

  function allSubjects() {
    return Array.from(new Set(TYT.concat.apply(TYT.slice(), Object.keys(AYT).map(function (key) { return AYT[key]; }))));
  }

  function getSubject(task) {
    if (task && task.subject) return task.subject;
    var title = String((task && task.title) || "");
    var all = TYT.concat.apply(TYT.slice(), Object.keys(AYT).map(function (key) { return AYT[key]; }));
    return all.find(function (name) { return title.indexOf(name + " - ") === 0 || title.indexOf(name + " — ") === 0; }) || "";
  }

  function fillSubjectSelect(track) {
    var select = document.getElementById("taskSubject");
    if (!select) return;
    var previous = select.value;
    select.innerHTML = '<option value="">Ders seç (isteğe bağlı)</option>' + allSubjects().map(function (name) {
      return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + "</option>";
    }).join("");
    if (allSubjects().indexOf(previous) >= 0) select.value = previous;
  }

  function decorateRenderedTasks(s) {
    if (!s || !Array.isArray(s.tasks)) return;
    document.querySelectorAll("#taskList .task-type-badge").forEach(function (badge) {
      if (TYPE_COLORS[badge.textContent]) badge.style.background = TYPE_COLORS[badge.textContent];
    });
    document.querySelectorAll("#taskList .task-item[data-idx]").forEach(function (row) {
      var task = s.tasks[Number(row.getAttribute("data-idx"))];
      var title = row.querySelector(".task-title");
      var subject = getSubject(task);
      if (!title || !subject || title.querySelector(".weekly-task-subject")) return;
      var chip = document.createElement("span");
      chip.className = "weekly-task-subject";
      chip.textContent = subject;
      chip.style.cssText = "display:inline-block;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;color:var(--primary);background:var(--primary-soft);margin-right:5px";
      title.insertBefore(chip, title.firstChild);
    });
    document.querySelectorAll("#taskList .week-task").forEach(function (row) {
      var attr = row.getAttribute("ondragstart") || "";
      var match = attr.match(/dragTaskStart\(event,(\d+)/);
      var task = match ? s.tasks[Number(match[1])] : null;
      var title = row.querySelector(".week-task-top > div");
      var subject = getSubject(task);
      if (!title || !subject || title.querySelector(".weekly-task-subject")) return;
      var chip = document.createElement("span");
      chip.className = "weekly-task-subject";
      chip.textContent = subject + " · ";
      chip.style.cssText = "font-size:10px;font-weight:700;color:var(--primary)";
      title.insertBefore(chip, title.firstChild);
    });
  }

  function renderOverview() {
    var s = student();
    var groups = document.getElementById("weeklySubjectGroups");
    var typeSummary = document.getElementById("weeklyTaskTypeSummary");
    var resourceSummary = document.getElementById("weeklyResourceSummary");
    var trackSelect = document.getElementById("weeklyTrackSelect");
    if (!groups || !typeSummary || !resourceSummary || !trackSelect) return;
    var track = trackSelect.value || "SAY";
    fillSubjectSelect();
    var tasks = s && Array.isArray(s.tasks) ? s.tasks : [];
    var subjectNames = allSubjects();
    var courseCount = {};
    subjectNames.forEach(function (name) { courseCount[name] = 0; });
    tasks.forEach(function (task) {
      var subject = getSubject(task);
      if (subject in courseCount) courseCount[subject] += 1;
    });
    var areaLabels = { SAY: "AYT Sayısal", EA: "AYT Eşit Ağırlık", SOZ: "AYT Sözel", DIL: "YDT Dil Seçenekleri" };
    var groupOrder = [{ label: "TYT Ortak Dersleri", list: TYT }];
    groupOrder.push({ label: areaLabels[track] + " · Seçili alan", list: AYT[track] || AYT.SAY, selected: true });
    Object.keys(AYT).filter(function (key) { return key !== track; }).forEach(function (key) {
      groupOrder.push({ label: areaLabels[key], list: AYT[key] });
    });
    groups.innerHTML = groupOrder.map(function (group) {
      return '<section class="weekly-subject-group' + (group.selected ? ' selected' : '') + '"><h3>' + group.label + '</h3><div class="weekly-subject-list">' + group.list.map(function (name) {
        return '<button class="weekly-subject-chip" type="button" data-weekly-subject="' + escapeHtml(name) + '" title="Dersi seçip görev ekle">' + escapeHtml(name) + (courseCount[name] ? " · " + courseCount[name] : "") + "</button>";
      }).join("") + "</div></section>";
    }).join("");
    groups.querySelectorAll("[data-weekly-subject]").forEach(function (button) {
      button.addEventListener("click", function () {
        var select = document.getElementById("taskSubject");
        var title = document.getElementById("taskTitle");
        if (select) select.value = button.getAttribute("data-weekly-subject");
        if (title) title.focus();
      });
    });
    typeSummary.innerHTML = TYPE_NAMES.map(function (type) {
      var count = tasks.filter(function (task) { return task.type === type; }).length;
      return '<span class="weekly-summary-chip" style="background:' + (TYPE_COLORS[type] || "#e2e8f0") + '22;color:' + (TYPE_COLORS[type] || "#334155") + '">' + escapeHtml(type) + ": " + count + "</span>";
    }).join("");
    var books = s && Array.isArray(s.books) ? s.books : [];
    resourceSummary.innerHTML = '<strong style="font-size:12px">Öğrencinin kaynakları</strong>' + (books.length
      ? '<ul style="padding-left:18px;margin:6px 0 0;font-size:12px">' + books.slice(0, 5).map(function (book) {
        return "<li>" + escapeHtml(book.subject || "Kaynak") + " · " + escapeHtml(book.title) + "</li>";
      }).join("") + (books.length > 5 ? "<li>+" + (books.length - 5) + " kaynak</li>" : "") + "</ul>"
      : '<p style="font-size:12px;color:var(--muted);margin:5px 0 0">Henüz kaynak eklenmemiş. Kaynaklar sekmesinden eklenebilir.</p>');
    decorateRenderedTasks(s);
  }

  function installTaskSubjectSupport() {
    if (typeof window.renderProgram === "function" && !window.renderProgram.__weeklyDecorated) {
      var originalRender = window.renderProgram;
      var wrappedRender = function () {
        originalRender.apply(this, arguments);
        renderOverview();
      };
      wrappedRender.__weeklyDecorated = true;
      window.renderProgram = wrappedRender;
    }
    if (typeof window.addTask === "function" && !window.addTask.__weeklySubject) {
      var originalAdd = window.addTask;
      var wrappedAdd = function (event) {
        var select = document.getElementById("taskSubject");
        var selectedSubject = select ? select.value : "";
        var before = student();
        var count = before && Array.isArray(before.tasks) ? before.tasks.length : 0;
        originalAdd.apply(this, arguments);
        var after = student();
        if (selectedSubject && after && Array.isArray(after.tasks) && after.tasks.length > count) {
          after.tasks[after.tasks.length - 1].subject = selectedSubject;
          if (typeof window.save === "function") window.save();
          if (typeof window.renderAll === "function") window.renderAll();
        }
      };
      wrappedAdd.__weeklySubject = true;
      window.addTask = wrappedAdd;
    }
    var trackSelect = document.getElementById("weeklyTrackSelect");
    if (trackSelect) {
      try { trackSelect.value = localStorage.getItem("adimplan_yks_track") || "SAY"; } catch (_error) {}
      trackSelect.addEventListener("change", function () {
        try { localStorage.setItem("adimplan_yks_track", trackSelect.value); } catch (_error) {}
        renderOverview();
      });
    }
    if (typeof window.renderProgram === "function") window.renderProgram();
  }

  window.selectWeeklySubject = function (subject) {
    var select = document.getElementById("taskSubject");
    if (select) select.value = subject;
    var input = document.getElementById("taskTitle");
    if (input) input.focus();
  };

  window.applyYksTemplate = function () {
    var s = student();
    if (!s) return;
    var track = (document.getElementById("weeklyTrackSelect") || {}).value || "SAY";
    var focusSubject = (AYT[track] || AYT.SAY)[0];
    var supportSubject = track === "SAY" ? "AYT Fizik" : track === "EA" ? "AYT Coğrafya-1" : track === "SOZ" ? "AYT Tarih-2" : "YDT İngilizce";
    var focusTopic = track === "SAY" || track === "EA" ? "Fonksiyonlar konu çalışması" : track === "SOZ" ? "Edebî akımlar konu çalışması" : "Kelime ve okuma çalışması";
    var supportTopic = track === "SAY" ? "Kuvvet ve hareket · 30 soru" : track === "EA" ? "Harita ve iklim · 30 soru" : track === "SOZ" ? "Tarih konusu · 30 soru" : "Kelime çalışması · 30 soru";
    var template = [
      { day: "Pzt", subject: "TYT Matematik", type: "Soru", title: "Problemler · 40 soru", meta: "60 dk" },
      { day: "Sal", subject: "TYT Türkçe", type: "Konu Tekrarı", title: "Paragraf ve dil bilgisi tekrarı", meta: "45 dk" },
      { day: "Çar", subject: focusSubject, type: "Konu", title: focusTopic, meta: "70 dk" },
      { day: "Per", subject: supportSubject, type: "Soru", title: supportTopic, meta: "50 dk" },
      { day: "Cum", subject: "", type: "Kitap Okuma", title: "Kitap okuma", meta: "20 sayfa" },
      { day: "Cmt", subject: "TYT Türkçe", type: "Branş Denemesi", title: "Türkçe branş denemesi ve analizi", meta: "40 dk" },
      { day: "Cmt", subject: "", type: "Deneme", title: "TYT genel denemesi", meta: "Süre tutarak" },
      { day: "Paz", subject: "", type: "Tekrar", title: "Yanlış ve boşların konu tekrarı", meta: "45 dk" }
    ];
    s.tasks = (s.tasks || []).concat(template.map(function (task, index) {
      return { id: Date.now() + index, title: task.title, day: task.day, type: task.type, subject: task.subject, meta: task.meta, done: false };
    }));
    if (typeof window.save === "function") window.save();
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.printWeeklyProgram = function () {
    var s = student();
    if (!s) return;
    var existing = document.getElementById("weeklyPrintOnly");
    if (existing) existing.remove();
    var printRoot = document.createElement("main");
    printRoot.id = "weeklyPrintOnly";
    var heading = "Haftalık Program · " + (s.name || "Öğrenci");
    var stamp = new Date().toLocaleDateString("tr-TR");
    printRoot.innerHTML = '<header style="display:flex;justify-content:space-between;align-items:end;margin:0 0 16px;border-bottom:2px solid #334155;padding-bottom:10px"><div><h1 style="font-size:22px;margin:0">' + escapeHtml(heading) + '</h1><div style="font-size:12px;color:#475569;margin-top:4px">Hazırlanma tarihi: ' + escapeHtml(stamp) + '</div></div><div style="font-size:12px;color:#475569">AdımPlan</div></header><div class="weekly-print-grid">' + DAYS.map(function (day) {
      var dayTasks = (s.tasks || []).filter(function (task) { return task.day === day; });
      return '<section class="weekly-print-day"><h2>' + day + " · " + dayTasks.filter(function (task) { return task.done; }).length + "/" + dayTasks.length + "</h2>" + (dayTasks.length ? dayTasks.map(function (task) {
        var subject = getSubject(task);
        return '<div class="weekly-print-task"><strong>' + escapeHtml(subject ? subject + " · " + task.title : task.title) + '</strong><span>' + escapeHtml(task.type || "Görev") + (task.meta ? " · " + escapeHtml(task.meta) : "") + '</span><span style="display:block">' + (task.done ? "☑ Tamamlandı" : "☐ Tamamlanacak") + "</span></div>";
      }).join("") : '<div style="font-size:10px;color:#64748b">Görev yok</div>') + "</section>";
    }).join("") + "</div>";
    document.body.appendChild(printRoot);
    document.body.classList.add("print-weekly");
    var cleanup = function () {
      document.body.classList.remove("print-weekly");
      if (printRoot.parentNode) printRoot.remove();
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 120000);
  };

  function boot() {
    installTaskSubjectSupport();
    var typeSelect = document.getElementById("taskType");
    if (typeSelect) {
      TYPE_NAMES.forEach(function (type) {
        if (!Array.from(typeSelect.options).some(function (option) { return option.value === type; })) {
          typeSelect.add(new Option(type, type));
        }
      });
    }
    renderOverview();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
