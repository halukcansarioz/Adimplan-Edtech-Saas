(function () {
  "use strict";

  var STATE_KEY = "adimplan_student_state_v1";
  var MAP_KEY = "ap_stu_resource_cloud_map_v1";
  var ENABLED_KEY = "ap_stu_resource_share_enabled_v1";
  var root;
  var status;
  var list;
  var shareButton;
  var contextCache = null;
  var busy = false;

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; } catch (_error) { return fallback; }
  }

  function message(text, error) {
    if (!status) return;
    status.textContent = text;
    status.style.color = error ? "#b91c1c" : "#475569";
  }

  function friendlyError(error) {
    if (error && error.code === "42501") return "Kaynak paylaşımı henüz etkin değil. Supabase'te 029_student_resource_owner_access.sql migration'ı uygulanmalı.";
    if (error && error.code === "42P01") return "Kaynak tablosu bulunamadı. Supabase migration'larını kontrol edin.";
    return error && error.message ? error.message : "Kaynaklar paylaşılamadı. Bağlantınızı kontrol edin.";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function localResources() {
    var state = readJson(STATE_KEY, {});
    return Array.isArray(state.resources) ? state.resources : [];
  }

  function cloudTitle(resource) {
    var subject = String(resource.subject || "").trim();
    var name = String(resource.name || "").trim();
    return subject ? subject + " · " + name : name;
  }

  async function getContext() {
    if (localStorage.getItem("ivme_demo") === "true") throw new Error("Demo modunda kaynak paylaşımı kullanılamaz.");
    var api = window.AdimplanSync;
    var client = api && typeof api.getClient === "function" ? api.getClient() : null;
    if (!client) throw new Error("Bulut bağlantısı hazır değil. Sayfayı yenileyip tekrar deneyin.");
    var sessionResponse = await client.auth.getSession();
    var session = sessionResponse && sessionResponse.data && sessionResponse.data.session;
    if (!session) throw new Error("Kaynak paylaşımı için öğrenci hesabınızla giriş yapın.");
    var studentsResponse = await client.from("students").select("id,tenant_id")
      .eq("user_id", session.user.id).limit(10);
    if (studentsResponse.error) throw studentsResponse.error;
    var student = (studentsResponse.data || [])[0];
    if (!student) throw new Error("Hesabınız bir kurumun öğrenci profiline bağlı değil.");
    return { client: client, student: student };
  }

  function renderShared(rows) {
    if (!list) return;
    if (!rows.length) {
      list.innerHTML = '<p style="font-size:12px;color:#64748b;margin:6px 0 0">Henüz koçla paylaşılan kaynak yok.</p>';
      return;
    }
    list.innerHTML = rows.map(function (row) {
      var total = Number(row.total_units) || 0;
      var done = Number(row.done_units) || 0;
      return '<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #e2e8f0;font-size:12px"><strong>' + escapeHtml(row.title) + '</strong><span>' + done + "/" + total + " sayfa</span></div>";
    }).join("");
  }

  async function loadShared(ctx) {
    var response = await ctx.client.from("student_resources").select("id,title,total_units,done_units")
      .eq("tenant_id", ctx.student.tenant_id).eq("student_id", ctx.student.id)
      .order("created_at", { ascending: true }).limit(200);
    if (response.error) throw response.error;
    renderShared(response.data || []);
    return response.data || [];
  }

  async function syncResources(ctx, resources, onlyLocalId) {
    var mapping = readJson(MAP_KEY, {});
    var existing = await loadShared(ctx);
    if (onlyLocalId != null) {
      resources = resources.filter(function (resource) { return String(resource.id) === String(onlyLocalId); });
    }
    for (var i = 0; i < resources.length; i += 1) {
      var resource = resources[i];
      var id = String(resource.id);
      var total = Math.max(1, Math.min(5000, Number(resource.pages) || 1));
      var done = Math.max(0, Math.min(total, Number(resource.donePages) || 0));
      var values = { title: cloudTitle(resource), total_units: total, done_units: done };
      var remoteId = mapping[id];
      if (!remoteId) {
        var match = existing.find(function (row) { return row.title === values.title; });
        if (match) remoteId = match.id;
      }
      if (remoteId) {
        var updated = await ctx.client.from("student_resources").update(Object.assign({}, values, { updated_at: new Date().toISOString() }))
          .eq("id", remoteId).eq("tenant_id", ctx.student.tenant_id).eq("student_id", ctx.student.id).select("id");
        if (updated.error) throw updated.error;
        if (!updated.data || !updated.data.length) throw new Error("Paylaşılan kaynak güncellenemedi.");
      } else {
        var inserted = await ctx.client.from("student_resources").insert(Object.assign({}, values, {
          tenant_id: ctx.student.tenant_id,
          student_id: ctx.student.id
        })).select("id");
        if (inserted.error) throw inserted.error;
        remoteId = inserted.data && inserted.data[0] && inserted.data[0].id;
        if (!remoteId) throw new Error("Kaynak kaydedildi bilgisi alınamadı.");
      }
      mapping[id] = remoteId;
    }
    localStorage.setItem(MAP_KEY, JSON.stringify(mapping));
    var rows = await loadShared(ctx);
    return rows.length;
  }

  async function runSync() {
    if (busy) return;
    if (localStorage.getItem(ENABLED_KEY) !== "true") {
      var preview = localResources().map(function (resource) { return "• " + cloudTitle(resource); }).join("\n");
      if (!window.confirm("Bu cihazdaki kaynak listeniz koçunuzla paylaşılacak.\n\n" + (preview || "Henüz kaynak eklenmedi.") + "\n\nDevam edilsin mi?")) return;
    }
    busy = true;
    shareButton.disabled = true;
    try {
      var ctx = contextCache || await getContext();
      contextCache = ctx;
      var count = await syncResources(ctx, localResources());
      localStorage.setItem(ENABLED_KEY, "true");
      shareButton.textContent = "Kaynakları şimdi paylaş";
      message(count + " kaynak koçunuzla paylaşıldı. Eklediğiniz kaynaklar da otomatik güncellenecek.");
    } catch (error) {
      message(friendlyError(error), true);
    } finally {
      busy = false;
      shareButton.disabled = false;
    }
  }

  function queueSync(localId) {
    if (localStorage.getItem(ENABLED_KEY) !== "true" || busy) return;
    window.setTimeout(async function () {
      try {
        contextCache = contextCache || await getContext();
        var resources = localResources();
        var changedId = localId === "__newest__" && resources.length ? resources[0].id : localId;
        var count = await syncResources(contextCache, resources, changedId);
        message(count + " kaynak koçla paylaşılıyor.");
      } catch (error) {
        message(friendlyError(error), true);
      }
    }, 0);
  }

  function mount() {
    var section = document.getElementById("tab-study-resources");
    if (!section || document.getElementById("studentResourceShareCard")) return;
    root = document.createElement("section");
    root.id = "studentResourceShareCard";
    root.style.cssText = "padding:14px;border:1px solid #c7d2fe;border-radius:14px;background:#eef2ff;color:#1e1b4b;margin-bottom:18px";
    root.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div><strong>Koçumla kaynak paylaşımı</strong><p style="font-size:12px;margin:5px 0;color:#475569">Paylaşımı başlattığınızda bu cihazdaki kitap listeniz koç panelindeki Kaynaklar alanında görünür. Sayfa sayıları paylaşılır; fotoğraf veya soru verisi gönderilmez.</p></div><button type="button" id="shareStudentResources" style="border:0;border-radius:10px;padding:9px 12px;background:#4f46e5;color:white;font-weight:700;cursor:pointer">Koçla paylaşımı başlat</button></div><div id="studentResourceShareStatus" role="status" style="font-size:12px;margin-top:8px"></div><div id="studentSharedResources" style="margin-top:4px"></div>';
    section.insertBefore(root, section.firstChild);
    status = root.querySelector("#studentResourceShareStatus");
    list = root.querySelector("#studentSharedResources");
    shareButton = root.querySelector("#shareStudentResources");
    shareButton.addEventListener("click", runSync);
    if (localStorage.getItem(ENABLED_KEY) === "true") {
      shareButton.textContent = "Kaynakları şimdi paylaş";
      getContext().then(function (ctx) {
        contextCache = ctx;
        return loadShared(ctx);
      }).then(function (rows) {
        message(rows.length + " kaynak koçunuzla paylaşılıyor. Yeni kaynaklar otomatik güncellenir.");
      }).catch(function (error) {
        message(friendlyError(error), true);
      });
    } else {
      message(localResources().length + " kaynak bu cihazda kayıtlı. Paylaşımı başlatmak sizin onayınız olmadan gerçekleşmez.");
    }
    document.addEventListener("submit", function (event) {
      if (event.target && event.target.id === "resource-form") queueSync("__newest__");
    }, true);
    document.addEventListener("click", function (event) {
      var button = event.target && event.target.closest && event.target.closest("#resources-list button");
      if (button) {
        var match = String(button.getAttribute("onclick") || "").match(/toggleResourceComplete\((\d+)\)/);
        queueSync(match ? match[1] : null);
      }
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
