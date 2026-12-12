(function () {
  "use strict";

  const GOAL_STORAGE_KEY = "adimplan_focus_daily_goal";
  const SESSIONS_STORAGE_KEY = "adimplan_focus_sessions";
  const DEFAULT_GOAL = 120;

  function loadGoal() {
    try {
      const raw = localStorage.getItem(GOAL_STORAGE_KEY);
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) {
        return Math.round(parsed);
      }
    } catch (_) {
      // ignore storage errors
    }
    return DEFAULT_GOAL;
  }

  function saveGoal(minutes) {
    try {
      localStorage.setItem(GOAL_STORAGE_KEY, String(minutes));
    } catch (_) {
      // ignore storage errors
    }
  }

  function loadSessions() {
    try {
      const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.subject === "string" &&
          Number.isFinite(Number(item.duration)) &&
          Number(item.duration) > 0
      );
    } catch (_) {
      return [];
    }
  }

  function saveSessions(sessions) {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch (_) {
      // ignore storage errors
    }
  }

  function escapeCsvCell(value) {
    const str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function formatDate(isoString) {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("tr-TR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function injectStyles() {
    if (document.getElementById("ap-fsl-styles")) return;
    const style = document.createElement("style");
    style.id = "ap-fsl-styles";
    style.textContent = [
      ".ap-fsl-card, .ap-fsl-card * { box-sizing: border-box; max-width: 100%; }",
      ".ap-fsl-card { margin-top: 20px; background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-lg, 18px); box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045)); padding: 20px; width: 100%; overflow-wrap: anywhere; }",
      ".ap-fsl-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }",
      ".ap-fsl-title { margin: 0; font-size: 1.15rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-fsl-goal-box { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 14px; margin-bottom: 16px; }",
      ".ap-fsl-goal-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }",
      ".ap-fsl-goal-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }",
      ".ap-fsl-label { font-size: 0.9rem; font-weight: 600; color: var(--ap-ink, #1f2937); }",
      ".ap-fsl-input { background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-sm, 9px); padding: 8px 10px; font-size: 0.95rem; min-width: 0; width: 100%; }",
      ".ap-fsl-input-sm { width: 96px; }",
      ".ap-fsl-progress-track { width: 100%; height: 12px; background: var(--ap-border, #e7e5e4); border-radius: 999px; overflow: hidden; }",
      ".ap-fsl-progress-fill { height: 100%; width: 0%; background: var(--ap-brand, #0d7a5f); transition: width 0.25s ease; border-radius: 999px; }",
      ".ap-fsl-stats { margin-top: 8px; font-size: 0.9rem; color: var(--ap-muted, #4b5563); font-weight: 500; }",
      ".ap-fsl-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; align-items: end; margin-bottom: 18px; }",
      ".ap-fsl-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }",
      ".ap-fsl-btn { cursor: pointer; border: none; border-radius: var(--ap-radius-sm, 9px); padding: 9px 14px; font-size: 0.9rem; font-weight: 600; background: var(--ap-brand, #0d7a5f); color: #ffffff; transition: background 0.15s ease; white-space: nowrap; }",
      ".ap-fsl-btn:hover { background: var(--ap-brand-hover, #065f46); }",
      ".ap-fsl-btn-secondary { background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); }",
      ".ap-fsl-btn-secondary:hover { background: var(--ap-border, #e7e5e4); }",
      ".ap-fsl-btn-danger { background: var(--ap-danger, #b91c1c); color: #ffffff; padding: 6px 10px; font-size: 0.82rem; }",
      ".ap-fsl-btn-danger:hover { opacity: 0.9; }",
      ".ap-fsl-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }",
      ".ap-fsl-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-sm, 9px); }",
      ".ap-fsl-item-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 200px; }",
      ".ap-fsl-item-main { font-weight: 600; font-size: 0.95rem; color: var(--ap-ink, #1f2937); }",
      ".ap-fsl-item-meta { font-size: 0.85rem; color: var(--ap-muted, #6b7280); }",
      ".ap-fsl-empty { font-size: 0.9rem; color: var(--ap-muted, #6b7280); margin: 4px 0 0; }",
    ].join("\n");
    document.head.appendChild(style);
  }

  function initFocusSessionLog() {
    if (document.getElementById("apFocusSessionLogCard")) return;
    injectStyles();

    let dailyGoal = loadGoal();
    let sessions = loadSessions();

    const card = document.createElement("section");
    card.id = "apFocusSessionLogCard";
    card.className = "ap-fsl-card";
    card.setAttribute("aria-labelledby", "apFslTitle");

    const header = document.createElement("div");
    header.className = "ap-fsl-header";

    const title = document.createElement("h2");
    title.id = "apFslTitle";
    title.className = "ap-fsl-title";
    title.textContent = "Günlük Odak Hedefi & Oturum Kayıt Defteri";

    const csvBtn = document.createElement("button");
    csvBtn.type = "button";
    csvBtn.className = "ap-fsl-btn ap-fsl-btn-secondary";
    csvBtn.textContent = "CSV İndir";

    header.appendChild(title);
    header.appendChild(csvBtn);

    const goalBox = document.createElement("div");
    goalBox.className = "ap-fsl-goal-box";

    const goalRow = document.createElement("div");
    goalRow.className = "ap-fsl-goal-row";

    const goalControls = document.createElement("div");
    goalControls.className = "ap-fsl-goal-controls";

    const goalLabel = document.createElement("label");
    goalLabel.className = "ap-fsl-label";
    goalLabel.setAttribute("for", "apFslGoalInput");
    goalLabel.textContent = "Günlük Hedef (dk):";

    const goalInput = document.createElement("input");
    goalInput.id = "apFslGoalInput";
    goalInput.type = "number";
    goalInput.min = "1";
    goalInput.max = "1440";
    goalInput.className = "ap-fsl-input ap-fsl-input-sm";
    goalInput.value = String(dailyGoal);

    goalControls.appendChild(goalLabel);
    goalControls.appendChild(goalInput);
    goalRow.appendChild(goalControls);

    const progressTrack = document.createElement("div");
    progressTrack.className = "ap-fsl-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Günlük odak hedefi ilerlemesi");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", String(dailyGoal));
    progressTrack.setAttribute("aria-valuenow", "0");

    const progressFill = document.createElement("div");
    progressFill.className = "ap-fsl-progress-fill";
    progressTrack.appendChild(progressFill);

    const statsText = document.createElement("div");
    statsText.className = "ap-fsl-stats";

    goalBox.appendChild(goalRow);
    goalBox.appendChild(progressTrack);
    goalBox.appendChild(statsText);

    const form = document.createElement("form");
    form.className = "ap-fsl-form";

    const subjectField = document.createElement("div");
    subjectField.className = "ap-fsl-field";
    const subjectLabel = document.createElement("label");
    subjectLabel.className = "ap-fsl-label";
    subjectLabel.setAttribute("for", "apFslSubjectInput");
    subjectLabel.textContent = "Ders / Konu Etiketi";
    const subjectInput = document.createElement("input");
    subjectInput.id = "apFslSubjectInput";
    subjectInput.type = "text";
    subjectInput.required = true;
    subjectInput.maxLength = 80;
    subjectInput.placeholder = "Örn. Matematik - Türev";
    subjectInput.className = "ap-fsl-input";
    subjectField.appendChild(subjectLabel);
    subjectField.appendChild(subjectInput);

    const durationField = document.createElement("div");
    durationField.className = "ap-fsl-field";
    const durationLabel = document.createElement("label");
    durationLabel.className = "ap-fsl-label";
    durationLabel.setAttribute("for", "apFslDurationInput");
    durationLabel.textContent = "Süre (dk)";
    const durationInput = document.createElement("input");
    durationInput.id = "apFslDurationInput";
    durationInput.type = "number";
    durationInput.required = true;
    durationInput.min = "1";
    durationInput.max = "1440";
    durationInput.placeholder = "25";
    durationInput.className = "ap-fsl-input";
    durationField.appendChild(durationLabel);
    durationField.appendChild(durationInput);

    const noteField = document.createElement("div");
    noteField.className = "ap-fsl-field";
    const noteLabel = document.createElement("label");
    noteLabel.className = "ap-fsl-label";
    noteLabel.setAttribute("for", "apFslNoteInput");
    noteLabel.textContent = "Kısa Not";
    const noteInput = document.createElement("input");
    noteInput.id = "apFslNoteInput";
    noteInput.type = "text";
    noteInput.maxLength = 160;
    noteInput.placeholder = "İsteğe bağlı not";
    noteInput.className = "ap-fsl-input";
    noteField.appendChild(noteLabel);
    noteField.appendChild(noteInput);

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "ap-fsl-btn";
    submitBtn.textContent = "Oturum Ekle";

    form.appendChild(subjectField);
    form.appendChild(durationField);
    form.appendChild(noteField);
    form.appendChild(submitBtn);

    const list = document.createElement("ul");
    list.className = "ap-fsl-list";

    const emptyMsg = document.createElement("p");
    emptyMsg.className = "ap-fsl-empty";
    emptyMsg.textContent = "Henüz kayıtlı odak oturumu yok.";

    card.appendChild(header);
    card.appendChild(goalBox);
    card.appendChild(form);
    card.appendChild(list);
    card.appendChild(emptyMsg);

    function render() {
      const totalMinutes = sessions.reduce(
        (sum, s) => sum + (Number(s.duration) || 0),
        0
      );
      const pct =
        dailyGoal > 0 ? Math.min(100, Math.round((totalMinutes / dailyGoal) * 100)) : 0;

      progressFill.style.width = pct + "%";
      progressTrack.setAttribute("aria-valuemax", String(dailyGoal));
      progressTrack.setAttribute("aria-valuenow", String(totalMinutes));
      statsText.textContent =
        "Tamamlanan: " +
        totalMinutes +
        " dk / Hedef: " +
        dailyGoal +
        " dk (%" +
        pct +
        ")";

      list.textContent = "";
      emptyMsg.style.display = sessions.length === 0 ? "block" : "none";
      csvBtn.disabled = sessions.length === 0;

      sessions.forEach((session, idx) => {
        const li = document.createElement("li");
        li.className = "ap-fsl-item";

        const info = document.createElement("div");
        info.className = "ap-fsl-item-info";

        const mainLine = document.createElement("div");
        mainLine.className = "ap-fsl-item-main";
        mainLine.textContent = session.subject + " — " + session.duration + " dk";

        const metaLine = document.createElement("div");
        metaLine.className = "ap-fsl-item-meta";
        const dateStr = formatDate(session.createdAt);
        const parts = [];
        if (session.note) parts.push(session.note);
        if (dateStr) parts.push(dateStr);
        metaLine.textContent = parts.join(" • ");

        info.appendChild(mainLine);
        if (parts.length > 0) {
          info.appendChild(metaLine);
        }

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "ap-fsl-btn ap-fsl-btn-danger";
        delBtn.textContent = "Sil";
        delBtn.addEventListener("click", function () {
          sessions.splice(idx, 1);
          saveSessions(sessions);
          render();
        });

        li.appendChild(info);
        li.appendChild(delBtn);
        list.appendChild(li);
      });
    }

    goalInput.addEventListener("change", function () {
      const val = Number(goalInput.value);
      if (Number.isFinite(val) && val >= 1) {
        dailyGoal = Math.round(val);
        goalInput.value = String(dailyGoal);
        saveGoal(dailyGoal);
        render();
      } else {
        goalInput.value = String(dailyGoal);
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const subject = subjectInput.value.trim();
      const duration = Math.round(Number(durationInput.value));
      const note = noteInput.value.trim();
      if (!subject || !Number.isFinite(duration) || duration <= 0) return;

      sessions.unshift({
        id: String(Date.now()),
        subject: subject,
        duration: duration,
        note: note,
        createdAt: new Date().toISOString(),
      });
      saveSessions(sessions);
      subjectInput.value = "";
      durationInput.value = "";
      noteInput.value = "";
      render();
    });

    csvBtn.addEventListener("click", function () {
      if (sessions.length === 0) return;
      const headerRow = ["Tarih", "Ders/Konu", "Süre (dk)", "Not"];
      const rows = sessions.map((s) =>
        [
          escapeCsvCell(formatDate(s.createdAt)),
          escapeCsvCell(s.subject),
          escapeCsvCell(s.duration),
          escapeCsvCell(s.note || ""),
        ].join(",")
      );
      const csvContent = "\uFEFF" + [headerRow.join(","), ...rows].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "odak-oturum-kayitlari.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });

    const target =
      document.querySelector(".ap-wrap") ||
      document.querySelector("main") ||
      document.body;
    target.appendChild(card);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFocusSessionLog);
  } else {
    initFocusSessionLog();
  }
})();
