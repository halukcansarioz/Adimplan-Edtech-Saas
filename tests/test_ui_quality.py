"""Arayüz kalite kontrolleri: erişilebilirlik (axe), yerleşim kuralları ve ekran puanı.

Görüntü karşılaştırması (baseline PNG) bilerek kullanılmaz: yazı tipleri ortama göre farklı çizildiği için
sürekli yanlış alarm verir. Bunun yerine her ortamda aynı sonucu veren kurallar denetlenir.
Yerelde çalıştırmak için: pip install pytest playwright axe-playwright-python
"""

from pathlib import Path

import pytest
import test_frontend_e2e as _e2e
from playwright.sync_api import sync_playwright

COACH_DB = _e2e.COACH_DB
_tasks_page = _e2e._tasks_page
ANNOUNCEMENT_DB = _e2e.ANNOUNCEMENT_DB
frontend_url = _e2e.frontend_url  # pytest fixture, yeniden kullanilir
axe_mod = pytest.importorskip("axe_playwright_python.sync_playwright")

STUDENT_DB = {"students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}]}
CASES = [
    ("coach-panel.html", "Bireysel Koç", COACH_DB),
    ("student.html", "Öğrenci", STUDENT_DB),
    ("app.html", "Öğrenci", STUDENT_DB),
    ("pricing.html", "Öğrenci", STUDENT_DB),
    ("login.html", "Öğrenci", STUDENT_DB),
    ("parent-portal.html", "Veli", STUDENT_DB),
    # Genel ve araç sayfaları.
    ("flashcard.html", "Öğrenci", STUDENT_DB),
    ("sinav-hazirla.html", "Öğrenci", STUDENT_DB),
    ("index.html", "Öğrenci", STUDENT_DB),
    ("blog.html", "Öğrenci", STUDENT_DB),
    ("404.html", "Öğrenci", STUDENT_DB),
    ("araclar.html", "Öğrenci", STUDENT_DB),
    ("deneme-kronometre.html", "Öğrenci", STUDENT_DB),
    ("odak-araclari.html", "Öğrenci", STUDENT_DB),
    ("koc-profili.html", "Öğrenci", STUDENT_DB),
    ("optical-reader.html", "Öğrenci", STUDENT_DB),
    ("parent-report.html", "Öğrenci", STUDENT_DB),
    ("veli-takip-sistemi.html", "Öğrenci", STUDENT_DB),
    ("dershane-otomasyonu.html", "Öğrenci", STUDENT_DB),
]
PHONE = {"width": 390, "height": 800}


@pytest.mark.parametrize("page_name,role,db", CASES)
def test_no_serious_accessibility_violations(frontend_url, page_name, role, db):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, db, role, PHONE)
        page.wait_for_timeout(3000)
        violations = axe_mod.Axe().run(page).response["violations"]
        bad = [
            (v["id"], [n["target"] for n in v["nodes"][:3]])
            for v in violations
            if v["impact"] in ("critical", "serious")
        ]
        assert bad == []
        browser.close()


@pytest.mark.parametrize("page_name,role,db", CASES)
@pytest.mark.parametrize("viewport", [PHONE, {"width": 1280, "height": 800}])
def test_layout_has_no_horizontal_overflow_and_labelled_controls(frontend_url, page_name, role, db, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, db, role, viewport)
        page.wait_for_timeout(1500)
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        assert overflow <= 1
        unnamed = page.evaluate(
            """() => Array.from(document.querySelectorAll('button, a[href]')).filter(el => {
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') return false;
              return !(el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim()
                && !el.querySelector('img[alt]:not([alt=""]), svg title');
            }).map(el => el.outerHTML.slice(0, 80))"""
        )
        assert unnamed == []
        assert errors == []
        browser.close()


def test_floating_buttons_do_not_overlap_on_phone(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç", PHONE)
        page.wait_for_timeout(2000)
        overlaps = page.evaluate(
            """() => {
              const fixed = Array.from(document.querySelectorAll('button, a')).filter(el => {
                const cs = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return cs.position === 'fixed' && r.width > 0 && r.height > 0 && cs.visibility !== 'hidden';
              }).map(el => el.getBoundingClientRect());
              let n = 0;
              for (let i = 0; i < fixed.length; i++) for (let j = i + 1; j < fixed.length; j++) {
                const a = fixed[i], b = fixed[j];
                if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) n++;
              }
              return n;
            }"""
        )
        assert overlaps == 0
        browser.close()


def test_screen_rating_is_saved_once_per_day(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", {"width": 1280, "height": 800}
        )
        box = page.locator("#ap-screen-rating")
        box.wait_for(timeout=8000)
        assert "Bu ekran işinize yaradı mı?" in box.inner_text()
        box.locator("button[data-score='4']").click()
        page.wait_for_function(
            "document.querySelector('#ap-screen-rating [role=status]').innerText.includes('Teşekkürler')"
        )
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert' && c.table === 'product_feedback')")
        assert len(sent) == 1
        assert sent[0]["payload"]["category"] == "Genel Görüş"
        assert sent[0]["payload"]["message"] == "Puan: 4/5"
        page.reload(wait_until="load")
        page.wait_for_timeout(2500)
        assert page.locator("#ap-screen-rating").count() == 0
        assert errors == []
        browser.close()


def test_screen_rating_hidden_in_demo_mode(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _tasks_page(
            browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", {"width": 1280, "height": 800}
        )
        page.evaluate("localStorage.setItem('ivme_demo','true')")
        page.evaluate("document.getElementById('ap-screen-rating')?.remove(); AdimplanScreenRating.init()")
        page.wait_for_timeout(1500)
        assert page.locator("#ap-screen-rating").count() == 0
        browser.close()


def test_sus_survey_scores_and_saves(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", {"width": 1280, "height": 800}
        )
        page.locator("#ap-sus-open").wait_for(timeout=8000)
        assert page.evaluate("AdimplanSus.score([5,1,5,1,5,1,5,1,5,1])") == 100
        assert page.evaluate("AdimplanSus.score([3,3,3,3,3,3,3,3,3,3])") == 50
        page.locator("#ap-sus-open").click()
        modal = page.locator("#ap-sus-modal")
        modal.locator("button[type=submit]").click()
        assert "10 sorunun hepsini" in modal.inner_text()
        for i in range(10):
            modal.locator(f"input[name=sus{i}][value='{5 if i % 2 == 0 else 1}']").check()
        modal.locator("button[type=submit]").click()
        page.wait_for_function("document.getElementById('ap-sus-modal')?.innerText.includes('Teşekkürler')")
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert' && c.table === 'product_feedback')")
        assert sent and sent[-1]["payload"]["message"].startswith("SUS: 100/100")
        assert errors == []
        browser.close()


def test_page_view_counter_sends_only_path_and_role(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _tasks_page(
            browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", {"width": 1280, "height": 800}
        )
        page.wait_for_function(
            "window.__calls.some(c => c.op === 'rpc' && c.name === 'record_page_view')", timeout=8000
        )
        calls = page.evaluate("window.__calls.filter(c => c.op === 'rpc' && c.name === 'record_page_view')")
        assert len(calls) == 1
        assert calls[0]["args"] == {"p_path": "/student.html", "p_role": "student"}
        browser.close()


def test_first_steps_checklist_for_new_coach_and_student(frontend_url):
    coach_db = {
        "memberships": [{"tenant_id": "ten", "user_id": "me", "role": "coach"}],
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": None, "full_name": "Ayla"}],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "coach-panel.html", coach_db, "Bireysel Koç", {"width": 1280, "height": 800}
        )
        box = page.locator("#ap-first-steps")
        box.wait_for(timeout=8000)
        assert "1/3" in box.inner_text()
        assert box.locator("li[data-done='1']").count() == 1
        assert box.locator("[role=progressbar]").get_attribute("aria-valuenow") == "1"
        box.get_by_role("button", name="Gizle").click()
        page.reload(wait_until="load")
        page.wait_for_timeout(2500)
        assert page.locator("#ap-first-steps").count() == 0
        assert errors == []

        page, errors = _tasks_page(
            browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", {"width": 390, "height": 800}
        )
        box = page.locator("#ap-first-steps")
        box.wait_for(timeout=8000)
        assert "1/3" in box.inner_text()
        assert box.get_by_role("link", name="İlk görevini tamamla").get_attribute("href") == "#liveTasks"
        assert errors == []
        browser.close()


def test_first_steps_hidden_when_everything_is_done(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _tasks_page(
            browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç", {"width": 1280, "height": 800}
        )
        page.wait_for_timeout(3000)
        assert page.locator("#ap-first-steps").count() == 0
        browser.close()


def test_coach_exam_form_suggests_next_exam_name_and_focuses_net(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["exam_attempts"] = [
        {
            "id": "e1",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "TYT Deneme 5",
            "exam_type": "AYT",
            "exam_date": "2026-10-01",
            "total_net": 40,
            "created_at": "2026-10-01",
        }
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveExams > summary")
        page.locator("#liveExams li", has_text="TYT Deneme 5").wait_for()
        assert page.input_value('#liveExams [name="name"]') == "TYT Deneme 6"
        assert page.input_value('#liveExams [name="type"]') == "AYT"
        page.fill('#liveExams [name="net"]', "45")
        page.press('#liveExams [name="net"]', "Enter")
        page.locator("#liveExams li", has_text="TYT Deneme 6").wait_for()
        assert page.input_value('#liveExams [name="name"]') == "TYT Deneme 7"
        assert page.evaluate("document.activeElement.name") == "net"
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert')")
        assert sent[0]["payload"]["exam_name"] == "TYT Deneme 6"
        assert errors == []
        browser.close()


def test_student_today_card_shows_due_late_and_next_session(frontend_url):
    import datetime

    today = datetime.date.today()

    def day(n):
        return (today + datetime.timedelta(days=n)).isoformat()

    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "study_tasks": [
            {
                "id": "t1",
                "tenant_id": "ten",
                "student_id": "s1",
                "title": "Paragraf 20",
                "status": "pending",
                "due_date": day(0),
            },
            {
                "id": "t2",
                "tenant_id": "ten",
                "student_id": "s1",
                "title": "Geciken konu",
                "status": "pending",
                "due_date": day(-2),
            },
            {
                "id": "t3",
                "tenant_id": "ten",
                "student_id": "s1",
                "title": "Bitti",
                "status": "completed",
                "due_date": day(-1),
            },
        ],
        "coaching_sessions": [
            {
                "id": "c1",
                "tenant_id": "ten",
                "student_id": "me",
                "title": "Görüşme",
                "status": "scheduled",
                "scheduled_at": (datetime.datetime.now() + datetime.timedelta(days=2)).isoformat(),
            }
        ],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", {"width": 390, "height": 800})
        card = page.locator("#liveToday")
        card.locator("[data-today-headline]").wait_for(timeout=8000)
        assert "Bugün 1 görevin var." in card.inner_text()
        assert "Paragraf 20" in card.inner_text() and "Geciken konu" in card.inner_text()
        assert "Bitti" not in card.inner_text()
        assert "Gecikti" in card.inner_text()
        assert "Sıradaki görüşme" in card.inner_text()
        assert "3 görevden 1 tanesini tamamladın" in card.inner_text()
        assert errors == []
        browser.close()


def test_coach_today_card_lists_students_needing_attention(frontend_url):
    import copy
    import datetime

    today = datetime.date.today()
    db = copy.deepcopy(COACH_DB)
    db["study_tasks"] = [
        {
            "id": "b1",
            "tenant_id": "ten",
            "student_id": "s2",
            "title": "z",
            "status": "pending",
            "due_date": (today - datetime.timedelta(days=3)).isoformat(),
        }
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        card = page.locator("#liveToday")
        card.locator("[data-today-headline]").wait_for(timeout=8000)
        text = card.inner_text()
        assert "öğrenci bugün dikkat bekliyor" in text
        assert "Bora" in text and "1 gecikmiş görev" in text
        card.get_by_role("link", name="Haftalık özeti aç").click()
        assert page.evaluate("document.getElementById('liveSummary').open") is True
        assert errors == []
        browser.close()


def test_english_mode_translates_composed_sentences_and_live_messages(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci", PHONE)
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(1500)
        out = page.evaluate(
            """() => {
              const d = document.createElement('p');
              d.textContent = '2 öğrenci bugün dikkat bekliyor.';
              const b = document.createElement('p');
              b.textContent = 'Henüz mesaj yok.';
              const c = document.createElement('p');
              c.textContent = '3/5 görev tamamlandı.';
              document.body.append(d, b, c);
              return new Promise(r => setTimeout(() => r([d.textContent, b.textContent, c.textContent]), 500));
            }"""
        )
        browser.close()
    assert out == ["2 student(s) need attention today.", "No messages yet.", "3/5 tasks completed."]


@pytest.mark.parametrize(
    "page_name,expected",
    [
        ("login.html", "Welcome Back"),
        ("pricing.html", "Frequently Asked Questions"),
        ("index.html", "Coach, student and parent in the same system"),
        ("student.html", "Daily Study & Personal Goals"),
        ("parent-portal.html", "Secure parent panel"),
    ],
)
def test_english_mode_covers_public_pages(frontend_url, page_name, expected):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, STUDENT_DB, "Öğrenci", PHONE)
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(2000)
        text = page.inner_text("body")
        browser.close()
    assert expected in text


def test_english_mode_covers_coach_panel_chrome_and_live_announcements(frontend_url):
    db = {**COACH_DB, "institution_announcements": ANNOUNCEMENT_DB["institution_announcements"]}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(2500)
        page.evaluate("document.getElementById('liveAnnouncements').open = true")
        page.wait_for_timeout(1500)
        text = page.evaluate("document.body.textContent")
        browser.close()
    for expected in (
        "ADIMPLAN COACH COMMAND CENTER",
        "Students and parents · 3 notifications",
        "Parents only · 1 notifications",
        "withdrawn",
        "Bora (no account)",
        "Announcements",
    ):
        assert expected in text, expected
    for leftover in ("KOMUTA MERKEZİ", "Yalnızca veliler", "geri çekildi", "(hesabı yok)"):
        assert leftover not in text, leftover


NEW_CARDS = [
    ("app.html", "Öğrenci", "Hedef Net & Ders İlerleme Takibi", "Target Net & Subject Progress Tracking"),
    ("student.html", "Öğrenci", "Günlük Odak & Çalışma Serisi", "Daily Focus & Study Streak"),
    ("parent-portal.html", "Veli", "Haftalık Gelişim & Devam Özeti", "Weekly Progress & Attendance Summary"),
    ("pricing.html", "Öğrenci", "Paket & Kurum Maliyet Hesaplayıcı", "Package & Institution Cost Calculator"),
    ("sinav-hazirla.html", "Öğrenci", "Hazır Sınav Şablonları", "Ready Exam Templates"),
    ("flashcard.html", "Öğrenci", "Aralıklı Tekrar & Zorluk İstatistikleri", "Spaced Repetition & Difficulty Stats"),
    ("odak-araclari.html", "Öğrenci", "Günlük Odak Hedefi & Oturum Kayıt Defteri", "Daily Focus Goal & Session Log"),
    ("araclar.html", "Öğrenci", "Hızlı Araç Arama", "Quick Tool Search"),
    ("program.html", "Öğrenci", "Hızlı Program Şablonları", "Quick Program Templates"),
    ("deneme-kronometre.html", "Öğrenci", "Bölüm Bazlı Hız Analizi", "Section Speed Analysis"),
    ("optical-reader.html", "Öğrenci", "Optik Okuma Geçmişi", "Optical Reading History"),
    ("puan-hesapla.html", "Öğrenci", "Tercih Robotuna Akıllı Aktarım", "Smart Transfer to Preference Robot"),
]


@pytest.mark.parametrize("page_name,role,tr_title,en_title", NEW_CARDS)
def test_new_cards_render_without_errors_and_translate(frontend_url, page_name, role, tr_title, en_title):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, STUDENT_DB, role, PHONE)
        page.wait_for_timeout(1500)
        tr_text = page.inner_text("body")
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(2000)
        en_text = page.inner_text("body")
        browser.close()
    assert not errors, errors
    assert tr_title in tr_text
    assert en_title in en_text


def test_backup_center_never_exports_secrets(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "verilerim.html", STUDENT_DB, "Öğrenci", PHONE)
        page.evaluate(
            """() => {
              localStorage.setItem('adimplan_study_plan', JSON.stringify({a: 1}));
              localStorage.setItem('ivme_accounts', JSON.stringify({x: {passwordHash: 'GIZLI-HASH'}}));
              localStorage.setItem('ivme_admin_pass', 'GIZLI-PAROLA');
              localStorage.setItem('ivme_workspace_key', 'GIZLI-ANAHTAR');
              localStorage.setItem('adimplan_custom_token', 'GIZLI-TOKEN');
            }"""
        )
        page.reload()
        page.wait_for_selector("#personal-data-backup-center")
        with page.expect_download() as dl:
            page.click("#personal-data-backup-center button:has-text('Yedeği İndir')")
        content = open(dl.value.path(), encoding="utf-8").read()
        card = page.inner_text("#personal-data-backup-center")
        browser.close()
    assert not errors, errors
    assert "adimplan_study_plan" in content
    for secret in ("GIZLI-HASH", "GIZLI-PAROLA", "GIZLI-ANAHTAR", "GIZLI-TOKEN", "ivme_accounts"):
        assert secret not in content
    assert "Kişisel Veri ve Çalışma Yedek Merkezi" in card


def test_blog_bookmarks_filter_save_and_translate(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "blog.html", STUDENT_DB, "Öğrenci", PHONE)
        page.wait_for_selector("#apStudyGuidesBar")
        assert "Çalışma Rehberleri Filtresi ve Yer İşaretleri" in page.inner_text("#apStudyGuidesBar")
        page.fill("#apStudyGuidesSearch", "zzzzyokboyle")
        page.wait_for_timeout(300)
        assert "Aramana uyan rehber bulunamadı." in page.inner_text("body")
        page.fill("#apStudyGuidesSearch", "")
        btn = page.locator(".ap-sg-bookmark-btn").first
        assert btn.inner_text() == "Kaydet"
        btn.click()
        assert btn.inner_text() == "Kaydedildi"
        assert btn.get_attribute("aria-pressed") == "true"
        stored = page.evaluate("localStorage.getItem('adimplan_blog_bookmarks')")
        assert stored and stored != "[]"
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(1800)
        text = page.inner_text("#apStudyGuidesBar")
        browser.close()
    assert not errors, errors
    assert "Study Guides Filter & Bookmarks" in text
    assert "All Guides" in text


def test_announcement_board_says_it_does_not_send():
    root = Path(__file__).resolve().parent.parent / "frontend"
    script = (root / "admin-announcements.js").read_text(encoding="utf-8")
    dictionary = (root / "adimplan-i18n.js").read_text(encoding="utf-8")
    assert "otomatik gönderilmez" in script
    assert "not sent automatically" in dictionary


def test_english_mode_covers_legacy_app_workspace(frontend_url):
    db = {**COACH_DB}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "app.html", db, "Bireysel Koç")
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(3000)
        text = page.evaluate("document.body.textContent")
        browser.close()
    for expected in ("Weekly Schedule", "Mistake Box", "Add New Mock Exam", "Student Tasks"):
        assert expected in text, expected
    for leftover in ("Haftalık Program", "Yanlış Kasası", "Yeni Deneme Ekle", "Öğrenci Görevleri", "Koç Özel Vaka"):
        assert leftover not in text, leftover


def test_coach_booking_card_is_turkish_and_translates_to_english(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "koc-profili.html", STUDENT_DB, "Öğrenci")
        page.wait_for_timeout(1500)
        tr_text = page.evaluate("document.body.textContent")
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(2500)
        en_text = page.evaluate("document.body.textContent")
        browser.close()
    assert "Danışmanlık Randevusu ve Uygun Saatler" in tr_text
    assert "Book a Consultation" not in tr_text
    assert "Book a Consultation & Availability" in en_text
    assert "Mon 18:00" in en_text


def test_skip_link_appears_on_keyboard_focus_and_moves_focus_to_main(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", STUDENT_DB, "Öğrenci")
        page.wait_for_timeout(1500)
        page.keyboard.press("Tab")
        focused = page.evaluate("document.activeElement && document.activeElement.id")
        page.wait_for_timeout(400)
        top = page.evaluate("document.getElementById('ap-skip-link').getBoundingClientRect().top")
        page.keyboard.press("Enter")
        main_focused = page.evaluate("document.activeElement && document.activeElement.tagName")
        browser.close()
    assert focused == "ap-skip-link"
    assert top >= 0
    assert main_focused == "MAIN"


def test_legacy_app_student_select_shows_keyboard_focus_ring(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "app.html", {**COACH_DB}, "Bireysel Koç")
        page.wait_for_timeout(1500)
        page.focus("#studentSelect")
        page.keyboard.press("Shift+Tab")
        page.keyboard.press("Tab")
        outline = page.evaluate("getComputedStyle(document.getElementById('studentSelect')).outlineStyle")
        browser.close()
    assert outline != "none"


@pytest.mark.parametrize(
    "page_name,role,db",
    [
        ("student.html", "Öğrenci", STUDENT_DB),
        ("coach-panel.html", "Bireysel Koç", COACH_DB),
        ("program.html", "Öğrenci", STUDENT_DB),
    ],
)
def test_desktop_color_contrast_has_no_violations(frontend_url, page_name, role, db):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, db, role, {"width": 1280, "height": 900})
        page.wait_for_timeout(2500)
        violations = axe_mod.Axe().run(page).response["violations"]
        bad = [(v["id"], [n["target"] for n in v["nodes"][:3]]) for v in violations if v["id"] == "color-contrast"]
        browser.close()
    assert bad == []


def test_dark_theme_is_not_applied_to_light_only_marketing_pages(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "pricing.html", STUDENT_DB, "Öğrenci")
        page.evaluate("localStorage.setItem('adimplan_theme','dark')")
        page.reload()
        page.wait_for_timeout(1500)
        is_dark = page.evaluate("document.documentElement.classList.contains('dark')")
        browser.close()
    assert not is_dark


@pytest.mark.parametrize(
    "page_name,role,db",
    [("student.html", "Öğrenci", STUDENT_DB), ("coach-panel.html", "Bireysel Koç", COACH_DB)],
)
@pytest.mark.parametrize("viewport", [{"width": 1280, "height": 900}, {"width": 390, "height": 800}])
def test_dark_theme_color_contrast_on_panels(frontend_url, page_name, role, db, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, db, role, viewport)
        page.evaluate("localStorage.setItem('adimplan_theme','dark')")
        page.reload()
        page.wait_for_timeout(2500)
        violations = axe_mod.Axe().run(page).response["violations"]
        bad = [(v["id"], [n["target"] for n in v["nodes"][:3]]) for v in violations if v["id"] == "color-contrast"]
        browser.close()
    assert bad == []


def test_optical_reader_header_and_controls_fit_320px_phone(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "optical-reader.html", STUDENT_DB, "Öğrenci", {"width": 320, "height": 640}
        )
        page.wait_for_timeout(1500)
        rights = page.evaluate(
            """() => ['ap-lang-switch','applyQuickKeyBtn','addStudentBtn'].map(
                (id) => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().right : 0; })"""
        )
        browser.close()
    assert all(0 < r <= 320 for r in rights), rights


def test_pricing_header_cta_fits_tablet_width(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "pricing.html", STUDENT_DB, "Öğrenci", {"width": 768, "height": 900}
        )
        page.wait_for_timeout(1500)
        right = page.evaluate(
            "document.querySelector('header a[href=\"#giris\"].inline-flex').getBoundingClientRect().right"
        )
        browser.close()
    assert 0 < right <= 768, right


@pytest.mark.parametrize(
    "page_name,turkish,english",
    [
        ("flashcard.html", "Kayıtlı Kartlar", "Saved Cards"),
        ("optical-reader.html", "Cevap Anahtarı Tanımlama", "Define Answer Key"),
        ("sinav-hazirla.html", "Sınav Ayarları", "Exam Settings"),
        ("kurum-basvuru.html", "Kurum Başvurusu", "Institution Application"),
        ("deneme-kronometre.html", "Sınav Şablonu Seçici", "Exam Template Picker"),
        ("koc-profili.html", "Herkese Açık Koç Profili", "Public Coach Profile"),
        ("kac-net.html", "Bölüm Bazlı Referans Net Tablosu", "Reference Net Table by Program"),
        ("odak-araclari.html", "Günlük Ruh Hali & Enerji", "Daily Mood & Energy"),
        ("blog.html", "Eğitim Stratejileri", "Education Strategies"),
        ("pricing.html", "salt-okunur korumaya alınır", "read-only protection"),
    ],
)
def test_english_mode_translates_tool_pages(frontend_url, page_name, turkish, english):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, page_name, STUDENT_DB, "Öğrenci")
        page.evaluate("localStorage.setItem('adimplan_lang','en')")
        page.reload()
        page.wait_for_timeout(2500)
        text = page.evaluate("document.body.innerText")
        browser.close()
    assert english in text
    assert turkish not in text


def test_pages_loading_supabase_cdn_preconnect_to_it():
    from pathlib import Path

    for page in sorted(Path("frontend").glob("*.html")):
        html = page.read_text(encoding="utf-8")
        if "cdn.jsdelivr.net/npm/@supabase/supabase-js" in html:
            assert 'rel="preconnect" href="https://cdn.jsdelivr.net"' in html, page.name
