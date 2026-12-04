(function () {
  "use strict";

  var role = typeof state !== "undefined" ? state.role : "";
  window.__adimplanCoachLiveEnabled =
    ["Koç", "Bireysel Koç", "Kurumsal Koç", "Dershane Kurumu"].indexOf(role) !== -1 &&
    localStorage.getItem("ivme_demo") !== "true";
  if (!window.__adimplanCoachLiveEnabled) {
    var hint = document.getElementById("liveDataHint");
    if (hint) {
      hint.textContent =
        "Gerçek kurum kayıtları için kurumunuza bağlı koç hesabıyla giriş yapın.";
    }
    return;
  }

  var tab = document.getElementById("tab-5");
  if (!tab || document.getElementById("realCoachWorkspace")) return;

  var section = document.createElement("section");
  section.id = "realCoachWorkspace";
  section.className = "card coach-live-workspace";
  section.innerHTML = `
    <div class="card-head">
      <div>
        <h2 class="card-title">Canlı Öğrenci Yönetimi</h2>
        <p style="margin:5px 0 0;color:var(--muted);font-size:13px">
          Kurum hesabınızdaki öğrenci, görev, deneme ve mesaj kayıtlarını buradan yönetin.
        </p>
      </div>
    </div>
    <div id="liveNotices" class="live-notices" aria-live="polite"></div>
    <details id="liveStudents" class="live-card">
      <summary>Öğrenciler</summary>
      <p class="lt-muted">Kurum hesabınıza bağlı öğrencileri yönetin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveTasks" data-mode="coach" class="live-card">
      <summary>Öğrenci Görevleri</summary>
      <p class="lt-muted">Öğrenciye görev ekleyin ve tamamlanma durumunu izleyin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveWeek" data-mode="coach" class="live-card">
      <summary>Haftalık ve Günlük Program</summary>
      <p class="lt-muted">Görevleri gün bazında görün, ekleyin ve güncelleyin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveGoals" data-mode="coach" class="live-card">
      <summary>Hedefler ve Kaynaklar</summary>
      <p class="lt-muted">Öğrenci hedeflerini ve kaynak ilerlemesini takip edin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveTopics" data-mode="coach" class="live-card">
      <summary>Konu Takibi</summary>
      <p class="lt-muted">Öğrencinin konu ilerlemesini kaydedin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveAnalysis" data-mode="coach" class="live-card">
      <summary>Analiz ve Rapor</summary>
      <p class="lt-muted">Deneme, görev, konu, hedef ve kaynak verilerinden öğrenci özeti alın.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveExams" data-mode="coach" class="live-card">
      <summary>Deneme Netleri</summary>
      <p class="lt-muted">Deneme netlerini kaydedin ve öğrencinin gelişimini izleyin.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <details id="liveMessages" data-mode="coach" class="live-card">
      <summary>Mesajlar <span data-live-count></span></summary>
      <p class="lt-muted">Yalnızca kurum hesabınıza bağlı öğrencilerle yazışın.
        <button type="button" data-live-refresh>Yenile</button>
      </p>
      <div data-live-body><p class="lt-muted">Yükleniyor…</p></div>
    </details>
    <div id="liveToolsSlot" data-real-only></div>
  `;
  tab.insertBefore(section, tab.firstChild);

  function addLiveNavItem() {
    var group = document.getElementById("im-g4");
    if (!group || group.querySelector("[data-live-tab]")) return !!group;

    var button = document.createElement("button");
    button.type = "button";
    button.className = "im-nb";
    button.dataset.liveTab = "true";
    button.textContent = "Canlı Öğrenci Yönetimi";
    button.addEventListener("click", function () {
      group.querySelectorAll(".im-nb").forEach(function (item) {
        item.classList.remove("on");
      });
      button.classList.add("on");
      if (typeof window.switchTab === "function") window.switchTab(5);
    });
    group.insertBefore(button, group.firstChild);
    return true;
  }

  if (!addLiveNavItem()) {
    var observer = new MutationObserver(function () {
      if (addLiveNavItem()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
