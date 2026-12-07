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
  
  function renderStudents(students, analytics, tasks) {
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
          info.appendChild(node("div", (task.due_date || "Tarih belirlenmedi") + " · " + formatStatus(task.status), "item-meta"));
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
      info.appendChild(node("div", notification.body || new Date(notification.created_at).toLocaleString("tr-TR"), "item-meta"));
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
        .gte("scheduled_at", new Date(Date.now() - 7 * 86400000).toISOString())
        .order("scheduled_at").limit(50))
      : [];
    var notificationRows = unwrap(await sb.from("notifications")
      .select("id,title,body,read_at,created_at")
      .eq("recipient_email", email).order("created_at", { ascending: false }).limit(30));

    renderStudents(students, analytics, tasks);
    renderSessions(sessions, students);
    renderNotifications(notificationRows, sb);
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
