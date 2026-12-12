(function () {
  "use strict";

  var refreshButton = document.getElementById("studentNotificationRefresh");
  var content = document.getElementById("studentNotificationList");
  if (!refreshButton || !content) return;

  function show(text, error) {
    content.textContent = "";
    var message = document.createElement("p");
    message.className = "lt-muted" + (error ? " lt-error" : "");
    message.textContent = text;
    content.appendChild(message);
  }

  function unwrap(result) {
    if (result.error) throw result.error;
    return result.data || [];
  }

  function render(sessions, notifications, sb, tenantId, userId) {
    content.textContent = "";
    var sections = [
      { title: "Görüşmeler", rows: sessions },
      { title: "Bildirimler", rows: notifications }
    ];
    sections.forEach(function (section) {
      var heading = document.createElement("h3");
      heading.textContent = section.title;
      heading.style.cssText = "font-size:14px;font-weight:800;margin:12px 0 4px";
      content.appendChild(heading);
      if (!section.rows.length) {
        var empty = document.createElement("p");
        empty.className = "lt-muted";
        empty.textContent = section.title === "Görüşmeler" ? "Yaklaşan veya yakın geçmişte görüşme yok." : "Yeni bildirim yok.";
        content.appendChild(empty);
      }
      section.rows.forEach(function (item) {
        var row = document.createElement("div");
        row.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;border-top:1px solid #e2e8f0;padding:10px 0";
        var details = document.createElement("div");
        var title = document.createElement("strong");
        title.textContent = section.title === "Görüşmeler" ? item.title : item.title;
        var meta = document.createElement("p");
        meta.className = "lt-muted";
        meta.textContent = section.title === "Görüşmeler"
          ? new Date(item.scheduled_at).toLocaleString("tr-TR") + " · " + item.duration_minutes + " dk · " + ({ scheduled: "Planlandı", completed: "Tamamlandı", cancelled: "İptal Edildi" }[item.status] || item.status)
          : (item.body ? new Date(item.created_at).toLocaleDateString("tr-TR") + " · " + item.body : new Date(item.created_at).toLocaleString("tr-TR"));
        details.appendChild(title);
        details.appendChild(meta);
        row.appendChild(details);
        if (section.title === "Bildirimler" && !item.read_at) {
          var button = document.createElement("button");
          button.type = "button";
          button.textContent = "Okundu";
          button.addEventListener("click", async function () {
            button.disabled = true;
            var updated = await sb.from("notifications")
              .update({ read_at: new Date().toISOString() })
              .eq("tenant_id", tenantId).eq("recipient_user_id", userId).eq("id", item.id);
            if (updated.error) {
              button.disabled = false;
              show("Bildirim güncellenemedi. Tekrar deneyin.", true);
              return;
            }
            button.remove();
          });
          row.appendChild(button);
        }
        content.appendChild(row);
      });
    });
  }

  async function load() {
    if (localStorage.getItem("ivme_demo") === "true") {
      show("Demo modunda gerçek takvim ve bildirim verileri gösterilmez.");
      return;
    }
    refreshButton.disabled = true;
    show("Takvim ve bildirimler yükleniyor...");
    try {
      var sb = window.AdimplanSync && window.AdimplanSync.getClient();
      var sessionResult = sb && await sb.auth.getSession();
      var session = sessionResult && sessionResult.data && sessionResult.data.session;
      if (!session) {
        show("Gerçek takvim ve bildirimler için hesabınızla yeniden giriş yapın.", true);
        return;
      }
      var userId = session.user.id;
      var member = unwrap(await sb.from("memberships").select("tenant_id")
        .eq("user_id", userId).eq("role", "student").limit(1));
      if (!member.length) {
        show("Öğrenci kurum hesabı bulunamadı.", true);
        return;
      }
      var tenantId = member[0].tenant_id;
      var fromDate = new Date(Date.now() - 7 * 86400000).toISOString();
      var responses = await Promise.all([
        sb.from("coaching_sessions").select("id,title,scheduled_at,duration_minutes,status")
          .eq("tenant_id", tenantId).eq("student_id", userId)
          .gte("scheduled_at", fromDate).order("scheduled_at").limit(30),
        sb.from("notifications").select("id,title,body,read_at,created_at")
          .eq("tenant_id", tenantId).eq("recipient_user_id", userId)
          .order("created_at", { ascending: false }).limit(30)
      ]);
      render(unwrap(responses[0]), unwrap(responses[1]), sb, tenantId, userId);
    } catch (_error) {
      show("Takvim ve bildirimler yüklenemedi. Bağlantınızı veya yetkinizi kontrol edin.", true);
    } finally {
      refreshButton.disabled = false;
    }
  }

  refreshButton.addEventListener("click", load);
  load();
})();
