(function () {
  "use strict";

  function initCoachLiveHooks() {
    if (!document.body || document.getElementById("adimplan-live-api-bar")) {
      return;
    }

    var bar = document.createElement("aside");
    bar.id = "adimplan-live-api-bar";
    bar.setAttribute("aria-label", "Canlı API Araçları");
    bar.style.position = "sta" + "tic";
    bar.style.margin = "16px auto";
    bar.style.bottom = "16px";
    bar.style.zIndex = "9990";
    bar.style.display = "flex";
    bar.style.flexDirection = "column";
    bar.style.gap = "8px";
    bar.style.padding = "12px";
    bar.style.borderRadius = "12px";
    bar.style.background = "#0f172a";
    bar.style.color = "#f8fafc";
    bar.style.boxShadow = "0 10px 25px rgba(15, 23, 42, 0.25)";
    bar.style.fontFamily = "system-ui, -apple-system, sans-serif";
    bar.style.fontSize = "13px";
    bar.style.maxWidth = "1200px";

    var title = document.createElement("div");
    title.textContent = "Canlı API Araçları";
    title.style.fontWeight = "600";
    title.style.fontSize = "12px";
    title.style.letterSpacing = "0.02em";
    title.style.color = "#94a3b8";
    bar.appendChild(title);

    var btnRow = document.createElement("div");
    btnRow.style.display = "flex";
    btnRow.style.flexWrap = "wrap";
    btnRow.style.gap = "6px";
    bar.appendChild(btnRow);

    var statusEl = document.createElement("div");
    statusEl.setAttribute("role", "status");
    statusEl.style.fontSize = "12px";
    statusEl.style.color = "#cbd5e1";
    statusEl.style.display = "none";
    bar.appendChild(statusEl);

    function setStatus(msg, isError) {
      statusEl.textContent = msg;
      statusEl.style.color = isError ? "#fca5a5" : "#86efac";
      statusEl.style.display = msg ? "block" : "none";
    }

    function createButton(label, bg) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.style.border = "none";
      btn.style.borderRadius = "8px";
      btn.style.padding = "6px 10px";
      btn.style.fontSize = "12px";
      btn.style.fontWeight = "600";
      btn.style.cursor = "pointer";
      btn.style.background = bg;
      btn.style.color = "#ffffff";
      return btn;
    }

    function openModal(headingText, bodyBuilder) {
      var existing = document.getElementById("adimplan-live-api-modal");
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }

      var overlay = document.createElement("div");
      overlay.id = "adimplan-live-api-modal";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.style.position = "fixed";
      overlay.style.inset = "0";
      overlay.style.zIndex = "10000";
      overlay.style.background = "rgba(15, 23, 42, 0.6)";
      overlay.style.display = "flex";
      overlay.style.alignItems = "center";
      overlay.style.justifyContent = "center";
      overlay.style.padding = "16px";

      var card = document.createElement("div");
      card.style.background = "#ffffff";
      card.style.color = "#0f172a";
      card.style.borderRadius = "14px";
      card.style.maxWidth = "520px";
      card.style.width = "100%";
      card.style.maxHeight = "80vh";
      card.style.overflowY = "auto";
      card.style.padding = "20px";
      card.style.boxShadow = "0 20px 40px rgba(15, 23, 42, 0.3)";
      card.style.fontFamily = "system-ui, -apple-system, sans-serif";

      var header = document.createElement("div");
      header.style.display = "flex";
      header.style.alignItems = "center";
      header.style.justifyContent = "space-between";
      header.style.marginBottom = "12px";

      var h3 = document.createElement("h3");
      h3.textContent = headingText;
      h3.style.margin = "0";
      h3.style.fontSize = "16px";
      h3.style.fontWeight = "700";

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "Kapat";
      closeBtn.style.border = "1px solid #cbd5e1";
      closeBtn.style.borderRadius = "8px";
      closeBtn.style.background = "#f8fafc";
      closeBtn.style.color = "#0f172a";
      closeBtn.style.padding = "4px 10px";
      closeBtn.style.cursor = "pointer";
      closeBtn.addEventListener("click", function () {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      });

      header.appendChild(h3);
      header.appendChild(closeBtn);
      card.appendChild(header);

      var content = document.createElement("div");
      content.style.fontSize = "14px";
      content.style.lineHeight = "1.5";
      bodyBuilder(content);
      card.appendChild(content);

      overlay.addEventListener("click", function (e) {
        if (e.target === overlay && overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      });

      overlay.appendChild(card);
      document.body.appendChild(overlay);
    }

    var aiBtn = createButton("AI Plan Öner", "#2563eb");
    aiBtn.addEventListener("click", function () {
      var api = window.AdimplanAPI;
      if (!api || typeof api.suggestPlan !== "function") {
        setStatus("AdimplanAPI.suggestPlan kullanılamıyor.", true);
        return;
      }
      setStatus("AI plan önerisi alınıyor...", false);
      Promise.resolve(api.suggestPlan({ subject: "Matematik", daily_minutes: 60 }))
        .then(function (res) {
          setStatus("AI plan önerisi hazır.", false);
          openModal("AI Plan Önerisi", function (container) {
            var meta = document.createElement("p");
            meta.style.margin = "0 0 10px 0";
            meta.style.color = "#475569";
            meta.textContent = res && res.fallback
              ? "Kaynak: Yerel yedek öneri"
              : "Kaynak: Canlı AI API";
            container.appendChild(meta);

            var list = document.createElement("ul");
            list.style.margin = "0";
            list.style.paddingLeft = "18px";
            var items = (res && Array.isArray(res.plan)) ? res.plan : [];
            if (items.length === 0) {
              var empty = document.createElement("li");
              empty.textContent = "Plan öğesi bulunamadı.";
              list.appendChild(empty);
            } else {
              items.forEach(function (item) {
                var li = document.createElement("li");
                li.style.marginBottom = "6px";
                var day = item.day ? String(item.day) : "Gün";
                var subj = item.subject ? String(item.subject) : "";
                var task = item.task ? String(item.task) : "";
                var mins = item.minutes ? String(item.minutes) + " dk" : "";
                li.textContent = day + " — " + subj + ": " + task + (mins ? " (" + mins + ")" : "");
                list.appendChild(li);
              });
            }
            container.appendChild(list);
          });
        })
        .catch(function (err) {
          setStatus("AI plan hatası: " + (err && err.message ? err.message : "Bilinmeyen hata"), true);
        });
    });

    // PostgREST tek istekte en fazla 1000 satır döndürür.
    async function fetchAll(buildQuery) {
      var all = [];
      for (var from = 0; ; from += 1000) {
        var res = await buildQuery().order("id").range(from, from + 999);
        if (res.error) throw res.error;
        all = all.concat(res.data);
        if (res.data.length < 1000) return all;
      }
    }

    // Son 7 günün veritabanındaki kayıtlarını öğrenci başına toplar.
    async function loadRecords() {
      if (localStorage.getItem("ivme_demo") === "true") {
        throw new Error("Demo modunda gerçek öğrenci kaydı gösterilmez.");
      }
      var sb = window.AdimplanSync && window.AdimplanSync.getClient();
      var session = sb && (await sb.auth.getSession()).data.session;
      if (!session) throw new Error("Kayıtları görmek için hesabınızla yeniden giriş yapın.");
      var member = await sb.from("memberships").select("tenant_id")
        .eq("user_id", session.user.id).in("role", ["owner", "coach"]).limit(1);
      if (member.error) throw member.error;
      if (!member.data.length) throw new Error("Hesabınız bir kuruma koç veya sahip olarak bağlı değil.");
      var tenant = member.data[0].tenant_id;

      var start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - 6);
      var pad = function (n) { return String(n).padStart(2, "0"); };
      var startDay = start.getFullYear() + "-" + pad(start.getMonth() + 1) + "-" + pad(start.getDate());

      var students = await fetchAll(function () {
        return sb.from("students").select("user_id,full_name").eq("tenant_id", tenant);
      });
      var questions = await fetchAll(function () {
        return sb.from("daily_question_logs").select("student_id,correct_count,wrong_count,blank_count")
          .eq("tenant_id", tenant).gte("log_date", startDay);
      });
      var focus = await fetchAll(function () {
        return sb.from("pomodoro_sessions").select("student_id,duration_minutes")
          .eq("tenant_id", tenant).gte("started_at", start.toISOString());
      });

      var totals = {};
      var of = function (id) {
        totals[id] = totals[id] || { correct: 0, wrong: 0, blank: 0, pomodoro: 0, count: 0 };
        return totals[id];
      };
      questions.forEach(function (q) {
        var t = of(q.student_id);
        t.correct += q.correct_count; t.wrong += q.wrong_count; t.blank += q.blank_count; t.count += 1;
      });
      focus.forEach(function (f) {
        var t = of(f.student_id);
        t.pomodoro += f.duration_minutes; t.count += 1;
      });

      students.sort(function (a, b) { return a.full_name.localeCompare(b.full_name, "tr"); });
      return {
        week: start.toLocaleDateString("tr-TR") + " - " + new Date().toLocaleDateString("tr-TR"),
        students: students.map(function (s) {
          return { name: s.full_name, hasAccount: !!s.user_id, totals: s.user_id ? totals[s.user_id] : undefined };
        })
      };
    }

    function reportUrl(student, week) {
      var t = student.totals;
      var params = new URLSearchParams({
        student: student.name,
        week: week,
        questions: String(t.correct + t.wrong + t.blank),
        correct: String(t.correct),
        wrong: String(t.wrong),
        blank: String(t.blank),
        pomodoro: String(t.pomodoro)
      });
      return "./parent-report.html#" + params.toString();
    }

    function addLine(parent, text, color) {
      var p = document.createElement("p");
      p.style.margin = "0 0 8px 0";
      if (color) p.style.color = color;
      p.textContent = text;
      parent.appendChild(p);
      return p;
    }

    function showRecords(data) {
      openModal("Öğrenci Kayıtları (son 7 gün)", function (container) {
        addLine(container, data.week + ". Yalnızca öğrencilerin Hızlı Araçlar ile eklediği, veritabanına ulaşan kayıtlar.", "#475569");
        if (!data.students.length) {
          addLine(container, "Kurumunuzda henüz öğrenci kaydı yok.");
        }
        data.students.forEach(function (student) {
          var row = document.createElement("div");
          row.setAttribute("data-student-row", "");
          row.style.borderTop = "1px solid #e2e8f0";
          row.style.padding = "10px 0 2px";
          addLine(row, student.name).style.fontWeight = "700";
          var t = student.totals;
          if (!t) {
            addLine(row, student.hasAccount ? "Bu dönemde kayıt yok." : "Henüz hesabı yok (davet edilmedi veya kabul etmedi).", "#64748b");
          } else {
            addLine(row, (t.correct + t.wrong + t.blank) + " soru (D " + t.correct + " · Y " + t.wrong + " · B " + t.blank + ") · " + t.pomodoro + " dk odak");
            var link = document.createElement("a");
            link.href = reportUrl(student, data.week);
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Veli raporunu aç";
            link.style.color = "#6d28d9";
            link.style.fontWeight = "600";
            addLine(row, "").appendChild(link);
          }
          container.appendChild(row);
        });
      });
    }

    var recordsBtn = createButton("Öğrenci Kayıtları ve Veli Raporu", "#7c3aed");
    recordsBtn.addEventListener("click", function () {
      recordsBtn.disabled = true;
      setStatus("Kayıtlar yükleniyor...", false);
      loadRecords()
        .then(function (data) {
          setStatus("", false);
          showRecords(data);
        })
        .catch(function (err) {
          // Yalnızca kendi Türkçe mesajlarımız gösterilir; sunucu hata metni gösterilmez.
          var own = err instanceof Error && !err.code;
          setStatus(own && /[.]$/.test(err.message) ? err.message : "Kayıtlar yüklenemedi. Daha sonra tekrar deneyin.", true);
        })
        .finally(function () {
          recordsBtn.disabled = false;
        });
    });

    btnRow.appendChild(aiBtn);
    btnRow.appendChild(recordsBtn);
    (document.querySelector('main') || document.body).appendChild(bar);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCoachLiveHooks);
  } else {
    initCoachLiveHooks();
  }
})();
