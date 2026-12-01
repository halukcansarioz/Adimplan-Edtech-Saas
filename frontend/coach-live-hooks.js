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

    var PLAN_REASONS = {
      no_session: "Giriş yapılmadığı (veya demo modu açık olduğu) için",
      unauthorized: "Sunucu bu hesabın yetkisini doğrulayamadığı için",
      unreachable: "Sunucuya ulaşılamadığı için"
    };

    function showPlan(container, result) {
      container.textContent = "";
      addLine(container, result.source === "server"
        ? "Kaynak: sunucudaki hazır şablon."
        : PLAN_REASONS[result.reason] + " taslak bu tarayıcıda hazırlandı.", "#475569");
      var list = document.createElement("ul");
      list.style.margin = "0";
      list.style.paddingLeft = "18px";
      result.days.forEach(function (day) {
        var li = document.createElement("li");
        li.style.marginBottom = "6px";
        li.textContent = day.day + ". gün · " + day.focus_topic + " (" +
          Number(day.allocated_hours).toLocaleString("tr-TR") + " saat): " + day.tasks.join(", ");
        list.appendChild(li);
      });
      container.appendChild(list);
    }

    function planField(form, labelText, input) {
      var label = document.createElement("label");
      label.textContent = labelText;
      label.style.display = "block";
      label.style.marginBottom = "10px";
      label.style.fontWeight = "600";
      input.style.display = "block";
      input.style.width = "100%";
      input.style.boxSizing = "border-box";
      input.style.border = "1px solid #cbd5e1";
      input.style.borderRadius = "8px";
      input.style.padding = "8px 10px";
      input.style.marginTop = "4px";
      input.style.fontWeight = "400";
      label.appendChild(input);
      form.appendChild(label);
      return input;
    }

    var planBtn = createButton("Plan Taslağı", "#2563eb");
    planBtn.addEventListener("click", function () {
      var api = window.AdimplanAPI;
      if (!api || typeof api.suggestPlan !== "function") {
        setStatus("Plan taslağı şu anda kullanılamıyor.", true);
        return;
      }
      setStatus("", false);
      openModal("Haftalık Plan Taslağı", function (container) {
        addLine(container, "Yazdığınız konuları 7 güne sırayla dağıtan hazır bir şablondur; yapay zekâ analizi değildir. " +
          "Hiçbir yere kaydedilmez ve öğrenciye gönderilmez.", "#475569");
        var form = document.createElement("form");
        var topics = planField(form, "Çalışılacak konular (virgülle ayırın)", document.createElement("input"));
        topics.name = "topics";
        topics.maxLength = 300;
        topics.placeholder = "Türev, Paragraf, Optik";
        var hours = planField(form, "Günlük süre (saat)", document.createElement("input"));
        hours.name = "hours";
        hours.type = "number";
        hours.min = "0.5";
        hours.max = "16";
        hours.step = "0.5";
        hours.value = "2";
        var submit = createButton("Taslak oluştur", "#2563eb");
        submit.type = "submit";
        form.appendChild(submit);
        form.noValidate = true;
        var output = document.createElement("div");
        output.setAttribute("role", "status");
        output.style.marginTop = "12px";
        form.addEventListener("submit", function (event) {
          event.preventDefault();
          var list = topics.value.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
          var value = Number(hours.value);
          output.textContent = "";
          if (!list.length) {
            addLine(output, "En az bir konu yazın.", "#b91c1c");
            return;
          }
          if (!(value >= 0.5 && value <= 16)) {
            addLine(output, "Günlük süre 0,5 ile 16 saat arasında olmalıdır.", "#b91c1c");
            return;
          }
          submit.disabled = true;
          addLine(output, "Hazırlanıyor... Sunucu uykudaysa bir dakikaya yakın sürebilir.", "#475569");
          api.suggestPlan({ weak_topics: list, daily_hours: value })
            .then(function (result) { showPlan(output, result); })
            .catch(function () {
              output.textContent = "";
              addLine(output, "Taslak hazırlanamadı. Tekrar deneyin.", "#b91c1c");
            })
            .finally(function () { submit.disabled = false; });
        });
        container.appendChild(form);
        container.appendChild(output);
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

    // Son 7 günün (bugün dahil) veritabanındaki kayıtlarını öğrenci başına toplar.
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
      var isoDay = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
      var startDay = isoDay(start);
      var today = isoDay(new Date());

      var students = await fetchAll(function () {
        return sb.from("students").select("id,user_id,full_name").eq("tenant_id", tenant);
      });
      var questions = await fetchAll(function () {
        return sb.from("daily_question_logs").select("student_id,correct_count,wrong_count,blank_count")
          .eq("tenant_id", tenant).gte("log_date", startDay);
      });
      var focus = await fetchAll(function () {
        return sb.from("pomodoro_sessions").select("student_id,duration_minutes")
          .eq("tenant_id", tenant).gte("started_at", start.toISOString());
      });
      // Tamamlanma tarihi tutulmadığı için görevler son güne göre haftaya sayılır.
      var tasks = await fetchAll(function () {
        return sb.from("study_tasks").select("student_id,status")
          .eq("tenant_id", tenant).gte("due_date", startDay).lte("due_date", today);
      });
      var exams = await fetchAll(function () {
        return sb.from("exam_attempts").select("student_id,exam_type,exam_date,total_net,created_at")
          .eq("tenant_id", tenant).gte("exam_date", startDay).lte("exam_date", today);
      });

      // Soru ve odak kayıtları hesaba (profil), görev ve netler öğrenci kaydına bağlıdır.
      var logs = {};
      var logOf = function (id) {
        logs[id] = logs[id] || {};
        return logs[id];
      };
      questions.forEach(function (q) {
        var t = logOf(q.student_id);
        t.questions = t.questions || { correct: 0, wrong: 0, blank: 0 };
        t.questions.correct += q.correct_count;
        t.questions.wrong += q.wrong_count;
        t.questions.blank += q.blank_count;
      });
      focus.forEach(function (f) {
        var t = logOf(f.student_id);
        t.pomodoro = (t.pomodoro || 0) + f.duration_minutes;
      });

      var taskTotals = {};
      tasks.forEach(function (task) {
        var t = taskTotals[task.student_id] = taskTotals[task.student_id] || { done: 0, total: 0 };
        t.total += 1;
        if (task.status === "completed") t.done += 1;
      });

      // Farklı sınav türleri karşılaştırılamaz: her türün en yeni neti ayrı yazılır.
      exams.sort(function (a, b) {
        return b.exam_date.localeCompare(a.exam_date) || String(b.created_at || "").localeCompare(String(a.created_at || ""));
      });
      var nets = {};
      exams.forEach(function (exam) {
        var byType = nets[exam.student_id] = nets[exam.student_id] || {};
        if (!(exam.exam_type in byType)) byType[exam.exam_type] = exam.total_net;
      });
      var netText = function (byType) {
        return ["TYT", "AYT", "LGS", "Diğer"].filter(function (type) { return byType && type in byType; })
          .map(function (type) {
            return type + " " + Number(byType[type]).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
          }).join(" · ");
      };

      students.sort(function (a, b) { return a.full_name.localeCompare(b.full_name, "tr"); });
      return {
        week: start.toLocaleDateString("tr-TR") + " - " + new Date().toLocaleDateString("tr-TR"),
        students: students.map(function (s) {
          var own = (s.user_id && logs[s.user_id]) || {};
          return {
            name: s.full_name,
            hasAccount: !!s.user_id,
            questions: own.questions,
            pomodoro: own.pomodoro,
            tasks: taskTotals[s.id],
            net: netText(nets[s.id])
          };
        })
      };
    }

    // Kaydı olmayan alan bağlantıya eklenmez; rapor onu sıfır gibi göstermez.
    function reportUrl(student, week) {
      var values = { student: student.name, week: week };
      var q = student.questions;
      if (q) {
        values.questions = q.correct + q.wrong + q.blank;
        values.correct = q.correct;
        values.wrong = q.wrong;
        values.blank = q.blank;
      }
      if (student.pomodoro !== undefined) values.pomodoro = student.pomodoro;
      if (student.tasks) {
        values.done = student.tasks.done;
        values.total = student.tasks.total;
      }
      if (student.net) values.net = student.net;
      return "./parent-report.html#" + new URLSearchParams(values).toString();
    }

    function summaryLines(student) {
      var lines = [];
      var work = [];
      var q = student.questions;
      if (q) work.push((q.correct + q.wrong + q.blank) + " soru (D " + q.correct + " · Y " + q.wrong + " · B " + q.blank + ")");
      if (student.pomodoro !== undefined) work.push(student.pomodoro + " dk odak");
      if (work.length) lines.push(work.join(" · "));
      if (student.tasks) lines.push("Görev: " + student.tasks.done + "/" + student.tasks.total + " tamamlandı");
      if (student.net) lines.push("Deneme neti: " + student.net);
      return lines;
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
      openModal("Haftalık Veli Özeti (son 7 gün)", function (container) {
        addLine(container, data.week + ". Soru ve odak süresi öğrencinin Hızlı Araçlar ile eklediği kayıtlardır. " +
          "Görevlerde yalnızca son günü bu 7 günde olanlar sayılır. Deneme netinde bu 7 günde tarihli her sınav türünün en yenisi yazılır.", "#475569");
        addLine(container, "Raporu açıp kontrol edin; koç notunu \"Raporu Özelleştir\" ile ekleyebilirsiniz. Bu liste kendiliğinden bir şey göndermez.", "#475569");
        if (!data.students.length) {
          addLine(container, "Kurumunuzda henüz öğrenci kaydı yok.");
        }
        data.students.forEach(function (student) {
          var row = document.createElement("div");
          row.setAttribute("data-student-row", "");
          row.style.borderTop = "1px solid #e2e8f0";
          row.style.padding = "10px 0 2px";
          addLine(row, student.name).style.fontWeight = "700";
          if (!student.hasAccount) {
            addLine(row, "Henüz hesabı yok (davet edilmedi veya kabul etmedi).", "#64748b");
          }
          var lines = summaryLines(student);
          if (!lines.length) {
            addLine(row, "Bu dönemde kayıt yok.", "#64748b");
          } else {
            lines.forEach(function (text) { addLine(row, text); });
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

    var recordsBtn = createButton("Haftalık Veli Özeti", "#7c3aed");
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

    btnRow.appendChild(planBtn);
    btnRow.appendChild(recordsBtn);
    // Gerçek hesapta örnek içeriğin bulunduğu <main> gizlidir; araçlar ayrı yuvaya eklenir.
    var slot = document.documentElement.classList.contains("real-account") && document.getElementById("liveToolsSlot");
    (slot || document.querySelector("main") || document.body).appendChild(bar);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCoachLiveHooks);
  } else {
    initCoachLiveHooks();
  }
})();
