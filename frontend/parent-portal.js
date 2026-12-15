(function () {
  "use strict";

  var statusBox = document.getElementById("status");
  var dashboard = document.getElementById("dashboard");
  var signOut = document.getElementById("signOut");

  function node(tag, text, className) {
    var element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function showMessage(text, isError) {
    statusBox.textContent = text;
    statusBox.classList.toggle("error", !!isError);
  }

  function unwrap(result) {
    if (result.error) throw result.error;
    return result.data || [];
  }

  function empty(list, text) {
    var item = node("li", text, "empty");
    list.appendChild(item);
  }

  function addMetric(parent, label, value) {
    var metric = node("div", "", "metric");
    metric.appendChild(node("span", label));
    metric.appendChild(node("strong", value));
    parent.appendChild(metric);
  }
var STATUS_LABELS = { completed: "Tamamlandı", done: "Tamamlandı", pending: "Bekliyor", in_progress: "Devam ediyor", scheduled: "Planlandı", cancelled: "İptal edildi", canceled: "İptal edildi" };
  function formatStatus(status) { if (!status) return "Belirtilmedi"; var key = String(status).trim().toLowerCase(); return STATUS_LABELS[key] || status; }
  
  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs || {}).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    return el;
  }

  // Öğrencinin son denemelerinin net grafiği (en az 2 deneme varsa çizilir).
  function netChartFor(attempts) {
    var wrap = node("div", "", "net-chart");
    wrap.appendChild(node("h2", "Net gelişimi"));
    var points = attempts.slice(-12);
    if (points.length < 2) {
      wrap.appendChild(node("p", "Grafik için en az iki deneme sonucu gerekir.", "empty"));
      return wrap;
    }
    var W = 320, H = 150, L = 34, R = 10, T = 12, B = 26;
    var nets = points.map(function (p) { return Number(p.total_net) || 0; });
    var min = Math.min.apply(null, nets), max = Math.max.apply(null, nets);
    if (max - min < 4) { max += 2; min -= 2; }
    var pad = (max - min) * 0.1; min = Math.max(0, min - pad); max = max + pad;
    function x(i) { return L + (W - L - R) * (i / (points.length - 1)); }
    function y(v) { return T + (H - T - B) * (1 - (v - min) / (max - min)); }

    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "class": "net-chart-svg" });
    var first = nets[0], last = nets[nets.length - 1], diff = last - first;
    var summary = "Son " + points.length + " denemede net " + first.toLocaleString("tr-TR") + " değerinden " +
      last.toLocaleString("tr-TR") + " değerine " + (diff >= 0 ? "yükseldi" : "düştü") + ".";
    svg.setAttribute("aria-label", summary);
    [0, 0.5, 1].forEach(function (t) {
      var value = min + (max - min) * t, yy = y(value);
      svg.appendChild(svgEl("line", { x1: L, x2: W - R, y1: yy, y2: yy, stroke: "#e2e8f0", "stroke-width": 1 }));
      var label = svgEl("text", { x: L - 4, y: yy + 3, "text-anchor": "end", "font-size": 9, fill: "#64748b" });
      label.textContent = String(Math.round(value));
      svg.appendChild(label);
    });
    svg.appendChild(svgEl("polyline", {
      points: points.map(function (p, i) { return x(i).toFixed(1) + "," + y(nets[i]).toFixed(1); }).join(" "),
      fill: "none", stroke: "#4f46e5", "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round"
    }));
    points.forEach(function (p, i) {
      var dot = svgEl("circle", { cx: x(i).toFixed(1), cy: y(nets[i]).toFixed(1), r: 3.5, fill: "#4f46e5" });
      var title = svgEl("title", {});
      title.textContent = (p.exam_name || "Deneme") + " · " + String(p.exam_date || "") + " · " +
        nets[i].toLocaleString("tr-TR") + " net";
      dot.appendChild(title);
      svg.appendChild(dot);
    });
    [0, points.length - 1].forEach(function (i) {
      var d = new Date(points[i].exam_date);
      var label = svgEl("text", { x: x(i), y: H - 8, "text-anchor": i === 0 ? "start" : "end", "font-size": 9, fill: "#64748b" });
      label.textContent = isNaN(d) ? "" : d.toLocaleDateString(/^en/i.test(document.documentElement.lang || "") ? "en-GB" : "tr-TR", { day: "numeric", month: "short" });
      svg.appendChild(label);
    });
    wrap.appendChild(svg);
    wrap.appendChild(node("p", summary, "muted"));
    return wrap;
  }

  function ensureDigestStyle() {
    if (document.getElementById("parentDigestStyle")) return;
    var style = document.createElement("style");
    style.id = "parentDigestStyle";
    style.textContent = ".digest{margin:10px 0;padding:12px 14px;border-radius:12px;background:rgba(15,118,110,.1);border-left:4px solid #0f766e;font-weight:600;line-height:1.5}.digest span{display:block;font-weight:500;opacity:.85;margin-top:2px}.late{color:#b91c1c;font-weight:700}.ok{color:#047857;font-weight:700}";
    document.head.appendChild(style);
  }

  function isDone(task) { var st = String(task.status || "").toLowerCase(); return st === "completed" || st === "done"; }

  function digestFor(student, tasks, sessions) {
    var today = new Date().toISOString().slice(0, 10);
    var mine = tasks.filter(function (task) { return task.student_id === student.id; });
    var done = mine.filter(isDone).length;
    var late = mine.filter(function (task) { return !isDone(task) && task.due_date && task.due_date < today; }).length;
    var line = mine.length
      ? mine.length + " görevden " + done + " tanesi tamamlandı" + (late ? ", " + late + " tanesi gecikti." : ".")
      : "Henüz görev verilmedi.";
    var next = (sessions || []).filter(function (session) {
      return session.student_id === student.user_id && session.scheduled_at && new Date(session.scheduled_at) > new Date() && formatStatus(session.status) !== "İptal edildi";
    })[0];
    var extra = next ? "Sıradaki görüşme: " + new Date(next.scheduled_at).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "Planlanmış görüşme yok.";
    var box = node("div", line, "digest");
    box.setAttribute("data-digest", "1");
    box.appendChild(node("span", extra));
    return box;
  }

  function renderStudents(students, analytics, tasks, sessions, attemptsByUser) {
    ensureDigestStyle();
    var target = document.getElementById("students");
    target.textContent = "";
    if (!students.length) {
      var emptyCard = node("article", "", "card");
      emptyCard.appendChild(node("h2", "Henüz veli bağlantısı yok"));
      emptyCard.appendChild(node("p", "Koçunuzdan bu hesapta kullandığınız doğrulanmış e-posta adresini öğrenci kaydına bağlamasını isteyin.", "muted"));
      target.appendChild(emptyCard);
      return;
    }

    var analyticsByStudent = {};
    analytics.forEach(function (item) { analyticsByStudent[item.student_id] = item; });
    students.forEach(function (student) {
      var card = node("article", "", "card student");
      var top = node("div", "", "student-top");
      top.appendChild(node("div", student.full_name, "student-name"));
      top.appendChild(node("span", "Bağlı veli hesabı", "tag"));
      card.appendChild(top);

      card.appendChild(digestFor(student, tasks, sessions));
      if (attemptsByUser[student.user_id]) card.appendChild(netChartFor(attemptsByUser[student.user_id]));
      if (student.goal) card.appendChild(node("p", student.goal, "muted"));
      var data = analyticsByStudent[student.id];
      if (data) {
        var metrics = node("div", "", "metrics");
        addMetric(metrics, "Görev tamamlama", data.task_completion_percent === null ? "Veri yok" : "%" + data.task_completion_percent);
        addMetric(metrics, "Son deneme", data.latest_net === null ? "Veri yok" : Number(data.latest_net).toLocaleString("tr-TR") + " net");
        addMetric(metrics, "Son 7 gün soru", String(data.questions_last_7_days));
        addMetric(metrics, "Ortalama konu hakimiyeti", data.average_mastery === null ? "Veri yok" : "%" + data.average_mastery);
        card.appendChild(metrics);
      } else {
        card.appendChild(node("p", "Bu öğrenci için henüz analiz verisi bulunmuyor.", "empty"));
      }

      var studentTasks = tasks.filter(function (task) { return task.student_id === student.id; });
      card.appendChild(node("h2", "Görevler"));
      if (!studentTasks.length) {
        card.appendChild(node("p", "Henüz görev bulunmuyor.", "empty"));
      } else {
        var list = node("ul");
        studentTasks.slice(0, 8).forEach(function (task) {
          var row = node("li");
          var info = node("div");
          info.appendChild(node("div", task.title, "item-title"));
          var overdue = !isDone(task) && task.due_date && task.due_date < new Date().toISOString().slice(0, 10);
          var meta = node("div", (task.due_date || "Tarih belirlenmedi") + " · " + formatStatus(task.status), "item-meta");
          if (overdue) { meta.appendChild(node("span", " · Gecikti", "late")); } else if (isDone(task)) { meta.appendChild(node("span", " ✓", "ok")); }
          info.appendChild(meta);
          row.appendChild(info);
          list.appendChild(row);
        });
        card.appendChild(list);
      }
      target.appendChild(card);
    });
  }

  function renderSessions(sessions, students) {
    var list = document.getElementById("sessions");
    list.textContent = "";
    var names = {};
    students.forEach(function (student) { if (student.user_id) names[student.user_id] = student.full_name; });
    if (!sessions.length) {
      empty(list, "Yaklaşan veya yakın geçmişteki görüşme yok.");
      return;
    }
    sessions.forEach(function (session) {
      var row = node("li");
      var info = node("div");
      info.appendChild(node("div", session.title || "Koçluk görüşmesi", "item-title"));
      info.appendChild(node("div", (names[session.student_id] || "Öğrenci") + " · " +
        new Date(session.scheduled_at).toLocaleString("tr-TR") + " · " + session.duration_minutes + " dk · " + formatStatus(session.status), "item-meta"));
      row.appendChild(info);
      list.appendChild(row);
    });
  }

  function renderPastSessions(sessions, students) {
    var list = document.getElementById("pastSessions");
    if (!list) return;
    list.textContent = "";
    var names = {};
    students.forEach(function (student) { if (student.user_id) names[student.user_id] = student.full_name; });
    if (!sessions.length) {
      empty(list, "Son 4 ayda daha eski görüşme yok.");
      return;
    }
    sessions.slice().reverse().slice(0, 30).forEach(function (session) {
      var row = node("li");
      var info = node("div");
      info.appendChild(node("div", session.title || "Koçluk görüşmesi", "item-title"));
      info.appendChild(node("div", (names[session.student_id] || "Öğrenci") + " · " +
        new Date(session.scheduled_at).toLocaleDateString("tr-TR") + " · " + session.duration_minutes + " dk · " + formatStatus(session.status), "item-meta"));
      row.appendChild(info);
      list.appendChild(row);
    });
  }

  function renderNotifications(notifications, sb) {
    var list = document.getElementById("notifications");
    list.textContent = "";
    if (!notifications.length) {
      empty(list, "Yeni bildirim yok.");
      return;
    }
    notifications.forEach(function (notification) {
      var row = node("li");
      var info = node("div");
      info.appendChild(node("div", notification.title, "item-title"));
      info.appendChild(node("div", notification.body ? new Date(notification.created_at).toLocaleDateString("tr-TR") + " · " + notification.body : new Date(notification.created_at).toLocaleString("tr-TR"), "item-meta"));
      row.appendChild(info);
      if (!notification.read_at) {
        var button = node("button", "Okundu", "read");
        button.type = "button";
        button.addEventListener("click", async function () {
          button.disabled = true;
          var result = await sb.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", notification.id);
          if (result.error) {
            button.disabled = false;
            showMessage("Bildirim durumu güncellenemedi. Tekrar deneyin.", true);
            return;
          }
          button.remove();
        });
        row.appendChild(button);
      }
      list.appendChild(row);
    });
  }

  async function setupDigestPref(sb) {
    var toggle = document.getElementById("digestPrefToggle");
    var status = document.getElementById("digestPrefStatus");
    if (!toggle || !status) return;
    var base = status.textContent;
    var rows = unwrap(await sb.from("parent_email_prefs").select("weekly_digest").limit(1));
    toggle.checked = !!(rows[0] && rows[0].weekly_digest);
    toggle.disabled = false;
    toggle.addEventListener("change", async function () {
      var wanted = toggle.checked;
      toggle.disabled = true;
      var result = await sb.rpc("set_parent_digest_pref", { p_enabled: wanted });
      toggle.disabled = false;
      if (result.error) {
        // Kaydedilmediyse kutu eski haline döner; kullanıcı yanlış bilgilendirilmez.
        toggle.checked = !wanted;
        status.textContent = "Tercihiniz kaydedilemedi. Tekrar deneyin.";
        return;
      }
      status.textContent = (wanted ? "Tercihiniz kaydedildi: açık. " : "Tercihiniz kaydedildi: kapalı. ") + base;
    });
  }

  async function load() {
    var sync = window.AdimplanSync;
    var sb = sync && sync.getClient();
    if (!sb) {
      showMessage("Güvenli bağlantı yapılandırılmamış. Lütfen daha sonra tekrar deneyin.", true);
      return;
    }
    var sessionResult = await sb.auth.getSession();
    var session = sessionResult.data && sessionResult.data.session;
    if (!session) {
      showMessage("Veli panelini açmak için güvenli hesabınızla giriş yapın.");
      window.location.replace("./login.html?next=parent-portal.html");
      return;
    }
    if (window.localStorage.getItem("ivme_demo") === "true") {
      showMessage("Veli paneli demo oturumuyla kullanılamaz. Güvenli hesabınızla giriş yapın.", true);
      return;
    }
    signOut.hidden = false;
    signOut.addEventListener("click", async function () {
      signOut.disabled = true;
      var result = await sb.auth.signOut();
      if (result.error) {
        signOut.disabled = false;
        showMessage("Oturum kapatılamadı. Tekrar deneyin.", true);
        return;
      }
      try { window.sessionStorage.removeItem("adimplan_next"); window.localStorage.removeItem("adimplan_next"); } catch (_e) {}
      window.location.replace("./login.html");
    });

    var email = String(session.user.email || "").trim().toLowerCase();
    if (!email) {
      showMessage("Hesabınızda doğrulanmış bir e-posta bulunmuyor.", true);
      return;
    }
    var links = unwrap(await sb.from("parent_student_links")
      .select("student_id,relationship").eq("parent_email", email).order("created_at"));
    var studentIds = links.map(function (link) { return link.student_id; });
    var students = studentIds.length
      ? unwrap(await sb.from("parent_students_view").select("id,user_id,full_name,goal").in("id", studentIds))
      : [];
    var profiles = students.map(function (student) { return student.user_id; }).filter(Boolean);

    var analytics = studentIds.length
      ? unwrap(await sb.rpc("parent_learning_summary"))
      : [];
    var tasks = studentIds.length
      ? unwrap(await sb.from("parent_study_tasks_view")
        .select("student_id,title,status,due_date,task_type")
        .in("student_id", studentIds).order("due_date", { ascending: true }).limit(100))
      : [];
    var sessions = profiles.length
      ? unwrap(await sb.from("parent_coaching_sessions_view")
        .select("student_id,title,scheduled_at,duration_minutes,status")
        .in("student_id", profiles)
        .gte("scheduled_at", new Date(Date.now() - 120 * 86400000).toISOString())
        .order("scheduled_at").limit(150))
      : [];
    var attemptsByUser = {};
    if (profiles.length) {
      try {
        var attemptRows = unwrap(await sb.from("exam_attempts")
          .select("student_id,exam_name,exam_date,total_net")
          .in("student_id", profiles).order("exam_date", { ascending: true }).limit(400));
        attemptRows.forEach(function (row) {
          (attemptsByUser[row.student_id] = attemptsByUser[row.student_id] || []).push(row);
        });
      } catch (err) { attemptsByUser = {}; }
    }
    var notificationRows = unwrap(await sb.from("notifications")
      .select("id,title,body,read_at,created_at")
      .eq("recipient_email", email).order("created_at", { ascending: false }).limit(30));

    renderStudents(students, analytics, tasks, sessions, attemptsByUser);
    var recentCut = Date.now() - 7 * 86400000;
    renderSessions(sessions.filter(function (x) { return new Date(x.scheduled_at).getTime() >= recentCut; }), students);
    renderPastSessions(sessions.filter(function (x) { return new Date(x.scheduled_at).getTime() < recentCut; }), students);
    renderNotifications(notificationRows, sb);
    setupDigestPref(sb).catch(function () {
      var st = document.getElementById("digestPrefStatus");
      if (st) st.textContent = "Tercih yüklenemedi.";
    });
    dashboard.hidden = false;
    var nav = document.getElementById("parentNav");
    if (nav) nav.hidden = false;
    if (nav && !nav.dataset.bound) {
      nav.dataset.bound = "1";
      var navLinks = nav.querySelectorAll("a");
      navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
          navLinks.forEach(function (item) {
            item.classList.remove("on", "active");
          });
          link.classList.add("on", "active");
        });
      });
    }
    statusBox.hidden = true;
  }

  load().catch(function () {
    showMessage("Veli verileri yüklenemedi. Bağlantıyı ve veli e-posta bağlantısını kontrol edin.", true);
  });
})();
