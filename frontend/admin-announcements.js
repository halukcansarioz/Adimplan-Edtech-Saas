(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_admin_announcements";
  var AUDIENCES = ["Tüm Kurum", "Öğrenciler", "Veliler", "Koçlar"];
  var TEMPLATES = [
    {
      label: "Deneme Sınavı Duyurusu",
      audience: "Öğrenciler",
      title: "Genel Deneme Sınavı Bilgilendirmesi",
      body: "Değerli öğrencilerimiz, bu hafta sonu kurumumuzda genel deneme sınavı uygulanacaktır. Sınav saatinden 15 dakika önce sınıflarınızda hazır bulunmanızı rica ederiz.",
    },
    {
      label: "Veli Toplantısı",
      audience: "Veliler",
      title: "Dönem İçi Veli Bilgilendirme Toplantısı",
      body: "Sayın velilerimiz, öğrencilerimizin akademik gelişimini ve çalışma planlarını değerlendirmek üzere düzenlenecek veli toplantımıza katılımınızı bekleriz.",
    },
    {
      label: "Kayıt / Ödeme Hatırlatması",
      audience: "Veliler",
      title: "Aylık Ödeme ve Kayıt Yenileme Hatırlatması",
      body: "Sayın velilerimiz, kurum kayıt ve aylık taksit ödemelerinin son günü yaklaşmaktadır. Ödeme detayları için kurum yönetimimizle iletişime geçebilirsiniz.",
    },
  ];

  function loadAnnouncements() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveAnnouncements(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err) {
      // Storage quota or private mode fallback
    }
  }

  function injectStyles() {
    if (document.getElementById("adminAnnouncementsStyles")) return;
    var style = document.createElement("style");
    style.id = "adminAnnouncementsStyles";
    style.textContent = [
      "#adminAnnouncementsCard, #adminAnnouncementsCard * { box-sizing: border-box; }",
      "#adminAnnouncementsCard {",
      "  max-width: 100%;",
      "  width: 100%;",
      "  background: var(--card, #ffffff);",
      "  color: var(--tx, #0f172a);",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "  border-radius: 14px;",
      "  padding: 18px;",
      "  margin-top: 16px;",
      "  margin-bottom: 16px;",
      "  overflow: hidden;",
      "}",
      ".aa-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 14px;",
      "}",
      ".aa-title {",
      "  margin: 0;",
      "  font-size: 17px;",
      "  font-weight: 700;",
      "  color: var(--tx, #0f172a);",
      "  overflow-wrap: anywhere;",
      "}",
      ".aa-subtitle {",
      "  margin: 2px 0 0;",
      "  font-size: 12px;",
      "  color: var(--mu, #64748b);",
      "}",
      ".aa-templates {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  margin-bottom: 14px;",
      "  max-width: 100%;",
      "}",
      ".aa-tpl-btn {",
      "  background: var(--bg, #f8fafc);",
      "  color: var(--tx, #0f172a);",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "  border-radius: 8px;",
      "  padding: 7px 11px;",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  max-width: 100%;",
      "  transition: border-color 0.15s ease, background 0.15s ease;",
      "}",
      ".aa-tpl-btn:hover, .aa-tpl-btn:focus-visible {",
      "  border-color: var(--ac, #4f46e5);",
      "  outline: none;",
      "}",
      ".aa-form {",
      "  display: grid;",
      "  gap: 10px;",
      "  margin-bottom: 16px;",
      "  max-width: 100%;",
      "}",
      ".aa-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  max-width: 100%;",
      "}",
      ".aa-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 4px;",
      "  flex: 1 1 200px;",
      "  min-width: 0;",
      "  max-width: 100%;",
      "}",
      ".aa-label {",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  color: var(--mu, #64748b);",
      "}",
      ".aa-input, .aa-select, .aa-textarea {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  padding: 9px 11px;",
      "  border-radius: 8px;",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "  background: var(--bg, #f8fafc);",
      "  color: var(--tx, #0f172a);",
      "  font-size: 13px;",
      "  font-family: inherit;",
      "}",
      ".aa-textarea {",
      "  min-height: 78px;",
      "  resize: vertical;",
      "}",
      ".aa-submit-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "}",
      ".aa-primary-btn {",
      "  background: var(--ac, #4f46e5);",
      "  color: #ffffff;",
      "  border: none;",
      "  border-radius: 8px;",
      "  padding: 9px 16px;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "}",
      ".aa-status {",
      "  font-size: 12px;",
      "  color: var(--ok, #10b981);",
      "  min-height: 16px;",
      "}",
      ".aa-list {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "  max-width: 100%;",
      "}",
      ".aa-empty {",
      "  padding: 16px;",
      "  text-align: center;",
      "  font-size: 13px;",
      "  color: var(--mu, #64748b);",
      "  border: 1px dashed var(--bd, #e2e8f0);",
      "  border-radius: 10px;",
      "}",
      ".aa-item {",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "  background: var(--bg, #f8fafc);",
      "  border-radius: 10px;",
      "  padding: 12px;",
      "  max-width: 100%;",
      "}",
      ".aa-item-top {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 6px;",
      "  margin-bottom: 6px;",
      "}",
      ".aa-item-title {",
      "  margin: 0;",
      "  font-size: 14px;",
      "  font-weight: 700;",
      "  color: var(--tx, #0f172a);",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      ".aa-badge {",
      "  display: inline-block;",
      "  font-size: 11px;",
      "  font-weight: 600;",
      "  padding: 3px 8px;",
      "  border-radius: 999px;",
      "  background: var(--card, #ffffff);",
      "  color: var(--ac, #4f46e5);",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "}",
      ".aa-item-body {",
      "  margin: 0 0 8px;",
      "  font-size: 13px;",
      "  line-height: 1.5;",
      "  color: var(--tx, #0f172a);",
      "  white-space: pre-wrap;",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      ".aa-item-meta {",
      "  font-size: 11px;",
      "  color: var(--mu, #64748b);",
      "  margin-bottom: 8px;",
      "}",
      ".aa-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  max-width: 100%;",
      "}",
      ".aa-action-btn {",
      "  border: 1px solid var(--bd, #e2e8f0);",
      "  background: var(--card, #ffffff);",
      "  color: var(--tx, #0f172a);",
      "  border-radius: 7px;",
      "  padding: 6px 10px;",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  text-decoration: none;",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 4px;",
      "}",
      ".aa-action-btn.aa-wa {",
      "  border-color: var(--ok, #10b981);",
      "  color: var(--ok, #10b981);",
      "}",
      ".aa-action-btn.aa-del {",
      "  border-color: var(--er, #ef4444);",
      "  color: var(--er, #ef4444);",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function formatAnnouncementText(item) {
    return "[" + item.audience + "] " + item.title + "\n\n" + item.body;
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          onDone(true);
        },
        function () {
          fallbackCopy(text, onDone);
        }
      );
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      onDone(Boolean(ok));
    } catch (err) {
      onDone(false);
    }
  }

  function mount() {
    if (document.getElementById("adminAnnouncementsCard")) return;
    var target =
      document.getElementById("tab-dash") ||
      document.querySelector("main.content") ||
      document.querySelector("main") ||
      document.body;
    if (!target) return;

    injectStyles();

    var card = document.createElement("section");
    card.id = "adminAnnouncementsCard";
    card.className = "card";
    card.setAttribute("aria-label", "Kurum Duyuru Panosu & Toplu Bilgilendirme");

    var header = document.createElement("div");
    header.className = "aa-header";
    var titleWrap = document.createElement("div");
    var h3 = document.createElement("h3");
    h3.className = "aa-title";
    h3.textContent = "Kurum Duyuru Panosu & Toplu Bilgilendirme";
    var sub = document.createElement("p");
    sub.className = "aa-subtitle";
    sub.textContent = "Hedef kitle seçin, hazır şablon kullanın veya duyuru taslağı hazırlayın. Duyurular yalnızca bu tarayıcıda saklanır ve otomatik gönderilmez; \"Metni Kopyala\" veya WhatsApp ile paylaşın.";
    titleWrap.appendChild(h3);
    titleWrap.appendChild(sub);
    header.appendChild(titleWrap);
    card.appendChild(header);

    var tplBar = document.createElement("div");
    tplBar.className = "aa-templates";

    var form = document.createElement("form");
    form.className = "aa-form";

    var row = document.createElement("div");
    row.className = "aa-row";

    var audField = document.createElement("div");
    audField.className = "aa-field";
    var audLabel = document.createElement("label");
    audLabel.className = "aa-label";
    audLabel.setAttribute("for", "aaAudienceSelect");
    audLabel.textContent = "Hedef Kitle";
    var audSelect = document.createElement("select");
    audSelect.id = "aaAudienceSelect";
    audSelect.className = "aa-select";
    AUDIENCES.forEach(function (aud) {
      var opt = document.createElement("option");
      opt.value = aud;
      opt.textContent = aud;
      audSelect.appendChild(opt);
    });
    audField.appendChild(audLabel);
    audField.appendChild(audSelect);

    var titleField = document.createElement("div");
    titleField.className = "aa-field";
    var titleLabel = document.createElement("label");
    titleLabel.className = "aa-label";
    titleLabel.setAttribute("for", "aaTitleInput");
    titleLabel.textContent = "Duyuru Başlığı";
    var titleInput = document.createElement("input");
    titleInput.id = "aaTitleInput";
    titleInput.className = "aa-input";
    titleInput.type = "text";
    titleInput.required = true;
    titleInput.placeholder = "Örn: Hafta Sonu Deneme Sınavı";
    titleField.appendChild(titleLabel);
    titleField.appendChild(titleInput);

    row.appendChild(audField);
    row.appendChild(titleField);
    form.appendChild(row);

    var bodyField = document.createElement("div");
    bodyField.className = "aa-field";
    var bodyLabel = document.createElement("label");
    bodyLabel.className = "aa-label";
    bodyLabel.setAttribute("for", "aaBodyInput");
    bodyLabel.textContent = "Duyuru Metni";
    var bodyInput = document.createElement("textarea");
    bodyInput.id = "aaBodyInput";
    bodyInput.className = "aa-textarea";
    bodyInput.required = true;
    bodyInput.placeholder = "Duyuru detaylarını yazın...";
    bodyField.appendChild(bodyLabel);
    bodyField.appendChild(bodyInput);
    form.appendChild(bodyField);

    var submitRow = document.createElement("div");
    submitRow.className = "aa-submit-row";
    var submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "aa-primary-btn";
    submitBtn.textContent = "Duyuru Ekle";
    var statusEl = document.createElement("span");
    statusEl.className = "aa-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    submitRow.appendChild(submitBtn);
    submitRow.appendChild(statusEl);
    form.appendChild(submitRow);

    TEMPLATES.forEach(function (tpl) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "aa-tpl-btn";
      btn.textContent = tpl.label;
      btn.setAttribute("aria-label", tpl.label + " şablonunu doldur");
      btn.addEventListener("click", function () {
        audSelect.value = tpl.audience;
        titleInput.value = tpl.title;
        bodyInput.value = tpl.body;
        statusEl.textContent = "Şablon form alanlarına uygulandı.";
        titleInput.focus();
      });
      tplBar.appendChild(btn);
    });

    card.appendChild(tplBar);
    card.appendChild(form);

    var listWrap = document.createElement("div");
    listWrap.className = "aa-list";
    card.appendChild(listWrap);

    function setStatus(msg) {
      statusEl.textContent = msg;
      window.setTimeout(function () {
        if (statusEl.textContent === msg) statusEl.textContent = "";
      }, 3000);
    }

    function renderList() {
      var items = loadAnnouncements();
      listWrap.innerHTML = "";
      if (!items.length) {
        var empty = document.createElement("div");
        empty.className = "aa-empty";
        empty.textContent = "Henüz kayıtlı duyuru yok. Yukarıdan yeni duyuru ekleyebilirsiniz.";
        listWrap.appendChild(empty);
        return;
      }

      items.forEach(function (item) {
        var el = document.createElement("article");
        el.className = "aa-item";

        var top = document.createElement("div");
        top.className = "aa-item-top";
        var h4 = document.createElement("h4");
        h4.className = "aa-item-title";
        h4.textContent = item.title;
        var badge = document.createElement("span");
        badge.className = "aa-badge";
        badge.textContent = item.audience;
        top.appendChild(h4);
        top.appendChild(badge);
        el.appendChild(top);

        var bodyP = document.createElement("p");
        bodyP.className = "aa-item-body";
        bodyP.textContent = item.body;
        el.appendChild(bodyP);

        if (item.createdAt) {
          var meta = document.createElement("div");
          meta.className = "aa-item-meta";
          meta.textContent = item.createdAt;
          el.appendChild(meta);
        }

        var actions = document.createElement("div");
        actions.className = "aa-actions";

        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "aa-action-btn";
        copyBtn.textContent = "Metni Kopyala";
        copyBtn.setAttribute("aria-label", "Metni Kopyala: " + item.title);
        copyBtn.addEventListener("click", function () {
          copyText(formatAnnouncementText(item), function (ok) {
            setStatus(ok ? "Duyuru metni panoya kopyalandı." : "Kopyalama başarısız oldu.");
          });
        });

        var waBtn = document.createElement("button");
        waBtn.type = "button";
        waBtn.className = "aa-action-btn aa-wa";
        waBtn.textContent = "WhatsApp";
        waBtn.setAttribute("aria-label", "WhatsApp: " + item.title);
        waBtn.addEventListener("click", function () {
          var url = "https://wa.me/?text=" + encodeURIComponent(formatAnnouncementText(item));
          window.open(url, "_blank", "noopener,noreferrer");
        });

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "aa-action-btn aa-del";
        delBtn.textContent = "Sil";
        delBtn.setAttribute("aria-label", "Sil: " + item.title);
        delBtn.addEventListener("click", function () {
          var next = loadAnnouncements().filter(function (entry) {
            return entry.id !== item.id;
          });
          saveAnnouncements(next);
          renderList();
          setStatus("Duyuru silindi.");
        });

        actions.appendChild(copyBtn);
        actions.appendChild(waBtn);
        actions.appendChild(delBtn);
        el.appendChild(actions);
        listWrap.appendChild(el);
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var title = titleInput.value.trim();
      var body = bodyInput.value.trim();
      var audience = audSelect.value || "Tüm Kurum";
      if (!title || !body) {
        setStatus("Lütfen başlık ve duyuru metni girin.");
        return;
      }

      var items = loadAnnouncements();
      items.unshift({
        id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7),
        audience: audience,
        title: title,
        body: body,
        createdAt: new Date().toLocaleString("tr-TR"),
      });
      saveAnnouncements(items);
      titleInput.value = "";
      bodyInput.value = "";
      renderList();
      setStatus("Duyuru kaydedildi.");
    });

    renderList();
    target.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
