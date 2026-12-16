import functools
import io
import json
import re
import threading
import time
import zipfile
from datetime import date, datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qsl, urlparse

import pytest
from playwright.sync_api import sync_playwright

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
PAGES = sorted(page.name for page in (FRONTEND_DIR).glob("*.html"))
VIEWPORTS = [
    ("desktop", {"width": 1440, "height": 900}),
    ("mobile", {"width": 390, "height": 844}),
]


@pytest.fixture(scope="module")
def frontend_url():
    host = "127.0.0." + "1"
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(FRONTEND_DIR))
    server = ThreadingHTTPServer((host, 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://{host}:{port}"
    finally:
        server.shutdown()
        server.server_close()


SIGNED_IN = "localStorage.setItem('ivme_user', JSON.stringify({name: 'Test Koc', role: 'Bireysel Koç'}));"


def _signed_in_page(browser, **kwargs):
    """A page whose first load already has a signed-in user."""
    context = browser.new_context(**kwargs)
    context.add_init_script(
        "if (!sessionStorage.getItem('_signed')) { sessionStorage.setItem('_signed', '1');" + SIGNED_IN + "}"
    )
    return context.new_page()


def _assert_no_overflow(page):
    result = page.evaluate("""() => {
      const width = window.innerWidth + 2;
      const offenders = Array.from(document.querySelectorAll('body *'))
        .map((element) => ({ element, right: Math.ceil(element.getBoundingClientRect().right) }))
        .filter((item) => item.right > width && item.element.getBoundingClientRect().width > 0)
        .sort((a, b) => b.right - a.right)
        .slice(0, 4)
        .map(({ element, right }) => {
          const classes = typeof element.className === 'string' ? element.className.split(/\\s+/).slice(0, 2).join('.') : '';
          return `${element.tagName.toLowerCase()}${element.id ? '#' + element.id : ''}${classes ? '.' + classes : ''}→${right}`;
        }).join(', ');
      return { ok: document.documentElement.scrollWidth <= width, offenders };
    }""")
    assert result["ok"], f"Horizontal overflow detected: {result['offenders']}"


@pytest.mark.parametrize("page_name", PAGES)
def test_basic_accessibility_attributes(frontend_url, page_name):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(f"{frontend_url}/{page_name}", wait_until="load")

        missing_img_alt = page.locator("img:not([alt])").count()
        assert missing_img_alt == 0, f"{page_name}: images missing alt attributes"

        unlabeled_controls = page.evaluate(
            """() => [...document.querySelectorAll('input,select,textarea')].filter((element) => {
                if (element.getAttribute('aria-label') || element.getAttribute('aria-labelledby')) return false;
                if (element.id && document.querySelector(`label[for="${CSS.escape(element.id)}"]`)) return false;
                return element.type !== 'hidden';
            }).length"""
        )
        assert unlabeled_controls == 0, f"{page_name}: unlabeled form controls"
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
@pytest.mark.parametrize("page_name", PAGES)
def test_pages_load_without_js_errors_or_overflow(frontend_url, vp_name, viewport, page_name):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport=viewport)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/{page_name}", wait_until="load")
        assert errors == [], f"JS errors on {page_name} ({vp_name}): {errors}"
        _assert_no_overflow(page)
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_landing_hero_layout_and_ctas(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport=viewport)
        page.goto(f"{frontend_url}/index.html", wait_until="load")

        assert page.locator(".hero h1").is_visible()
        assert page.locator(".hero-showcase svg").is_visible()
        assert page.locator(".hero-ctas a").nth(0).get_attribute("href") == "./login.html#kayit"
        assert page.locator(".hero-ctas a").nth(1).get_attribute("href") == "#ozellikler"
        _assert_no_overflow(page)
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_pricing_ticker_stays_on_one_line(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport=viewport)
        page.goto(f"{frontend_url}/pricing.html", wait_until="load")

        ticker = page.locator(".ticker-track")
        assert ticker.evaluate("(element) => getComputedStyle(element).flexWrap") == "nowrap"
        assert ticker.evaluate("(element) => getComputedStyle(element).whiteSpace") == "nowrap"
        _assert_no_overflow(page)
        browser.close()


def test_service_worker_precaches_shared_assets_and_no_unused_admin_module():
    sw_source = (FRONTEND_DIR / "sw.js").read_text(encoding="utf-8")

    assert "./adimplan-design-system.css" in sw_source
    assert "./adimplan-motion.css" in sw_source
    assert "./adimplan-motion.js" in sw_source
    assert "./adimplan-modern-ui.css" in sw_source
    assert "./admin-enterprise.js" not in sw_source
    assert re.search(r'const CACHE_NAME = "adimplan-pwa-v\d+";', sw_source)


def _minimal_xlsx():
    parts = {
        "[Content_Types].xml": (
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            "</Types>"
        ),
        "_rels/.rels": (
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            "</Relationships>"
        ),
        "xl/workbook.xml": (
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>'
        ),
        "xl/_rels/workbook.xml.rels": (
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            "</Relationships>"
        ),
        "xl/worksheets/sheet1.xml": (
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
            '<row r="1"><c r="A1" t="inlineStr"><is><t>name</t></is></c><c r="B1" t="inlineStr"><is><t>value</t></is></c></row>'
            '<row r="2"><c r="A2" t="inlineStr"><is><t>Elif</t></is></c><c r="B2"><v>42</v></c></row>'
            "</sheetData></worksheet>"
        ),
    }
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as workbook:
        for name, content in parts.items():
            workbook.writestr(name, content)
    return buffer.getvalue()


def test_app_loads_excel_vendor_only_for_excel_upload(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = _signed_in_page(browser)
        xlsx_requests = []
        page.on(
            "request",
            lambda request: xlsx_requests.append(request.url) if "xlsx.full.min.js" in request.url else None,
        )
        page.goto(f"{frontend_url}/app.html", wait_until="domcontentloaded")
        page.wait_for_function("() => typeof window.handleCsvFile === 'function'")
        assert xlsx_requests == []

        page.locator("#csvFileInput").set_input_files(
            {"name": "sample.csv", "mimeType": "text/csv", "buffer": b"name,value\nElif,42"}
        )
        page.wait_for_function("() => document.querySelector('#csvTextInput').value.includes('Elif,42')")
        assert xlsx_requests == []

        page.locator("#csvFileInput").set_input_files(
            {
                "name": "sample.xlsx",
                "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "buffer": _minimal_xlsx(),
            }
        )
        page.wait_for_function(
            "() => document.querySelector('#csvTextInput').value.includes('name,value') "
            "&& document.querySelector('#csvTextInput').value.includes('Elif,42')",
            timeout=20_000,
        )
        assert len(xlsx_requests) == 1
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_app_onboarding_and_all_tabs(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = _signed_in_page(browser, viewport=viewport)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/app.html", wait_until="load")

        modal = page.locator("#onboardingModal")
        modal.wait_for(state="visible")
        close_btn = page.locator("#onboardingModal button[onclick*='closeOnboardingModal']")
        if close_btn.count() > 0:
            close_btn.first.click()
        else:
            page.locator("#onboardingModal button").first.click()
        modal.wait_for(state="hidden")

        tabs = page.locator(".tabs .tab-btn")
        assert tabs.count() == 6
        for i in range(6):
            tabs.nth(i).click()
            panel = page.locator(f"#tab-{i}")
            assert panel.is_visible(), f"Tab {i} panel not visible on {vp_name}"
            _assert_no_overflow(page)

        assert errors == [], f"JS errors on app.html ({vp_name}): {errors}"
        browser.close()


SUPABASE = "https://mkimvsmlxassitajminz.supabase.co"


def _mock_supabase(target, platform_admin=True, owner=True, password="correct-pass"):
    """Fake Supabase Auth/REST so the admin gates can be tested offline."""

    def handle(route):
        request = route.request
        headers = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
        if request.method == "OPTIONS":
            return route.fulfill(status=204, headers=headers)
        signed_in = request.headers.get("authorization") == "Bearer good-token"
        status, body = 401, {}
        if "/auth/v1/token" in request.url:
            if request.post_data_json.get("password") == password:
                status, body = 200, {"access_token": "good-token"}
            else:
                status = 400
        elif "/auth/v1/user" in request.url and signed_in:
            status, body = (
                200,
                {"id": "u1", "email": "boss@example.com", "app_metadata": {"platform_admin": platform_admin}},
            )
        elif "/rest/v1/memberships" in request.url and signed_in:
            status, body = 200, ([{"id": "m1"}] if owner else [])
        route.fulfill(status=status, json=body, headers=headers)

    target.route(SUPABASE + "/**", handle)


def _admin_login(page, kind, password="correct-pass"):
    email = "#adminEmailIn" if kind == "admin" else "#em"
    secret = "#adminPassIn" if kind == "admin" else "#pw"
    button = "#adminLoginBtn" if kind == "admin" else "#loginBtn"
    page.fill(email, "boss@example.com")
    page.fill(secret, password)
    page.click(button)


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_admin_owner_login(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport=viewport)
        _mock_supabase(context)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/admin.html", wait_until="load")

        _admin_login(page, "admin")
        page.locator("#appShell").wait_for(state="visible")
        assert page.locator("#gate").is_hidden()
        assert page.locator('.top-actions a[href="./index.html"]').inner_text().strip() == "Ana Sayfa"
        assert page.locator('.top-actions a[href="./super-admin.html"]').inner_text().strip() == "⚡ Süper Admin"
        _assert_no_overflow(page)
        page.reload(wait_until="load")
        page.locator("#appShell").wait_for(state="visible")
        page.evaluate("logoutAdmin()")
        page.reload(wait_until="load")
        assert page.locator("#gate").is_visible()

        assert errors == [], f"JS errors on admin.html ({vp_name}): {errors}"
        browser.close()


@pytest.mark.parametrize(
    "page_name,kind,app", [("admin.html", "admin", "#appShell"), ("super-admin.html", "super", "#app")]
)
@pytest.mark.parametrize("password,message", [("wrong", "hatalı"), ("correct-pass", "yetkisi yok")])
def test_admin_gates_reject(frontend_url, page_name, kind, app, password, message):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context()
            _mock_supabase(context, platform_admin=False, owner=False)
            page = context.new_page()
            page.goto(f"{frontend_url}/{page_name}", wait_until="load")
            _admin_login(page, kind, password)
            page.locator("#gateErr").wait_for(state="visible")
            assert message in page.locator("#gateErr").inner_text()
            assert page.locator(app).is_hidden()


@pytest.mark.parametrize("page_name,app", [("admin.html", "#appShell"), ("super-admin.html", "#app")])
def test_admin_gates_ignore_forged_session(frontend_url, page_name, app):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context()
            _mock_supabase(context)
            context.add_init_script(
                "sessionStorage.setItem('ivme_admin_auth','1');"
                "sessionStorage.setItem('ivme_sa_auth_v1','1');"
                "sessionStorage.setItem('adimplan_auth_owner','forged');"
                "sessionStorage.setItem('adimplan_auth_platform','forged');"
                "localStorage.setItem('ivme_admin_pass','old-secret');"
            )
            page = context.new_page()
            page.goto(f"{frontend_url}/{page_name}", wait_until="networkidle")
            assert page.locator("#gate").is_visible()
            assert page.locator(app).is_hidden()
            assert page.evaluate("localStorage.getItem('ivme_admin_pass')") is None


def test_dark_mode_and_tools_dropdown(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = _signed_in_page(browser, viewport={"width": 1280, "height": 800})
        page.goto(f"{frontend_url}/app.html", wait_until="load")
        modal = page.locator("#onboardingModal")
        if modal.is_visible():
            close_btn = page.locator("#onboardingModal button[onclick*='closeOnboardingModal']")
            if close_btn.count() > 0:
                close_btn.first.click()
            else:
                page.locator("#onboardingModal button").first.click()
            modal.wait_for(state="hidden")
        page.locator("#themeToggle").click()
        assert page.locator("html").get_attribute("data-theme") == "dark"
        page.locator("#toolsMenuBtn").click()
        assert "open" in (page.locator("#toolsDropdown").get_attribute("class") or "")
        page.keyboard.press("Escape")
        assert "open" not in (page.locator("#toolsDropdown").get_attribute("class") or "")
        browser.close()


def test_tyt_score_calculator(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = _signed_in_page(browser, viewport={"width": 1280, "height": 800})
        page.goto(f"{frontend_url}/app.html", wait_until="load")
        modal = page.locator("#onboardingModal")
        if modal.is_visible():
            close_btn = page.locator("#onboardingModal button[onclick*='closeOnboardingModal']")
            if close_btn.count() > 0:
                close_btn.first.click()
            else:
                page.locator("#onboardingModal button").first.click()
            modal.wait_for(state="hidden")
        page.locator(".tabs .tab-btn").nth(1).click()
        assert page.locator("#tab-1").is_visible()
        page.fill("#tytTr", "30")
        page.fill("#tytMat", "25")
        page.fill("#tytSos", "15")
        page.fill("#tytFen", "10")
        page.fill("#tytObp", "85")
        ham = float(page.locator("#tytHamOut").inner_text().replace(",", "."))
        yer = float(page.locator("#tytYerOut").inner_text().replace(",", "."))
        assert 100.0 <= ham <= 500.0
        assert ham <= yer <= 560.0
        browser.close()


def test_student_invite_hash_mode(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.add_init_script(
            "localStorage.setItem('ivme_demo', 'true');localStorage.setItem('demo:ivme_onboarding_done', '1');"
        )
        page.goto(f"{frontend_url}/app.html#davet=zeynep", wait_until="load")
        assert "active" in (page.locator("#roleOgr").get_attribute("class") or "")
        assert not page.locator("#onboardingModal").is_visible()
        browser.close()


def test_parent_readonly_share_mode(frontend_url):
    import base64
    import json

    payload = {
        "name": "Ali Yilmaz",
        "target": "Tip",
        "goal": 480,
        "tests": [{"date": "2026-11-01", "tyt": 85}],
        "tasks": [{"title": "Matematik", "done": True}],
    }
    encoded = base64.b64encode(json.dumps(payload).encode("utf-8")).decode("ascii")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/app.html#veli={encoded}", wait_until="load")
        assert errors == []
        assert not page.locator("#onboardingModal").is_visible()
        report = page.locator("#parentView").inner_text()
        assert "Veli Raporu" in report
        assert "Ali Yilmaz" in report and "Matematik" in report and "85" in report
        browser.close()


def test_login_and_register_flow(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()
        # Local-account mode: never let this test reach the real Supabase project.
        context.route("**/config.js", lambda route: route.fulfill(body="", content_type="application/javascript"))
        page.goto(f"{frontend_url}/login.html#kayit", wait_until="load")
        assert page.locator("#registerForm").is_visible()
        page.fill("#regName", "Test Ogrenci")
        page.fill("#regEmail", "test@adimplan.com")
        page.fill("#regPassword", "123456")
        page.check("#regKvkk")
        page.locator("#registerForm button[type='submit']").click()
        page.wait_for_url("**/app.html")
        assert "app.html" in page.url
        page.goto(f"{frontend_url}/login.html", wait_until="load")
        assert page.locator("#loginForm").is_visible()
        page.fill("#loginEmail", "test@adimplan.com")
        page.fill("#loginPassword", "123456")
        page.locator("#loginForm button[type='submit']").click()
        page.wait_for_url("**/app.html")
        assert "app.html" in page.url
        browser.close()


def test_weekly_grid_view_toggle(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = _signed_in_page(browser, viewport={"width": 390, "height": 844})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/app.html", wait_until="load")
        modal = page.locator("#onboardingModal")
        if modal.is_visible():
            close_btn = page.locator("#onboardingModal button[onclick*='closeOnboardingModal']")
            if close_btn.count() > 0:
                close_btn.first.click()
            else:
                page.locator("#onboardingModal button").first.click()
            modal.wait_for(state="hidden")
        page.locator(".tabs .tab-btn").first.click()
        page.locator("#btnViewGrid").click()
        grid = page.locator(".week-grid")
        grid.wait_for(state="visible")
        assert grid.is_visible()
        assert page.locator(".week-grid .week-col").count() == 7
        _assert_no_overflow(page)
        assert errors == []
        browser.close()


def test_super_admin_desktop_and_mobile(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            for vp_name, viewport in VIEWPORTS:
                context = browser.new_context(viewport=viewport)
                _mock_supabase(context)
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
                assert errors == [], f"JS errors on super-admin ({vp_name}): {errors}"
                _assert_no_overflow(page)
                _admin_login(page, "super")
                page.locator("#app").wait_for(state="visible")
                assert page.locator("#tab-subs").is_visible()
                _assert_no_overflow(page)
                page.locator(".nav-btn", has_text="Site İçeriği").click()
                page.locator("#tab-cms").wait_for(state="visible")
                assert page.locator("#tab-cms").is_visible()
                _assert_no_overflow(page)
                page.locator(".nav-btn", has_text="Abonelikler").click()
                page.locator("#tab-subs").wait_for(state="visible")
                assert page.locator("#tab-subs").is_visible()
                assert errors == [], f"JS errors after tab switch ({vp_name}): {errors}"
                context.close()


def _open(browser, url, init_script=""):
    """New page with onboarding skipped, external requests blocked and errors collected."""
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda route: route.abort())
    context.add_init_script(
        "if (!sessionStorage.getItem('_init')) { sessionStorage.setItem('_init', '1');"
        "localStorage.setItem('ivme_onboarding_done', '1');" + SIGNED_IN + init_script + "}"
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("dialog", lambda dialog: dialog.accept())
    page.goto(url, wait_until="load")
    return page, errors


def test_all_inline_handlers_exist(frontend_url):
    """Every function named in an inline on* attribute must be defined."""
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name in PAGES + ["super-admin.html"]:
            page, _ = _open(browser, f"{frontend_url}/{name}")
            missing = page.evaluate(
                r"""() => {
                    const names = new Set();
                    document.querySelectorAll('*').forEach(el => [...el.attributes]
                        .filter(a => a.name.startsWith('on'))
                        .forEach(a => {
                            const m = a.value.trim().match(/^([A-Za-z_$][\w$]*)\s*\(/);
                            if (m && !['if', 'return'].includes(m[1])) names.add(m[1]);
                        }));
                    return [...names].filter(n => typeof window[n] !== 'function');
                }"""
            )
            assert missing == [], f"{name}: {missing}"
            page.context.close()
        browser.close()


def test_coach_module_does_not_blank_main_tabs(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html")
        page.click("[data-im=students]")
        page.click(".im-nb[data-tab='0']")
        assert page.locator("#tab-0").is_visible()
        page.click(".sidebar-nav-item[data-tab='home']")
        assert page.locator("#tab-home").is_visible()
        assert errors == []
        browser.close()


def test_user_text_is_not_executed_as_html(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html")
        page.evaluate(
            """() => {
                window.__xss = 0;
                const evil = '<img src=x onerror="window.__xss=1">';
                cur().name = evil;
                cur().tasks.push({id: 999, title: evil, day: 'Pzt', meta: evil, done: false});
                save(); renderAll(); switchTab(0); toggleSidebarBell();
            }"""
        )
        page.wait_for_timeout(300)
        assert page.evaluate("window.__xss") == 0
        assert errors == []
        browser.close()


def test_curriculum_and_weekly_drag_and_drop(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(
            browser,
            f"{frontend_url}/app.html",
            "localStorage.setItem('ivme_demo', 'true');localStorage.setItem('demo:ivme_onboarding_done', '1');",
        )
        page.evaluate("switchTab(1)")
        assert "undefined" not in page.locator("#curriculumList").inner_text()
        assert page.locator("#curriculumList select").count() > 0
        page.evaluate("switchTab(0); setProgramView('grid')")
        assert page.evaluate("cur().tasks[0].day") == "Pzt"
        page.drag_and_drop(".week-col[data-day=Pzt] .week-task >> nth=0", ".week-col[data-day=Cum]")
        assert page.evaluate("cur().tasks[0].day") == "Cum"
        assert errors == []
        browser.close()


def test_app_survives_partial_saved_state(frontend_url):
    broken = "localStorage.setItem('adimplan_v2_state', JSON.stringify({students: [], corp: {}}));"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html", broken)
        assert page.locator("#studentSelect option").count() > 0
        assert errors == []
        browser.close()


def test_backup_excludes_secrets(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _open(browser, f"{frontend_url}/app.html")
        page.evaluate(
            "localStorage.setItem('ivme_admin_pass', 'SECRET-PASS');"
            "localStorage.setItem('ivme_supabase_anon_key', 'SECRET-KEY')"
        )
        with page.expect_download() as download:
            page.evaluate("exportBackup()")
        content = Path(download.value.path()).read_text(encoding="utf-8")
        assert "SECRET-PASS" not in content and "SECRET-KEY" not in content
        browser.close()


def test_parent_email_request_carries_session_token(frontend_url):
    setup = (
        "localStorage.setItem('ivme_api_url', 'http://127.0.0.1:9');"
        "localStorage.setItem('ivme_supabase_url', 'https://example.supabase.co');"
        "localStorage.setItem('ivme_supabase_anon_key', 'anon');"
        "window.supabase = {createClient: () => ({auth: {getSession: async () =>"
        " ({data: {session: {access_token: 'session-token'}}})}})};"
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html", setup)
        page.evaluate(
            """async () => {
                window.__sent = null;
                window.fetch = async (url, options) => {
                    window.__sent = options.headers;
                    return new Response(JSON.stringify({status: 'dry_run'}), {status: 200});
                };
                document.getElementById('parentReport').value = 'Rapor';
                document.getElementById('parentEmailInput').value = 'veli@example.com';
                await sendParentEmail();
            }"""
        )
        assert page.evaluate("window.__sent.Authorization") == "Bearer session-token"
        assert errors == []
        browser.close()


def test_logout_removes_supabase_session(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, _ = _open(
            browser,
            f"{frontend_url}/app.html",
            "localStorage.setItem('sb-example-auth-token', 'x');",
        )
        page.evaluate("logoutSession()")
        page.wait_for_url("**/login.html")
        assert page.evaluate("localStorage.getItem('sb-example-auth-token')") is None
        browser.close()


def test_onboarding_does_not_block_returning_user(frontend_url):
    """No forced hiding here: a stray CSS brace once kept this window over the whole app."""
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html")
        assert not page.locator("#onboardingModal").is_visible()
        page.click(".sidebar-nav-item[data-tab='home']", timeout=3000)
        page.evaluate("openOnboardingModal()")
        assert page.locator("#onboardingModal").is_visible()
        assert errors == []
        browser.close()


def test_student_detail_opens_every_tab(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html")
        page.click("[data-im=students]")
        page.locator("[data-go^='student_detail:']").first.click()
        tabs = page.eval_on_selector_all("[data-sdt]", "els => els.map(e => e.dataset.sdt)")
        assert len(tabs) >= 9
        for tab in tabs:
            page.click(f"[data-sdt='{tab}']")
            assert page.locator(f"[data-sdt='{tab}'].on").count() == 1
        assert errors == []
        browser.close()


def test_coach_profile_keeps_no_password_and_can_log_out(frontend_url):
    old = (
        "localStorage.setItem('ivme_coach_modules_v1', JSON.stringify("
        "{coach: {name: 'K', email: 'k@example.com', pass: 'plain-secret'}}));"
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _open(browser, f"{frontend_url}/app.html", old)
        assert "plain-secret" not in page.evaluate("localStorage.getItem('ivme_coach_modules_v1')")
        page.click("[data-im=profile]")
        assert page.locator("#ivme-mod-host input[type=password]").count() == 0
        page.click("#im-logout-btn")
        page.wait_for_url("**/login.html")
        assert errors == []
        browser.close()


def test_app_requires_login_and_demo_still_works(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_page()
            page.goto(f"{frontend_url}/app.html")
            page.wait_for_url("**/login.html")
            page.click("#demoBtn")
            page.wait_for_url("**/app.html")
            page.wait_for_load_state("load")
            assert page.locator("#sessionLockOverlay").is_hidden()


def test_idle_session_locks_and_reload_does_not_bypass(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page, errors = _open(browser, f"{frontend_url}/app.html")
            page.evaluate("localStorage.setItem('ivme_last_active', String(Date.now() - 31 * 60 * 1000))")
            page.mouse.move(50, 50)
            page.locator("#sessionLockOverlay").wait_for(state="visible")
            assert page.evaluate("localStorage.getItem('ivme_user')") is None
            page.reload()
            page.wait_for_url("**/login.html")
            assert errors == []


def test_stale_session_is_rejected_on_load(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context()
            context.add_init_script(
                "if (!sessionStorage.getItem('_i')) { sessionStorage.setItem('_i', '1');"
                + SIGNED_IN
                + "localStorage.setItem('ivme_last_active', '1000');}"
            )
            page = context.new_page()
            page.goto(f"{frontend_url}/app.html")
            page.wait_for_url("**/login.html")


def test_invite_hash_cannot_skip_login_where_coach_data_exists(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page, _ = _open(browser, f"{frontend_url}/app.html")
            assert page.evaluate("localStorage.getItem('adimplan_v2_state') !== null || (save(), true)")
            page.evaluate("logoutSession()")
            page.wait_for_url("**/login.html")
            page.goto(f"{frontend_url}/app.html#davet=zeynep")
            page.wait_for_url("**/login.html")


def test_fresh_invite_survives_reload_but_needs_the_link(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_page()
            page.goto(f"{frontend_url}/app.html#davet=zeynep")
            page.reload()
            assert "app.html#davet" in page.url
            page.goto(f"{frontend_url}/login.html")
            page.goto(f"{frontend_url}/app.html")
            page.wait_for_url("**/login.html")


def test_blocked_visit_does_not_break_a_later_invite(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_page()
            page.goto(f"{frontend_url}/app.html")
            page.wait_for_url("**/login.html")
            page.goto(f"{frontend_url}/app.html#davet=zeynep")
            page.wait_for_load_state("load")
            assert "app.html#davet" in page.url


def test_new_v16_pages_load_without_errors(frontend_url):
    pages = ["program.html", "student.html", "coach-panel.html", "pricing.html"]
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            for page_name in pages:
                context = browser.new_context()
                context.add_init_script(SIGNED_IN)
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err, errs=errors: errs.append(str(err)))
                resp = page.goto(f"{frontend_url}/{page_name}", wait_until="load")
                assert resp is not None and resp.status == 200
                assert page.inner_text("body").strip() != ""
                assert errors == []
                context.close()


def test_demo_session_cannot_see_or_change_real_data(frontend_url):
    import json

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page, errors = _open(browser, f"{frontend_url}/app.html")
            page.evaluate(
                "state.students[0].name = 'GERCEK-OGRENCI'; save();"
                "localStorage.setItem('ivme_workspace_key', 'REAL-WORKSPACE-KEY');"
                "localStorage.setItem('supabase_anon_key', 'REAL-SUPA-KEY')"
            )
            real = page.evaluate("localStorage.getItem('adimplan_v2_state')")
            assert "GERCEK-OGRENCI" in real
            page.evaluate("logoutSession()")
            page.wait_for_url("**/login.html")
            page.click("#demoBtn")
            page.wait_for_url("**/app.html")
            page.wait_for_load_state("load")
            assert "GERCEK-OGRENCI" not in page.content()
            assert page.evaluate("localStorage.getItem('ivme_workspace_key')") is None
            assert page.evaluate("localStorage.getItem('supabase_anon_key')") is None
            page.evaluate("state.students[0].name = 'DEMO-DEGISIKLIK'; save()")
            with page.expect_download() as info:
                page.evaluate("exportBackup()")
            backup = json.dumps(json.load(open(info.value.path(), encoding="utf-8")))
            assert "DEMO-DEGISIKLIK" in backup and "GERCEK-OGRENCI" not in backup
            page.evaluate("logoutSession()")
            page.wait_for_url("**/login.html")
            assert page.evaluate("localStorage.getItem('adimplan_v2_state')") == real
            assert page.evaluate("localStorage.getItem('ivme_workspace_key')") == "REAL-WORKSPACE-KEY"
            assert errors == []


def test_real_backup_still_exports_real_data(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page, _ = _open(browser, f"{frontend_url}/app.html")
            page.evaluate("state.students[0].name = 'GERCEK-OGRENCI'; save()")
            with page.expect_download() as info:
                page.evaluate("exportBackup()")
            assert "GERCEK-OGRENCI" in open(info.value.path(), encoding="utf-8").read()


def test_login_uses_configured_supabase_project(frontend_url):
    stub = """
    window.supabase = { createClient: function (url, key) {
      sessionStorage.setItem('_client', JSON.stringify([url, key]));
      return { auth: { signInWithPassword: async function () {
        return { data: { user: { user_metadata: { role: 'Koç' } } }, error: null };
      } } };
    } };
    """
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context()
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda route: route.abort())
            context.route(
                "**/@supabase/supabase-js@2",
                lambda route: route.fulfill(body=stub, content_type="application/javascript"),
            )
            page = context.new_page()
            page.goto(f"{frontend_url}/login.html")
            page.fill("#loginEmail", "koc@example.com")
            page.fill("#loginPassword", "123456")
            page.locator("#loginForm button[type='submit']").click()
            page.wait_for_url("**/app.html")
            page.wait_for_load_state("load")
            client = page.evaluate("JSON.parse(sessionStorage.getItem('_client'))")
            assert client[0] == "https://mkimvsmlxassitajminz.supabase.co"
            assert client[1].startswith("sb_publishable_")
            assert page.evaluate("getSupaCfg().url") == client[0]
            assert page.input_value("#supaKeyInput") == client[1]


def test_program_page_shows_typed_html_as_text(frontend_url):
    payload = '<img src=x onerror="window.__xss=1">'
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context()
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda route: route.abort())
            context.add_init_script(SIGNED_IN)
            page = context.new_page()
            page.goto(f"{frontend_url}/program.html")
            page.evaluate("openTaskModal(null, null)")
            page.evaluate(
                "([a]) => { document.getElementById('task-topic').value = a;"
                " document.getElementById('task-target').value = a; }",
                [payload],
            )
            before = page.evaluate("state.tasks.length")
            page.evaluate("saveTaskFromModal()")
            page.wait_for_timeout(500)
            assert page.evaluate("state.tasks.length") > before
            assert page.evaluate("window.__xss || 0") == 0
            assert payload in page.locator("body").inner_text()


PANELS = [
    ("student.html", "adimplan_student_state_v1"),
    ("coach-panel.html", "adimplan_coach_panel_v1"),
    ("program.html", "adimplan_program_v1"),
]


def _offline_context(browser):
    context = browser.new_context()
    context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda route: route.abort())
    return context


@pytest.mark.parametrize("name,key", PANELS)
def test_panel_requires_login_then_returns(frontend_url, name, key):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page.goto(f"{frontend_url}/{name}")
            page.wait_for_url("**/login.html")
            page.click("#demoBtn")
            destination = "app.html" if name == "coach-panel.html" else name
            page.wait_for_url(f"**/{destination}")


@pytest.mark.parametrize("name,key", PANELS)
def test_panel_demo_data_is_separate(frontend_url, name, key):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page.goto(f"{frontend_url}/login.html")
            page.evaluate("([k]) => localStorage.setItem(k, 'REAL-DATA')", [key])
            page.evaluate("sessionStorage.setItem('adimplan_next', 'https://evil.example/x')")
            page.click("#demoBtn")
            page.wait_for_url("**/app.html")
            page.goto(f"{frontend_url}/{name}")
            page.wait_for_load_state("load")
            assert page.evaluate("([k]) => localStorage.getItem(k)", [key]) != "REAL-DATA"
            page.evaluate("([k]) => localStorage.setItem(k, 'DEMO-WRITE')", [key])
            page.goto(f"{frontend_url}/login.html")
            assert page.evaluate("([k]) => localStorage.getItem(k)", [key]) == "REAL-DATA"


@pytest.mark.parametrize("name,key", PANELS)
def test_panel_idle_session_ends(frontend_url, name, key):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page.goto(f"{frontend_url}/login.html")
            page.click("#demoBtn")
            page.wait_for_url("**/app.html")
            page.goto(f"{frontend_url}/{name}")
            page.evaluate("localStorage.setItem('ivme_last_active', String(Date.now() - 31 * 60 * 1000))")
            page.mouse.move(40, 40)
            page.wait_for_url("**/login.html")
            assert page.evaluate("localStorage.getItem('ivme_user')") is None


def test_auth_callback_index_pkce_redirects_to_login(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page_errors = []
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))
            page.goto(f"{frontend_url}/index.html?code=test-pkce-123")
            page.wait_for_url("**/login.html?code=test-pkce-123")
            assert "login.html?code=test-pkce-123" in page.url
            assert page_errors == []


def test_auth_callback_login_error_banner_visible(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page_errors = []
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))
            page.goto(
                f"{frontend_url}/login.html?error=access_denied&error_description=Email+link+is+invalid+or+has+expired"
            )
            page.wait_for_load_state("domcontentloaded")
            alert = page.locator("#authAlert, #adimplanAuthNotice").first
            alert.wait_for(state="visible", timeout=5000)
            assert alert.is_visible()
            assert alert.inner_text().strip() != ""
            assert page_errors == []


def test_parent_report_renders_url_params(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page_errors = []
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))
            resp = page.goto(
                f"{frontend_url}/parent-report.html?student=Zeynep+Kaya&done=9&total=10&pomodoro=320&net=84.5",
                wait_until="domcontentloaded",
            )
            assert resp is not None and resp.status == 200
            assert page.locator("#reportStudent").is_visible()
            assert page.locator("#reportStudent").inner_text() == "Zeynep Kaya"
            assert page.locator("#kpiCompletion").is_visible()
            assert "%90" in page.locator("#kpiCompletion").inner_text()
            assert page_errors == []


def test_optical_reader_loads_and_scores(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page_errors = []
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))
            resp = page.goto(
                f"{frontend_url}/optical-reader.html",
                wait_until="domcontentloaded",
            )
            assert resp is not None and resp.status == 200
            table = page.locator("#resultsTable")
            table.wait_for(state="visible", timeout=5000)
            assert table.is_visible()
            rows = page.locator("#resultsBody tr")
            assert rows.count() >= 3
            assert "Ahmet Yılmaz" in page.locator("#resultsBody").inner_text()
            assert page_errors == []


@pytest.mark.parametrize("google_enabled", [True, False])
def test_google_button_follows_supabase_provider_setting(frontend_url, google_enabled):
    stub = (
        "window.supabase = {createClient: () => ({auth: {"
        "onAuthStateChange: () => {},"
        "signInWithOAuth: async (o) => { window.__oauth = o; return {}; }}})};"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.route(
                "**/auth/v1/settings",
                lambda r: r.fulfill(
                    json={"external": {"google": google_enabled}},
                    headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"},
                ),
            )
            with page.expect_response("**/auth/v1/settings"):
                page.goto(f"{frontend_url}/login.html")
            button = page.locator("#googleBtn")
            if not google_enabled:
                page.wait_for_timeout(300)
                assert not button.is_visible()
                return
            button.click()
            options = page.evaluate("window.__oauth")
            assert options["provider"] == "google"
            assert options["options"]["redirectTo"] == f"{frontend_url}/login.html"


def test_student_sections_are_inside_main_and_toolbar_collapses(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _offline_context(browser)
            context.add_init_script(SIGNED_IN)
            page = context.new_page()
            page.goto(f"{frontend_url}/student.html")
            assert page.locator("section.section-view").count() > 0
            assert page.locator("main section.section-view").count() == page.locator("section.section-view").count()
            toggle = page.locator("#adimplan-student-live-toggle")
            pomodoro = page.get_by_text("+25 dk Pomodoro Kaydet")
            toggle.click()
            assert not pomodoro.is_visible()
            toggle.click()
            assert pomodoro.is_visible()


@pytest.mark.parametrize(
    "code,message,expected",
    [
        ("invalid_credentials", "Invalid login credentials", "E-posta veya şifre hatalı."),
        ("unknown_code", "Something unexpected", "Giriş sırasında bir hata oluştu."),
    ],
)
def test_login_errors_are_shown_in_turkish(frontend_url, code, message, expected):
    stub = (
        "window.supabase = {createClient: () => ({auth: {"
        "onAuthStateChange: () => {},"
        "signInWithPassword: async () => ({error: {name: 'AuthApiError', status: 400,"
        f"code: '{code}', message: '{message}'}}}})}}}})}};"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/login.html")
            page.fill("#loginEmail", "a@example.com")
            page.fill("#loginPassword", "secret123")
            page.click("#loginSubmit")
            page.locator("#authAlert.show").wait_for()
            assert page.inner_text("#authAlert") == expected


@pytest.mark.parametrize(
    "session,latest,expected,form_visible",
    [
        ("null", "[]", "giriş yapın", False),
        ("{user: {id: 'u1'}}", "[]", "onaylandıktan sonra", True),
        ("{user: {id: 'u1'}}", "[{org_name: 'Rota', status: 'pending'}]", "onay bekliyor", False),
        ("{user: {id: 'u1'}}", "[{org_name: 'Rota', status: 'rejected'}]", "onaylanmadı", True),
    ],
)
def test_organization_request_page_states(frontend_url, session, latest, expected, form_visible):
    stub = (
        "window.supabase = {createClient: () => ({"
        f"auth: {{getSession: async () => ({{data: {{session: {session}}}}})}},"
        "from: () => ({select: () => ({eq: () => ({limit: async () => ({data: []})})})}),"
        f"rpc: async () => ({{data: {latest}}})}})}};"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/kurum-basvuru.html")
            page.get_by_text(expected).wait_for()
            assert page.locator("#requestForm").is_visible() == form_visible


def test_invite_token_leaves_address_bar_and_survives_login(frontend_url):
    token = "a" * 64
    stub = "window.supabase = {createClient: () => ({auth: {getSession: async () => ({data: {session: null}})}})};"
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/davet.html#davet={token}")
            page.get_by_text("davet edilen e-posta").wait_for()
            assert token not in page.url
            assert page.evaluate("sessionStorage.getItem('adimplan_invite')") == token
            assert page.evaluate("sessionStorage.getItem('adimplan_next')") == "davet.html"


@pytest.mark.parametrize(
    "role, memberships, label, target",
    [
        ("Dershane Kurumu", "[]", "Dershane Kurumu", "kurum-basvuru.html"),
        ("Dershane Kurumu", "[{role: 'owner'}]", "Dershane Kurumu", "app.html"),
        ("Bireysel Koç", "[]", "Bireysel Koç", "app.html"),
        ("Bireysel Koç", "[{role: 'student'}]", "Öğrenci", "student.html"),
        ("Öğrenci", "[{role: 'coach'}]", "Koç", "app.html"),
    ],
)
def test_login_keeps_selected_role_and_routes_unlinked_institution(frontend_url, role, memberships, label, target):
    stub = f"""window.supabase = {{createClient: () => ({{
        auth: {{
            signInWithPassword: async () => ({{data: {{user: {{id: 'u', email: 'a@b.com', user_metadata: {{role: '{role}'}}}}}}, error: null}}),
            getSession: async () => ({{data: {{session: null}}}}),
            onAuthStateChange: () => ({{data: {{subscription: {{unsubscribe() {{}}}}}}}}),
        }},
        from: () => {{ const q = {{select: () => q, eq: () => q, limit: async () => ({{data: {memberships}}})}}; return q; }},
    }})}};"""
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            # Hedef sayfanın kendi betikleri sonucu değiştirmesin.
            page.route(f"**/{target}", lambda r: r.fulfill(body="<p>hedef</p>", content_type="text/html"))
            page.goto(f"{frontend_url}/login.html")
            page.fill("#loginEmail", "a@b.com")
            page.fill("#loginPassword", "Parola123!")
            page.click("#loginSubmit")
            page.wait_for_url(f"**/{target}")
            user = page.evaluate("JSON.parse(localStorage.getItem('ivme_user'))")
            assert (user["role"], user["name"]) == (label, "a")


def test_student_quick_records_survive_reload_and_reach_database(frontend_url):
    # İlk yüklemede veritabanı hata verir; kayıt bekler, yenilemeden sonra gönderilir.
    stub = """window.supabase = {createClient: () => ({
        auth: {getSession: async () => ({data: {session: {user: {id: 'u1'}}}})},
        from: (table) => {
            if (table === 'memberships') {
                const q = {select: () => q, eq: () => q, limit: async () => ({data: [{tenant_id: 't1'}], error: null})};
                return q;
            }
            return {insert: async (row) => {
                if (!sessionStorage.getItem('online')) return {error: {code: 'XX000'}};
                sessionStorage.setItem('sent', JSON.stringify([table, row]));
                return {error: null};
            }};
        },
    })};"""
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block")
            context.add_init_script(SIGNED_IN)
            page = context.new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/student.html")
            page.get_by_role("button", name="+25 dk Pomodoro Kaydet").click()
            page.get_by_text("henüz gönderilmedi").wait_for()
            page.evaluate("sessionStorage.setItem('online', '1')")
            page.reload()
            page.wait_for_function("sessionStorage.getItem('sent') !== null")
            table, row = page.evaluate("JSON.parse(sessionStorage.getItem('sent'))")
            assert (table, row["tenant_id"], row["student_id"], row["duration_minutes"]) == (
                "pomodoro_sessions",
                "t1",
                "u1",
                25,
            )
            page.wait_for_function("localStorage.getItem('adimplan_sync_queue') === '[]'")


def test_parent_report_never_fills_missing_fields(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page.goto(f"{frontend_url}/parent-report.html#student=Ali&net=42.50&correct=45&wrong=10&blank=5")
            assert page.locator("#reportStudent").inner_text() == "Ali"
            assert page.locator("#kpiQuestions").text_content() == "60 soru"
            hidden = "id => { const n = document.getElementById(id); return !!n.closest('.hidden'); }"
            for element_id in [
                "kpiCompletion",
                "kpiPomodoro",
                "kpiStreak",
                "reportNote",
                "subjectList",
                "dailySummary",
                "reportExam",
                "reportWeek",
                "statusBadge",
                "sampleBanner",
            ]:
                assert page.evaluate(hidden, element_id), element_id
            body = page.locator("body").text_content()
            assert "Ayşe Yılmaz" not in body.split("(function")[0]


def test_parent_report_without_data_is_marked_as_sample(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _offline_context(browser).new_page()
            page.goto(f"{frontend_url}/parent-report.html")
            assert "hidden" not in page.locator("#sampleBanner").get_attribute("class").split()


def test_coach_records_come_from_database(frontend_url):
    stub = """window.supabase = {createClient: () => ({
        auth: {getSession: async () => ({data: {session: {user: {id: 'c1'}}}})},
        from: (table) => {
            const rows = {
                memberships: [{tenant_id: 't1'}],
                students: [{user_id: 's1', full_name: 'Ali <img src=x>'}, {user_id: null, full_name: 'Veli'}],
                daily_question_logs: [{student_id: 's1', correct_count: 20, wrong_count: 4, blank_count: 1}],
                pomodoro_sessions: [{student_id: 's1', duration_minutes: 25}, {student_id: 's1', duration_minutes: 25}],
                study_tasks: [], exam_attempts: [],
            }[table];
            const q = {select: () => q, eq: () => q, in: () => q, gte: () => q, lte: () => q, order: () => q,
                limit: async () => ({data: rows, error: null}), range: async () => ({data: rows, error: null})};
            return q;
        },
    })};"""
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block")
            context.add_init_script(SIGNED_IN)
            page = context.new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/coach-panel.html")
            page.get_by_role("button", name="Haftalık Veli Özeti").click()
            modal = page.locator("#adimplan-live-api-modal")
            modal.get_by_text("25 soru (D 20 · Y 4 · B 1) · 50 dk odak").wait_for()
            assert modal.locator("img").count() == 0
            assert not page.locator(".demo-data-note").is_visible()
            assert modal.get_by_role("link", name="Veli raporunu aç").count() == 1
            href = modal.get_by_role("link", name="Veli raporunu aç").get_attribute("href")
            assert href.startswith("./parent-report.html#") and "questions=25" in href and "pomodoro=50" in href


@pytest.mark.parametrize("signed_in", [True, False])
def test_cloud_backup_uses_only_the_signed_in_session(frontend_url, signed_in):
    session = "{access_token: 'user-token'}" if signed_in else "null"
    stub = f"window.supabase = {{createClient: () => ({{auth: {{getSession: async () => ({{data: {{session: {session}}}}})}}}})}};"
    sent = []
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block")
            context.add_init_script(SIGNED_IN)
            page = context.new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))

            def rpc(route):
                sent.append((route.request.url, route.request.headers.get("authorization")))
                route.fulfill(
                    status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
                )

            page.route("**/rest/v1/rpc/**", rpc)
            page.goto(f"{frontend_url}/app.html")
            # Elle girilen başka adres, oturum anahtarının gideceği yeri değiştirmez.
            page.evaluate("""() => {
                document.getElementById('supaUrlInput').value = 'https://baska.example';
                document.getElementById('supaKeyInput').value = 'k';
                pushWorkspaceSnapshot();
            }""")
            expected = "Çalışma alanı buluta yedeklendi" if signed_in else "hesabınızla giriş yapın"
            page.wait_for_function(f"document.getElementById('supaSyncAlert').textContent.includes('{expected}')")
            if signed_in:
                assert all(
                    u.startswith("https://mkimvsmlxassitajminz.supabase.co/") and a == "Bearer user-token"
                    for u, a in sent
                )
                assert sent
            else:
                assert sent == []


def test_data_request_page_lists_records_and_sends_request(frontend_url):
    stub = """window.calls = []; window.supabase = {createClient: () => ({
        auth: {getSession: async () => ({data: {session: {user: {email: 'a@t.com'}}}})},
        rpc: async (name, args) => {
            window.calls.push([name, args]);
            if (name === 'my_consents') return {data: [{version: 'v1', recorded_at: '2026-11-28T10:00:00Z'}]};
            if (name === 'my_data_requests') return {data: [{id: 'r1', type: 'access', status: 'rejected',
                created_at: '2026-11-01T10:00:00Z', resolution_note: '<img src=x>'}]};
            return {data: null};
        },
    })};"""
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/verilerim.html")
            page.get_by_text("Metin sürümü v1").wait_for()
            assert page.locator("#requests img").count() == 0
            # Silme talebi onaylanmadan gönderilmez.
            page.select_option("#type", "delete")
            page.once("dialog", lambda d: d.dismiss())
            page.click("#send")
            assert page.evaluate("calls.filter(c => c[0] === 'create_data_request').length") == 0
            page.once("dialog", lambda d: d.accept())
            page.click("#send")
            page.wait_for_function("calls.some(c => c[0] === 'create_data_request' && c[1].p_type === 'delete')")


@pytest.mark.parametrize("name", ["coach-panel", "optical-reader", "parent-report", "pricing", "program", "student"])
def test_pages_are_styled_without_the_tailwind_cdn(frontend_url, name):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block")
            context.add_init_script(SIGNED_IN)
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page = context.new_page()
            requested = []
            page.on("request", lambda r: requested.append(r.url))
            page.goto(f"{frontend_url}/{name}.html")
            assert "cdn.tailwindcss.com" not in {urlparse(url).hostname for url in requested}
            display = page.evaluate("""() => { const e = document.createElement('div'); e.className = 'hidden';
                document.body.appendChild(e); return getComputedStyle(e).display; }""")
            assert display == "none"
            assert f"./tw-{name}.css" in page.request.get(f"{frontend_url}/sw.js").text()


def test_panels_do_not_claim_messages_or_notifications_that_never_happen(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        context.add_init_script(
            SIGNED_IN
            + "localStorage.setItem('ivme_demo', 'true');localStorage.setItem('demo:ivme_onboarding_done', '1');"
        )
        context.add_init_script(
            "if (!localStorage.getItem('demo:adimplan_coach_panel_v1')) localStorage.setItem('demo:adimplan_coach_panel_v1', JSON.stringify("
            "{activePage: 'weekly-reports', weeklyReportTab: 'pending', weeklyReports: ["
            "{id: 'old', studentName: 'Mehmet Demir', week: 'x', summary: 'Otomatik oluşturulan haftalık rapor', status: 'pending'},"
            "{id: 'keep', studentName: 'Test', week: 'x', summary: 'Kalan taslak', status: 'approved'}]}));"
        )
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/coach-panel.html", wait_until="load")
        for selector in ("#notifBellBtn", "#reminderBox", "#generateWeeklyNowBtn", "#quickBulkMsgBtn"):
            assert page.locator(selector).count() == 0, selector
        main = page.locator("#mainContent")
        assert "Mehmet Demir" not in main.inner_text()
        page.click('[data-wr-tab="approved"]')
        assert page.inner_text('[data-wr-act="send"]') == "Gönderildi olarak işaretle"
        assert errors == []
        browser.close()


def test_student_line_chart_shows_every_exam(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        context.add_init_script(SIGNED_IN.replace("Bireysel Koç", "Öğrenci"))
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/student.html", wait_until="load")
        points = page.evaluate(
            """() => {
              state.generalExams = [60, 80, 100, 105, 110, 118, 130].map((net, i) => ({id: i, name: 'D' + i, net, date: '2026-11-0' + (i + 1)}));
              setChartType('line');
              return document.querySelector('#general-chart-box polyline').getAttribute('points')
                .split(' ').map(p => p.split(',').map(Number));
            }"""
        )
        assert len(points) == 7
        assert all(0 <= x <= 320 and 0 <= y <= 130 for x, y in points), points
        ys = [y for _, y in points]
        assert ys == sorted(ys, reverse=True) and len(set(ys)) == 7, ys
        assert errors == []
        browser.close()


def test_login_page_has_no_stray_markup_text(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_context(service_workers="block").new_page()
        page.goto(f"{frontend_url}/login.html", wait_until="load")
        assert "/html>" not in page.inner_text("body")
        browser.close()


def test_coach_panel_links_to_real_invites_and_login_has_no_fake_invite_banner(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        context.add_init_script(SIGNED_IN)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(f"{frontend_url}/coach-panel.html", wait_until="load")
        assert page.locator("#adimplanCoachToolsBar").count() == 0
        assert page.locator('#mainContent a[href="./davet.html"]').count() == 1
        guest = browser.new_context(service_workers="block").new_page()
        guest.on("pageerror", lambda err: errors.append(str(err)))
        guest.goto(f"{frontend_url}/login.html?invite=KOC-UYDURMA", wait_until="load")
        assert guest.locator("#adimplanInviteBanner").count() == 0
        assert errors == []
        browser.close()


# ---------- Koçun verdiği gerçek görevler (tasks-live.js) ----------
# Sahte Supabase: tablolar bellekte durur, yapılan her istek window.__calls'a yazılır.
FAKE_DB = """
window.__calls = [];
window.__db = __DB__;
window.__fail = null;
window.supabase = {createClient: () => {
  const from = (table) => {
    const q = {op: 'select', filters: [], payload: null, conflict: null};
    const run = () => {
      window.__calls.push({table, op: q.op, payload: q.payload, filters: q.filters});
      if (window.__fail && window.__fail.table === table && window.__fail.op === q.op) return window.__fail.response;
      const match = (r) => q.filters.every(([kind, key, value]) =>
        kind === 'eq' ? r[key] === value : kind === 'is' ? (r[key] ?? null) === value : kind === 'gte' ? r[key] >= value :
        kind === 'lte' ? r[key] <= value : kind === 'not' ? (r[key] ?? null) !== value : value.includes(r[key]));
      const rows = window.__db[table] = window.__db[table] || [];
      if (q.op === 'insert') {
        const list = (Array.isArray(q.payload) ? q.payload : [q.payload]).map((item, i) =>
          Object.assign({id: 'new-' + (rows.length + i), status: 'pending', user_id: null, archived_at: null}, item));
        rows.unshift(...list);
        return {data: list.map((r) => Object.assign({}, r)), error: null};
      }
      if (q.op === 'upsert') {
        const keys = q.conflict.split(',');
        let row = rows.find((r) => keys.every((k) => r[k] === q.payload[k]));
        if (row) Object.assign(row, q.payload);
        else { row = Object.assign({id: 'new-' + rows.length}, q.payload); rows.unshift(row); }
        return {data: [Object.assign({}, row)], error: null};
      }
      const found = rows.filter(match);
      if (q.op === 'update') found.forEach((r) => Object.assign(r, q.payload));
      if (q.op === 'delete') window.__db[table] = rows.filter((r) => !match(r));
      return {data: found.map((r) => Object.assign({}, r)), error: null};
    };
    const api = {
      select: () => api, order: () => api, limit: () => api, range: () => api,
      gte: (k, v) => { q.filters.push(['gte', k, v]); return api; },
      lte: (k, v) => { q.filters.push(['lte', k, v]); return api; },
      eq: (k, v) => { q.filters.push(['eq', k, v]); return api; },
      is: (k, v) => { q.filters.push(['is', k, v]); return api; },
      not: (k, op, v) => { q.filters.push(['not', k, v]); return api; },
      in: (k, v) => { q.filters.push(['in', k, v]); return api; },
      insert: (p) => { q.op = 'insert'; q.payload = p; return api; },
      update: (p) => { q.op = 'update'; q.payload = p; return api; },
      upsert: (p, o) => { q.op = 'upsert'; q.payload = p; q.conflict = o.onConflict; return api; },
      delete: () => { q.op = 'delete'; return api; },
      then: (resolve, reject) => Promise.resolve(run()).then(resolve, reject),
    };
    return api;
  };
  return {from, rpc: async (name, args) => { window.__calls.push({op: 'rpc', name, args}); return {data: null, error: null}; },
    auth: {getSession: async () => ({data: {session: {user: {id: 'me'}, access_token: 't'}}}),
      onAuthStateChange: () => ({data: {subscription: {unsubscribe() {}}}})}};
}};
"""


def _tasks_page(browser, frontend_url, page_name, db, role, viewport=None):
    context = browser.new_context(service_workers="block", viewport=viewport or {"width": 1280, "height": 900})
    context.route(
        "**/cdn.jsdelivr.net/**",
        lambda route: route.fulfill(
            content_type="application/javascript", body=FAKE_DB.replace("__DB__", json.dumps(db))
        ),
    )
    context.add_init_script(
        "if (!sessionStorage.getItem('_s')) { sessionStorage.setItem('_s', '1');"
        + SIGNED_IN.replace("Bireysel Koç", role)
        + "}"
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(f"{frontend_url}/{page_name}", wait_until="load")
    return page, errors


def _task(task_id, student_id, title, status="pending", due=None):
    return {
        "id": task_id,
        "tenant_id": "ten",
        "student_id": student_id,
        "title": title,
        "task_type": "Konu",
        "meta": "",
        "due_date": due,
        "status": status,
    }


COACH_DB = {
    "memberships": [{"tenant_id": "ten", "user_id": "me", "role": "coach"}],
    "students": [
        {"id": "s1", "tenant_id": "ten", "user_id": "u1", "full_name": "Ayla"},
        {"id": "s2", "tenant_id": "ten", "user_id": None, "full_name": "Bora"},
    ],
    "study_tasks": [_task("t1", "s1", "<img src=x onerror=window.__xss=1>"), _task("t2", "s2", "Bora görevi")],
}


def test_coach_assigns_and_deletes_real_tasks(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        page.click("#liveTasks > summary")
        section = page.locator("#liveTasks")
        section.locator("li", has_text="onerror").wait_for()
        assert page.evaluate("window.__xss") is None
        assert "Bora görevi" not in section.inner_text()
        page.fill('#liveTasks [name="title"]', "  Paragraf 20 soru ")
        page.fill('#liveTasks [name="due"]', "2026-12-04")
        page.click("#liveTasks .lt-primary")
        section.locator("li", has_text="Paragraf 20 soru").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert')")
        # Yalnızca 016'nın izin verdiği sütunlar gönderilir; coach_id sunucuda belirlenir.
        assert sent == [
            {
                "table": "study_tasks",
                "op": "insert",
                "filters": [],
                "payload": {
                    "tenant_id": "ten",
                    "student_id": "s1",
                    "title": "Paragraf 20 soru",
                    "task_type": "Konu",
                    "due_date": "2026-12-04",
                    "meta": "",
                },
            }
        ]
        page.once("dialog", lambda d: d.accept())
        section.get_by_role("button", name="Sil: Paragraf 20 soru").click()
        section.locator("li", has_text="Paragraf 20 soru").wait_for(state="detached")
        page.select_option('#liveTasks [name="student"]', "s2")
        section.locator("li", has_text="Bora görevi").wait_for()
        assert "görevi kendi panelinde göremez" in section.inner_text()
        assert errors == []
        browser.close()


def test_coach_sees_clear_message_when_tasks_are_not_enabled(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        page.click("#liveTasks > summary")
        page.locator("#liveTasks li").first.wait_for()
        page.evaluate(
            "window.__fail = {table: 'study_tasks', op: 'insert', response: "
            "{data: null, error: {code: '42501', message: 'permission denied for table study_tasks'}}}"
        )
        page.fill('#liveTasks [name="title"]', "Deneme")
        page.click("#liveTasks .lt-primary")
        page.locator("#liveTasks [role=status]", has_text="Kaydedilemedi").wait_for()
        text = page.inner_text("#liveTasks")
        assert "henüz etkinleştirilmedi" in text and "permission denied" not in text
        assert page.input_value('#liveTasks [name="title"]') == "Deneme"
        assert errors == []
        browser.close()


@pytest.mark.parametrize("viewport", [{"width": 1280, "height": 900}, {"width": 390, "height": 844}])
def test_student_sees_and_completes_only_own_tasks(frontend_url, viewport):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "study_tasks": [_task("t1", "s1", "Benim görevim", due="2020-01-01"), _task("t9", "s9", "Başkasının görevi")],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", viewport)
        box = page.locator("#lt-t1")
        box.wait_for()
        text = page.inner_text("#liveTasks")
        assert "Başkasının görevi" not in text and "0/1 görev" in text and "Süresi geçti" in text
        box.click()
        page.locator("#liveTasks", has_text="1/1 görev").wait_for()
        updates = page.evaluate("window.__calls.filter(c => c.op === 'update')")
        assert updates == [
            {
                "table": "study_tasks",
                "op": "update",
                "payload": {"status": "completed"},
                "filters": [["eq", "id", "t1"]],
            }
        ]
        # Sunucu satırı güncellemezse işaret geri alınır.
        page.evaluate("window.__fail = {table: 'study_tasks', op: 'update', response: {data: [], error: null}}")
        box.click()
        page.locator("#liveTasks [role=status]", has_text="Kaydedilemedi").wait_for()
        assert box.is_checked()
        _assert_no_overflow(page)
        assert page.locator("[data-logout]:visible").count() == 1
        page.locator("[data-logout]:visible").click()
        page.wait_for_url("**/login.html")
        assert page.evaluate("localStorage.getItem('ivme_user')") is None
        assert errors == []
        browser.close()


def test_demo_session_shows_no_real_tasks(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        context.add_init_script(
            SIGNED_IN
            + "localStorage.setItem('ivme_demo', 'true');localStorage.setItem('demo:ivme_onboarding_done', '1');"
        )
        page = context.new_page()
        page.goto(f"{frontend_url}/student.html", wait_until="load")
        page.locator("#liveTasks", has_text="Demo modunda").wait_for()
        browser.close()


def test_coach_panel_logout_really_signs_out(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        page.evaluate("localStorage.setItem('sb-x-auth-token', '{}')")
        page.get_by_role("button", name="Çıkış yap").click()
        page.wait_for_url("**/login.html")
        assert page.evaluate("[localStorage.getItem('ivme_user'), localStorage.getItem('sb-x-auth-token')]") == [
            None,
            None,
        ]
        browser.close()


def test_pending_redirect_wins_over_the_panel_route(frontend_url):
    rows = [{"role": "coach", "user_id": "me", "tenant_id": "ten"}]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        context.route(
            "**/cdn.jsdelivr.net/**",
            lambda route: route.fulfill(
                content_type="application/javascript",
                body=(
                    FAKE_DB.replace("__DB__", json.dumps({"memberships": rows})).replace(
                        "auth: {getSession: async () => ({data: {session: {user: {id: 'me'}, access_token: 't'}}}),",
                        "auth: {getSession: async () => ({data: {session: null}}),"
                        " signInWithPassword: async () => ({data: {user: {id: 'me', user_metadata: {}}}, error: null}),",
                    )
                ),
            ),
        )
        context.add_init_script(
            "if (!sessionStorage.getItem('_p')) { sessionStorage.setItem('_p', '1'); sessionStorage.setItem('adimplan_next', 'verilerim.html'); }"
        )
        page = context.new_page()
        page.goto(f"{frontend_url}/login.html", wait_until="load")
        page.fill('#loginForm input[type="email"]', "a@example.com")
        page.fill('#loginForm input[type="password"]', "sifre-123456")
        page.click('#loginForm button[type="submit"]')
        page.wait_for_url("**/verilerim.html")
        browser.close()


def _exam(exam_id, student_id, name, net, day, exam_type="TYT"):
    return {
        "id": exam_id,
        "tenant_id": "ten",
        "student_id": student_id,
        "exam_name": name,
        "exam_type": exam_type,
        "exam_date": day,
        "total_net": net,
    }


def test_coach_adds_and_deletes_real_exam_nets(frontend_url):
    db = dict(
        COACH_DB,
        exam_attempts=[
            _exam("e1", "s1", "<img src=x onerror=window.__xss=1>", "61.50", "2026-10-01"),
            _exam("e9", "s2", "Bora denemesi", 40, "2026-10-02"),
        ],
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveExams > summary")
        section = page.locator("#liveExams")
        section.locator("li", has_text="onerror").wait_for()
        assert page.evaluate("window.__xss") is None
        assert "Bora denemesi" not in section.inner_text()
        # Tek denemede çizgi grafik çizilmez.
        assert section.locator("svg").count() == 0
        page.fill('#liveExams [name="name"]', "  Kasım denemesi ")
        page.fill('#liveExams [name="date"]', "2026-11-15")
        page.fill('#liveExams [name="net"]', "72.25")
        page.click("#liveExams .lt-primary")
        section.locator("li", has_text="Kasım denemesi").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert')")
        # Yalnızca 017'nin izin verdiği sütunlar gönderilir.
        assert sent == [
            {
                "table": "exam_attempts",
                "op": "insert",
                "filters": [],
                "payload": {
                    "tenant_id": "ten",
                    "student_id": "s1",
                    "exam_name": "Kasım denemesi",
                    "exam_type": "TYT",
                    "exam_date": "2026-11-15",
                    "total_net": 72.25,
                },
            }
        ]
        assert "Son net: 72,25 (önceki denemeye göre +10,75)" in section.inner_text()
        assert section.locator("svg circle").count() == 2
        assert section.locator("li").first.inner_text().startswith("Kasım denemesi")
        page.once("dialog", lambda d: d.accept())
        section.get_by_role("button", name="Sil: Kasım denemesi").click()
        section.locator("li", has_text="Kasım denemesi").wait_for(state="detached")
        page.select_option('#liveExams [name="student"]', "s2")
        section.locator("li", has_text="Bora denemesi").wait_for()
        assert errors == []
        browser.close()


@pytest.mark.parametrize("net", ["", "250", "-101"])
def test_coach_cannot_send_invalid_exam_net(frontend_url, net):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        page.click("#liveExams > summary")
        page.fill('#liveExams [name="name"]', "Deneme")
        page.fill('#liveExams [name="net"]', net)
        page.click("#liveExams .lt-primary")
        page.wait_for_timeout(300)
        assert page.evaluate("window.__calls.filter(c => c.op === 'insert')") == []
        assert errors == []
        browser.close()


def test_coach_sees_clear_message_when_exams_are_not_enabled(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        page.click("#liveExams > summary")
        page.locator("#liveExams", has_text="henüz deneme neti girilmedi").wait_for()
        page.evaluate(
            "window.__fail = {table: 'exam_attempts', op: 'insert', response: "
            "{data: null, error: {code: '42501', message: 'permission denied for table exam_attempts'}}}"
        )
        page.fill('#liveExams [name="name"]', "Deneme 1")
        page.fill('#liveExams [name="net"]', "50")
        page.click("#liveExams .lt-primary")
        page.locator("#liveExams [role=status]", has_text="Kaydedilemedi").wait_for()
        text = page.inner_text("#liveExams")
        assert "deneme özelliği henüz etkinleştirilmedi" in text and "permission denied" not in text
        assert page.input_value('#liveExams [name="net"]') == "50"
        assert errors == []
        browser.close()


@pytest.mark.parametrize("viewport", [{"width": 1280, "height": 900}, {"width": 390, "height": 844}])
def test_student_sees_only_own_exam_nets_by_type(frontend_url, viewport):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "exam_attempts": [
            _exam("e1", "s1", "TYT Ekim", "60.00", "2026-10-01"),
            _exam("e2", "s1", "TYT Kasım " + "u" * 90, "55.50", "2026-11-01"),
            _exam("e3", "s1", "AYT ilk", 30, "2026-09-01", "AYT"),
            _exam("e9", "s9", "Başkasının denemesi", 90, "2026-11-20"),
        ],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", viewport)
        section = page.locator("#liveExams")
        section.locator("li", has_text="TYT Ekim").wait_for()
        text = section.inner_text()
        # En yeni denemenin türü seçili gelir; türler birbirine karışmaz.
        assert "Son net: 55,5 (önceki denemeye göre -4,5)" in text
        assert "Başkasının denemesi" not in text and "AYT ilk" not in text
        assert section.locator("svg circle").count() == 2
        assert section.get_by_role("button", name="Sil").count() == 0
        _assert_no_overflow(page)
        page.select_option('#liveExams [name="filter"]', "AYT")
        section.locator("li", has_text="AYT ilk").wait_for()
        assert "TYT Ekim" not in section.inner_text() and section.locator("svg").count() == 0
        assert page.evaluate("window.__calls.filter(c => c.table === 'exam_attempts' && c.op !== 'select')") == []
        assert errors == []
        browser.close()


def test_student_sets_target_net_and_sees_gap(frontend_url):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "exam_attempts": [
            _exam("e1", "s1", "TYT Ekim", "60.00", "2026-10-01"),
            _exam("e2", "s1", "TYT Kasım", "70.50", "2026-11-01"),
        ],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci")
        section = page.locator("#liveExams")
        section.locator("li", has_text="TYT Ekim").wait_for()
        assert "Hedef netin yok" in section.inner_text()
        page.fill('#liveExams [name="targetNet"]', "90")
        page.click('#liveExams .exam-target button[type="submit"]')
        section.locator(".exam-target", has_text="Hedefe 19,5 net kaldı").wait_for()
        assert section.locator('[role="progressbar"]').get_attribute("aria-valuenow") == "78"
        page.fill('#liveExams [name="targetNet"]', "65")
        page.click('#liveExams .exam-target button[type="submit"]')
        section.locator(".exam-target", has_text="Hedefe ulaştın").wait_for()
        writes = page.evaluate("window.__calls.filter(c => c.op !== 'select')")
        assert [w["table"] for w in writes] == ["student_exam_targets"] * 2
        assert writes[1]["payload"]["target_net"] == 65 and writes[1]["payload"]["tenant_id"] == "ten"
        # Kayıt veritabanında durur: sayfa yenilenince hedef geri gelir.
        assert page.evaluate("window.__db.student_exam_targets.length") == 1
        _assert_no_overflow(page)
        assert errors == []
        browser.close()


def test_coach_sees_student_target_net(frontend_url):
    db = {
        "memberships": [{"tenant_id": "ten", "user_id": "me", "role": "coach"}],
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "u1", "full_name": "Ayla"}],
        "exam_attempts": [_exam("e1", "s1", "TYT Ekim", "60.00", "2026-10-01")],
        "student_exam_targets": [{"student_id": "s1", "tenant_id": "ten", "exam_type": "TYT", "target_net": 80}],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Koç")
        page.click("#liveExams > summary")
        section = page.locator("#liveExams")
        section.locator("li", has_text="TYT Ekim").wait_for()
        assert "Öğrencinin hedefi: 80 net · hedefe 20 net kaldı" in section.inner_text()
        assert errors == []
        browser.close()


def test_weekly_parent_summary_uses_this_weeks_tasks_and_nets(frontend_url):
    today = date.today()

    def day(back):
        return (today - timedelta(days=back)).isoformat()

    db = {
        "memberships": [{"tenant_id": "ten", "user_id": "me", "role": "coach"}],
        "students": [
            {"id": "s1", "tenant_id": "ten", "user_id": "u1", "full_name": "Ayla"},
            {"id": "s2", "tenant_id": "ten", "user_id": None, "full_name": "Bora"},
            {"id": "s3", "tenant_id": "ten", "user_id": "u3", "full_name": "Cem"},
        ],
        "daily_question_logs": [],
        "pomodoro_sessions": [],
        "study_tasks": [
            _task("t1", "s1", "Bu hafta biten", "completed", day(2)),
            _task("t2", "s1", "Bugün son gün", "pending", day(0)),
            _task("t3", "s1", "Pencerenin ilk günü", "completed", day(6)),
            _task("t4", "s1", "Eski", "completed", day(7)),
            _task("t5", "s1", "Gelecek", "pending", day(-1)),
            _task("t6", "s1", "Tarihsiz", "completed"),
            _task("t7", "s3", "Eski", "pending", day(30)),
        ],
        "exam_attempts": [
            _exam("e1", "s1", "Önceki TYT", 50, day(4)),
            _exam("e2", "s1", "Yeni TYT", "64.75", day(1)),
            _exam("e3", "s1", "AYT", 38.25, day(3), "AYT"),
            _exam("e4", "s2", "Hesapsız TYT", 71, day(0)),
            _exam("e5", "s2", "Gelecek", 99, day(-3)),
            _exam("e6", "s3", "Eski", 20, day(7)),
        ],
    }
    for row in db["students"]:
        row["tenant_id"] = "ten"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.get_by_role("button", name="Haftalık Veli Özeti").click()
        rows = page.locator("#adimplan-live-api-modal [data-student-row]")
        rows.nth(2).wait_for()
        ayla, bora, cem = (rows.nth(i) for i in range(3))
        assert "Görev: 2/3 tamamlandı" in ayla.inner_text()
        assert "Deneme neti: TYT 64,75 · AYT 38,25" in ayla.inner_text()
        # Kaydı olmayan alan sıfır olarak yazılmaz.
        assert "soru" not in ayla.inner_text() and "odak" not in ayla.inner_text()
        assert "hesabı yok" in bora.inner_text() and "Deneme neti: TYT 71" in bora.inner_text()
        assert "99" not in bora.inner_text()
        assert "Bu dönemde kayıt yok" in cem.inner_text() and cem.get_by_role("link").count() == 0
        href = ayla.get_by_role("link", name="Veli raporunu aç").get_attribute("href")
        params = dict(parse_qsl(href.split("#", 1)[1]))
        assert set(params) == {"student", "week", "done", "total", "net"}
        assert (params["done"], params["total"], params["net"]) == ("2", "3", "TYT 64,75 · AYT 38,25")
        page.goto(frontend_url + href[1:])
        assert page.locator("#kpiCompletion").text_content() == "2/3 · %67"
        assert page.locator("#kpiNet").text_content() == "TYT 64,75 · AYT 38,25 Net"
        assert page.evaluate("!!document.getElementById('kpiQuestions').closest('.hidden')")
        assert errors == []
        browser.close()


def test_student_is_notified_about_new_tasks_and_nets_until_seen(frontend_url):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "study_tasks": [
            _task("t1", "s1", "Yeni ödev", "pending", None),
            _task("t2", "s1", "Bitmiş ödev", "completed", None),
        ],
        "exam_attempts": [
            _exam("e1", "s1", "TYT son", 60, "2026-11-20"),
            _exam("e2", "s1", "AYT eski", 30, "2026-10-01", "AYT"),
        ],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", {"width": 390, "height": 844})
        notice = page.locator("#liveNotices")
        notice.get_by_text("2 deneme neti").wait_for()
        # Tamamlanmış görev bildirim sayılmaz.
        assert "1 görev" in notice.inner_text()
        assert page.locator("#liveTasks .lt-new").count() == 1
        assert page.locator('#liveExams option[value="AYT"]').inner_text() == "AYT (yeni)"
        _assert_no_overflow(page)
        notice.get_by_role("button", name="Gördüm").click()
        assert notice.inner_text().strip() == ""
        assert page.locator(".lt-new").count() == 0
        assert page.locator('#liveExams option[value="AYT"]').inner_text() == "AYT"
        page.locator("#liveTasks [data-live-refresh]").click()
        page.locator("#liveExams [data-live-refresh]").click()
        page.wait_for_timeout(300)
        assert notice.inner_text().strip() == "" and page.locator(".lt-new").count() == 0
        # Sonradan eklenen kayıt yeniden bildirilir; yalnızca o sayılır.
        page.evaluate("""window.__db.study_tasks.push({id: 't3', tenant_id: 'ten', student_id: 's1',
            title: 'Sonradan', task_type: 'Konu', meta: '', due_date: null, status: 'pending'})""")
        page.locator("#liveTasks [data-live-refresh]").click()
        notice.get_by_text("1 görev").wait_for()
        assert "deneme" not in notice.inner_text()
        # Görevi tamamlamak onu görülmüş sayar.
        page.locator("#liveTasks li", has_text="Sonradan").locator("input").check()
        page.wait_for_function("document.getElementById('liveNotices').textContent === ''")
        assert errors == []
        browser.close()


def test_seen_notices_survive_reload(frontend_url):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "study_tasks": [_task("t1", "s1", "Ödev", "pending", None)],
        "exam_attempts": [],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci")
        page.locator("#liveNotices").get_by_role("button", name="Gördüm").click()
        page.reload()
        page.locator("#liveTasks li", has_text="Ödev").wait_for()
        page.wait_for_timeout(200)
        assert page.locator("#liveNotices").inner_text().strip() == "" and page.locator(".lt-new").count() == 0
        assert errors == []
        browser.close()


PLAN_DB = {"memberships": [{"tenant_id": "ten", "user_id": "me", "role": "coach"}], "students": []}


def _open_plan(page, topics, hours="2"):
    page.get_by_role("button", name="Plan Taslağı", exact=True).click()
    modal = page.locator("#adimplan-live-api-modal")
    modal.locator('[name="topics"]').fill(topics)
    modal.locator('[name="hours"]').fill(hours)
    modal.get_by_role("button", name="Taslak oluştur").click()
    return modal


@pytest.mark.parametrize(
    "status,expected",
    [
        (200, "Kaynak: sunucudaki hazır şablon."),
        (403, "yetkisini doğrulayamadığı için"),
        (500, "Sunucuya ulaşılamadığı için"),
    ],
)
def test_plan_draft_calls_server_with_session_and_labels_source(frontend_url, status, expected):
    sent = []
    cors = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}

    def api(route):
        if route.request.method == "OPTIONS":
            return route.fulfill(status=204, headers=cors)
        sent.append((route.request.url, route.request.headers.get("authorization"), route.request.post_data_json))
        body = {"days": [{"day": 1, "focus_topic": "<img src=x>", "allocated_hours": 2.5, "tasks": ["sunucu görevi"]}]}
        route.fulfill(status=status, headers=cors, content_type="application/json", body=json.dumps(body))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", PLAN_DB, "Bireysel Koç")
        page.route("https://adimplan-api.onrender.com/**", api)
        page.evaluate("""() => { const sb = window.AdimplanSync.getClient();
            sb.auth.getSession = async () => ({data: {session: {user: {id: 'me'}, access_token: 'koc-token'}}}); }""")
        modal = _open_plan(page, " Türev , ,Optik ", "2.5")
        modal.get_by_text(expected).wait_for()
        assert sent == [
            (
                "https://adimplan-api.onrender.com/api/v1/ai/suggest-plan",
                "Bearer koc-token",
                {"student_id": "taslak", "weak_topics": ["Türev", "Optik"], "daily_hours": 2.5},
            )
        ]
        assert modal.locator("img").count() == 0
        assert modal.locator("li").count() == (1 if status == 200 else 7)
        assert errors == []
        browser.close()


def test_plan_draft_without_session_stays_local_and_validates(frontend_url):
    sent = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", PLAN_DB, "Bireysel Koç")
        page.on(
            "request", lambda r: sent.append(r.url) if urlparse(r.url).hostname == "adimplan-api.onrender.com" else None
        )
        page.evaluate("""() => { const sb = window.AdimplanSync.getClient();
            sb.auth.getSession = async () => ({data: {session: null}}); }""")
        modal = _open_plan(page, " , ")
        modal.get_by_text("En az bir konu yazın.").wait_for()
        modal.locator('[name="topics"]').fill("Türev, Optik")
        modal.get_by_role("button", name="Taslak oluştur").click()
        modal.get_by_text("taslak bu tarayıcıda hazırlandı").wait_for()
        assert "2. gün · Optik (2 saat): Optik konu tekrarı (30 dk), Optik 20 soru çözümü" in modal.inner_text()
        assert sent == [] and errors == []
        browser.close()


@pytest.mark.parametrize(
    "page_name", sorted(f.name for f in (Path(__file__).parent.parent / "frontend").glob("*.html"))
)
def test_pages_have_no_stray_markup(frontend_url, page_name):
    html = (Path(__file__).parent.parent / "frontend" / page_name).read_text(encoding="utf-8")
    without_code = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", r"<\1></\1>", html, flags=re.S)
    assert re.findall(r".{0,30}(?:<<|<>|</<|<>).{0,30}", without_code) == []
    # Açılışı yutulmuş bir kapanış etiketi (ör. "/body>") sayfada yazı olarak görünür.
    assert re.findall(r"(?<!<)/(?:body|html)>", without_code) == []


def test_super_admin_shows_no_made_up_subscribers(frontend_url):
    old = [
        {
            "id": 1,
            "name": "Atılım YKS Akademi",
            "email": "info@atilim.com",
            "plan": "Profesyonel",
            "status": "Aktif",
            "students": 64,
            "trialEnd": "2026-12-10",
        },
        {
            "id": 1767000000000,
            "name": "Elle Eklenen Kurum",
            "email": "gercek@example.com",
            "plan": "Profesyonel",
            "status": "Aktif",
            "students": 3,
            "trialEnd": "2026-12-10",
        },
    ]
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            for stored, names, mrr in ((None, [], "₺0"), (old, ["Elle Eklenen Kurum"], "₺999")):
                context = browser.new_context(service_workers="block")
                _mock_supabase(context)
                if stored:
                    context.add_init_script(
                        f"localStorage.setItem('ivme_saas_subs_v1', {json.dumps(json.dumps(stored))})"
                    )
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
                _admin_login(page, "super")
                page.locator("#app").wait_for(state="visible")
                text = page.inner_text("#app")
                assert "Atılım" not in text and "Doruk" not in text
                assert all(n in text for n in names)
                assert page.inner_text("#k-mrr") == mrr
                assert page.locator("#subsNote").is_visible()
                assert errors == []
                context.close()


@pytest.mark.parametrize("width", [320, 360, 390, 414, 768, 1280])
def test_homepage_header_buttons_fit_the_screen(frontend_url, width):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(viewport={"width": width, "height": 740}, service_workers="block")
            page = context.new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.goto(f"{frontend_url}/index.html", wait_until="load")
            client = page.evaluate("document.documentElement.clientWidth")
            buttons = page.locator(".navbar .nav-actions .btn")
            assert buttons.count() == 2
            for i in range(2):
                box = buttons.nth(i).bounding_box()
                assert box["x"] >= 0 and box["x"] + box["width"] <= client, box
                # İki satıra bölünmez.
                assert box["height"] < 50, box
            brand = page.locator(".navbar .brand").bounding_box()
            assert brand["x"] + brand["width"] <= buttons.first.bounding_box()["x"]


def test_unfinished_messaging_billing_panel_is_not_loaded():
    # Panel sunucuya ulaşmayan mesajı gönderilmiş, alınmayan paketi etkin gösteriyordu.
    for page in Path("frontend").glob("*.html"):
        assert 'src="coach-messaging-billing.js"' not in page.read_text(encoding="utf-8"), page.name


def test_demo_product_feedback_is_clearly_saved_locally(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context()
        context.add_init_script(
            "localStorage.setItem('ivme_user', JSON.stringify({name: 'Test Koç', role: 'Bireysel Koç'}));"
            "localStorage.setItem('ivme_demo', 'true');"
        )
        page = context.new_page()
        page.goto(f"{frontend_url}/app.html", wait_until="load")
        page.evaluate("closeOnboardingModal()")
        result = page.evaluate("""async () => {
            document.getElementById('fbMsg').value = 'Ders planı geri bildirimi';
            await submitFeedback({ preventDefault() {} });
            return {
                status: document.getElementById('fbStatus').textContent,
                saved: localStorage.getItem('adimplan_feedback_v1')
            };
        }""")
        assert "yalnızca bu cihazda saklandı" in result["status"], result
        saved = result["saved"]
        assert "Ders planı geri bildirimi" in saved
        browser.close()


def _message(message_id, sender, recipient, body, read_at=None):
    return {
        "id": message_id,
        "tenant_id": "ten",
        "sender_id": sender,
        "recipient_id": recipient,
        "body": body,
        "read_at": read_at,
        "created_at": "2026-11-29T10:00:00Z",
    }


MESSAGE_COACH_DB = {
    "memberships": COACH_DB["memberships"],
    "students": COACH_DB["students"] + [{"id": "s3", "tenant_id": "ten", "user_id": "u3", "full_name": "Cem"}],
    "messages": [
        _message("m2", "u1", "me", "<img src=x onerror=window.__xss=1>"),
        _message("m1", "me", "u1", "Merhaba Ayla", "2026-11-29T11:00:00Z"),
        _message("m3", "u3", "me", "Cem mesajı"),
    ],
}


def test_coach_reads_and_sends_real_messages(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", MESSAGE_COACH_DB, "Bireysel Koç")
        section = page.locator("#liveMessages")
        section.locator("summary", has_text="(2 yeni)").wait_for()
        page.click("#liveMessages > summary")
        options = page.locator('#liveMessages [name="contact"] option').all_inner_texts()
        # Hesabı olmayan öğrenci (Bora) listede yoktur.
        assert options == ["Seçin", "Ayla (1 yeni)", "Cem (1 yeni)"]
        assert page.locator('#liveMessages [name="text"]').is_disabled()
        # Kişi seçilmeden hiçbir mesaj okundu sayılmaz.
        assert page.evaluate("window.__calls.filter(c => c.op === 'update')") == []
        page.select_option('#liveMessages [name="contact"]', "ten|u1")
        section.locator("li", has_text="onerror").wait_for()
        section.locator("summary", has_text="(1 yeni)").wait_for()
        assert page.evaluate("window.__xss") is None
        assert "Cem mesajı" not in section.inner_text()
        assert page.evaluate("window.__db.messages.filter(m => m.read_at).map(m => m.id).sort()") == ["m1", "m2"]
        page.fill('#liveMessages [name="text"]', "  Yarın görüşelim ")
        page.click("#liveMessages .lt-primary")
        section.locator("li", has_text="Yarın görüşelim").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert')")
        # Yalnızca 018'in izin verdiği sütunlar gönderilir.
        assert [c["payload"] for c in sent] == [
            {"tenant_id": "ten", "sender_id": "me", "recipient_id": "u1", "body": "Yarın görüşelim"}
        ]
        assert page.input_value('#liveMessages [name="text"]') == ""
        assert errors == []
        browser.close()


@pytest.mark.parametrize("code,expected", [("42501", "yetkiniz yok"), ("", "Bağlantınızı kontrol edip")])
def test_failed_message_is_not_shown_as_sent(frontend_url, code, expected):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", MESSAGE_COACH_DB, "Bireysel Koç")
        page.click("#liveMessages > summary")
        page.select_option('#liveMessages [name="contact"]', "ten|u1")
        page.locator("#liveMessages li", has_text="Merhaba Ayla").wait_for()
        page.evaluate(
            "code => window.__fail = {table: 'messages', op: 'insert', response: "
            "{data: null, error: {code, message: 'internal detail'}}}",
            code,
        )
        page.fill('#liveMessages [name="text"]', "Gitmeyecek mesaj")
        page.click("#liveMessages .lt-primary")
        section = page.locator("#liveMessages")
        section.locator("[role=status]", has_text="Mesaj gönderilemedi").wait_for()
        text = section.inner_text()
        assert expected in text and "internal detail" not in text
        assert section.locator("li", has_text="Gitmeyecek mesaj").count() == 0
        assert page.input_value('#liveMessages [name="text"]') == "Gitmeyecek mesaj"
        assert errors == []
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_student_messages_only_own_staff(frontend_url, vp_name, viewport):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "memberships": [
            {"tenant_id": "ten", "user_id": "me", "role": "student"},
            {"tenant_id": "ten", "user_id": "c1", "role": "coach"},
            {"tenant_id": "ten", "user_id": "u9", "role": "student"},
            {"tenant_id": "baska", "user_id": "c9", "role": "coach"},
        ],
        "profiles": [
            {"id": "c1", "full_name": "Deniz Koç"},
            {"id": "u9", "full_name": "Arkadaş"},
            {"id": "c9", "full_name": "Yabancı"},
        ],
        "messages": [_message("m1", "c1", "me", "U" * 300)],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", viewport=viewport)
        notice = page.locator("#liveNotices")
        notice.locator("a", has_text="1 mesaj").wait_for()
        options = page.locator('#liveMessages [name="contact"] option').all_inner_texts()
        assert options == ["Seçin", "Deniz Koç (Koç) (1 yeni)"]
        page.select_option('#liveMessages [name="contact"]', "ten|c1")
        page.locator("#liveMessages li", has_text="UUUU").wait_for()
        notice.locator("a", has_text="mesaj").wait_for(state="detached")
        _assert_no_overflow(page)
        assert errors == []
        browser.close()


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_bug_report_never_claims_it_was_sent(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _offline_context(browser)
            page = context.new_page()
            page.set_viewport_size(viewport)
            requests, errors = [], []
            page.on("request", lambda r: requests.append((r.method, r.url)))
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/index.html")
            page.wait_for_function("typeof window.openAdimplanBugReport === 'function'")
            page.evaluate("openAdimplanBugReport()")
            modal = page.locator("#ap-bug-report-modal")
            modal.locator("textarea").fill("Düğme çalışmıyor")
            modal.locator("button[type=submit]").click()
            modal.locator("[role=status]", has_text="henüz gönderilmedi").wait_for()
            text = modal.inner_text()
            assert "alındı" not in text and "Takip" not in text
            hrefs = [a.get_attribute("href") for a in modal.locator("a").all()]
            assert [h.split(":")[0] for h in hrefs] == ["https", "mailto"]
            assert all("D%C3%BC%C4%9Fme" in h for h in hrefs)
            assert [r for r in requests if r[0] == "POST"] == []
            assert errors == []


DEMO = SIGNED_IN + "localStorage.setItem('ivme_demo', 'true');"


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
@pytest.mark.parametrize("name", ["coach-panel.html", "student.html"])
def test_sample_data_is_shown_only_in_demo_mode(frontend_url, name, vp_name, viewport):
    tool = "Haftalık Veli Özeti" if name == "coach-panel.html" else "Soru Kaydı (D/Y/B)"
    live = ["#liveTasks", "#liveExams", "#liveMessages"]
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            for script, demo in ((SIGNED_IN, False), (DEMO, True)):
                context = browser.new_context(service_workers="block", viewport=viewport)
                context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
                context.add_init_script(script)
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.goto(f"{frontend_url}/{name}", wait_until="load")
                samples = page.locator("[data-sample]")
                assert samples.count() >= 3
                if demo:
                    assert page.locator(".demo-data-note").is_visible()
                    main = "#mainContent" if name == "coach-panel.html" else "#sec-home"
                    assert page.locator(main).is_visible()
                    assert page.locator("[data-real-only]:visible").count() == 0
                else:
                    assert page.locator("[data-sample]:visible").count() == 0
                    assert page.get_by_role("link", name="Verilerim", exact=True).is_visible()
                    assert page.get_by_role("button", name="Çıkış yap").is_visible()
                    if name == "coach-panel.html":
                        assert page.get_by_role("link", name="Koç veya öğrenci davet et").is_visible()
                    for selector in live:
                        assert page.locator(selector).is_visible(), selector
                    _assert_no_overflow(page)
                assert page.get_by_role("button", name=tool).is_visible()
                assert errors == []
                context.close()


@pytest.mark.parametrize("width", [320, 390, 768, 900, 1024, 1280])
def test_bug_report_button_does_not_cover_cookie_accept(frontend_url, width):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block", viewport={"width": width, "height": 800})
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page = context.new_page()
            page.goto(f"{frontend_url}/index.html", wait_until="load")
            page.locator("#ap-bug-report-fab").wait_for()
            bar = page.locator("#cookie-bar").bounding_box()
            fab = page.locator("#ap-bug-report-fab").bounding_box()
            apart = (
                bar["y"] + bar["height"] <= fab["y"]
                or fab["x"] + fab["width"] <= bar["x"]
                or bar["x"] + bar["width"] <= fab["x"]
            )
            assert apart, (bar, fab)
            page.locator("#cookie-accept").click(timeout=3000)
            assert not page.locator("#cookie-bar").is_visible()


SUPPORT_DEFAULT = "halukcansarioz19@gmail.com"


def _support_context(browser, stored):
    """stored: veritabanından dönen adres; None ise okuma başarısız olur."""
    context = browser.new_context(service_workers="block", viewport={"width": 390, "height": 844})
    context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
    if stored is not None:
        context.route(
            "**/rest/v1/support_settings*",
            lambda r: r.fulfill(json=[{"email": stored}], headers={"access-control-allow-origin": "*"}),
        )
    return context


@pytest.mark.parametrize(
    "stored,shown",
    [
        (None, SUPPORT_DEFAULT),
        ("yeni@example.com", "yeni@example.com"),
        ("a@b.com?cc=kotu@example.com", SUPPORT_DEFAULT),
    ],
)
def test_support_address_follows_the_stored_setting(frontend_url, stored, shown):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _support_context(browser, stored).new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/index.html", wait_until="load")
            page.wait_for_function("Boolean(window.AdimplanSupport && window.openAdimplanBugReport)")
            page.evaluate("AdimplanSupport.ready")
            footer = page.locator("footer a[data-support-email]")
            assert footer.inner_text() == shown
            assert footer.get_attribute("href") == f"mailto:{shown}"
            _assert_no_overflow(page)

            page.locator(".ap-chat-btn").click(force=True)
            page.locator(".ap-chat-in").fill("destek")
            page.locator(".ap-chat-send").click()
            page.locator(f'a[href="mailto:{shown}"]', has_text=shown).nth(1).wait_for()

            page.evaluate("openAdimplanBugReport()")
            modal = page.locator("#ap-bug-report-modal")
            modal.locator("textarea").fill("Deneme")
            modal.locator("button[type=submit]").click()
            assert modal.locator(f'a[href^="mailto:{shown}?subject="]').count() == 1

            page.goto(f"{frontend_url}/verilerim.html", wait_until="load")
            page.evaluate("AdimplanSupport.ready")
            link = page.locator("#deleteMailLink")
            assert link.get_attribute("href") == f"mailto:{shown}"
            assert shown in link.text_content()
            assert "destek@adimplan.com" not in page.content()
            assert errors == []


@pytest.mark.parametrize(
    "rpc_status,expected",
    [
        (200, "Kaydedildi."),
        (400, "Bu işlem için yetkiniz yok."),
        (404, "Kaydedilemedi."),
    ],
)
def test_super_admin_changes_the_support_address(frontend_url, rpc_status, expected):
    saved = []
    cors = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}

    def rpc(route):
        if route.request.method == "OPTIONS":
            return route.fulfill(status=204, headers=cors)
        saved.append((route.request.headers.get("authorization"), route.request.post_data_json))
        body = {
            200: "yeni@example.com",
            400: {"message": "not_allowed"},
            404: {"message": "Could not find the function"},
        }[rpc_status]
        route.fulfill(status=rpc_status, json=body, headers=cors)

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(service_workers="block")
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            _mock_supabase(context)
            context.route(
                "**/rest/v1/support_settings*",
                lambda r: r.fulfill(json=[{"email": SUPPORT_DEFAULT}], headers={"access-control-allow-origin": "*"}),
            )
            context.route("**/rest/v1/rpc/set_support_email", rpc)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
            _admin_login(page, "platform")
            page.click('[data-tab="support"]')
            field = page.locator("#supportEmail")
            page.wait_for_function(f"document.getElementById('supportEmail').value === '{SUPPORT_DEFAULT}'")
            field.fill("gecersiz")
            page.click("#supportSave")
            page.locator("#supportMsg", has_text="Geçerli bir e-posta").wait_for()
            assert saved == []
            field.fill("yeni@example.com")
            page.click("#supportSave")
            page.locator("#supportMsg", has_text=expected).wait_for()
            assert saved == [("Bearer good-token", {"p_email": "yeni@example.com"})]
            assert errors == []


CORS = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}


def _site_context(browser, state, viewport=None):
    """state["content"]: veritabanındaki içerik; None ise okuma başarısız olur."""
    context = browser.new_context(service_workers="block", viewport=viewport or {"width": 1280, "height": 900})
    context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
    _route_content(context, state)
    return context


def _route_content(context, state):
    def read(route):
        if state["content"] is None:
            return route.fulfill(status=404, json={"message": "missing"}, headers=CORS)
        route.fulfill(json=[{"content": state["content"]}], headers=CORS)

    context.route("**/rest/v1/site_content*", read)


def _open_landing(page, frontend_url):
    page.goto(f"{frontend_url}/index.html", wait_until="load")
    page.wait_for_function("Boolean(window.AdimplanSite && window.openAdimplanBugReport)")
    page.evaluate("AdimplanSite.ready")


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_landing_shows_the_stored_content_to_every_visitor(frontend_url, vp_name, viewport):
    state = {
        "content": {
            "texts": {
                "heroTitle": "Veritabanından başlık <img src=x onerror=alert(1)>",
                "stat1Value": "99 Deneme",
                "footerCity": "Ankara",
            },
            "hidden": ["corporate", "quote"],
            "faqs": [{"q": "Tek soru?", "a": "Tek cevap."}],
            "whatsapp": "905001112233",
        }
    }
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _site_context(browser, state, viewport).new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            _open_landing(page, frontend_url)
            assert page.locator("h1").inner_text() == state["content"]["texts"]["heroTitle"]
            assert page.locator("h1 img").count() == 0
            assert page.locator("[data-cms-key=footerCity]").inner_text() == "Ankara"
            page.locator("#rakamlarla").scroll_into_view_if_needed()
            page.wait_for_timeout(1400)
            assert page.locator("[data-cms-key=stat1Value]").inner_text() == "99 Deneme"
            for hidden in ("#kurumsal", "#alinti", '.nav-links a[href="#kurumsal"]'):
                assert not page.locator(hidden).is_visible(), hidden
            assert page.locator("#ozellikler").is_visible()
            assert page.locator("#faq-list .faq-item").count() == 1
            page.locator("#faq-list .faq-q").click()
            assert page.locator("#faq-list .faq-a").inner_text() == "Tek cevap."
            assert page.locator("a.ap-wa-link").get_attribute("href").startswith("https://wa.me/905001112233?text=")
            page.evaluate("openAdimplanBugReport()")
            modal = page.locator("#ap-bug-report-modal")
            modal.locator("textarea").fill("Deneme")
            modal.locator("button[type=submit]").click()
            assert modal.locator('a[href^="https://wa.me/905001112233?text="]').count() == 1
            _assert_no_overflow(page)

            # İçerik varsayılana döndürülünce, önbellekteki eski hâl de geri alınır.
            state["content"] = {}
            _open_landing(page, frontend_url)
            assert page.locator("h1").inner_text() == "Koçluğunu büyütmenin en zarif yolu."
            assert page.locator("#kurumsal").is_visible()
            assert page.locator("#faq-list .faq-item").count() == 12
            assert page.locator("a.ap-wa-link").get_attribute("href").startswith("https://wa.me/905394933614?")
            assert errors == []


def test_landing_keeps_defaults_and_ignores_old_local_edits(frontend_url):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None})
            context.add_init_script(
                "localStorage.setItem('ivme_landing_cms_v1', JSON.stringify({heroTitle: 'Yalnızca bu tarayıcıda'}));"
            )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            _open_landing(page, frontend_url)
            assert page.locator("h1").inner_text() == "Koçluğunu büyütmenin en zarif yolu."
            assert page.locator("#faq-list .faq-item").count() == 12
            assert errors == []


def _open_content_editor(browser, frontend_url, state, rpc, viewport=None):
    context = _site_context(browser, state, viewport)
    _mock_supabase(context)
    # Sonradan eklenen yönlendirme önceliklidir; genel sahte sunucudan sonra yeniden kurulur.
    _route_content(context, state)
    context.route("**/rest/v1/rpc/set_site_content", rpc)
    page = context.new_page()
    page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
    _admin_login(page, "platform")
    page.locator(".nav-btn", has_text="Site İçeriği").click()
    return page


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_super_admin_saves_site_content_for_everyone(frontend_url, vp_name, viewport):
    state = {"content": {}}
    saved = []

    def rpc(route):
        if route.request.method == "OPTIONS":
            return route.fulfill(status=204, headers=CORS)
        saved.append((route.request.headers.get("authorization"), route.request.post_data_json["p_content"]))
        state["content"] = saved[-1][1]
        route.fulfill(json=state["content"], headers=CORS)

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _open_content_editor(browser, frontend_url, state, rpc, viewport)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.wait_for_function("!document.getElementById('contentSave').disabled")
            assert page.input_value("#c-heroTitle") == "Koçluğunu büyütmenin en zarif yolu."
            assert page.locator("#contentFaqs .faq-row").count() == 12
            _assert_no_overflow(page)

            # Hiçbir şey değişmeden kaydetmek varsayılanları veritabanına kopyalamaz.
            page.click("#contentSave")
            page.locator("#contentMsg", has_text="Kaydedildi.").wait_for()
            assert saved[-1] == ("Bearer good-token", {})

            page.fill("#contentWhatsapp", "123")
            page.click("#contentSave")
            page.locator("#contentMsg", has_text="ülke koduyla").wait_for()
            assert len(saved) == 1

            page.fill("#contentWhatsapp", "0500 111 22 33")
            page.fill("#c-heroTitle", "Yeni ana başlık")
            page.uncheck("#s-quote")
            page.click("#contentAddFaq")
            page.locator("#contentFaqs .faq-row-q").last.fill("Yeni soru?")
            page.click("#contentSave")
            page.locator("#contentMsg", has_text="hem sorusunu hem cevabını").wait_for()
            page.locator("#contentFaqs .faq-row-a").last.fill("Yeni cevap.")

            # Sekme değiştirip dönmek kaydedilmemiş yazıyı silmez.
            page.click('[data-tab="subs"]')
            page.locator(".nav-btn", has_text="Site İçeriği").click()
            assert page.input_value("#c-heroTitle") == "Yeni ana başlık"

            page.click("#contentSave")
            page.locator("#contentMsg", has_text="Kaydedildi.").wait_for()
            content = saved[-1][1]
            assert content["texts"] == {"heroTitle": "Yeni ana başlık"}
            assert content["hidden"] == ["quote"]
            assert content["whatsapp"] == "905001112233"
            assert len(content["faqs"]) == 13
            assert content["faqs"][-1] == {"q": "Yeni soru?", "a": "Yeni cevap."}

            _open_landing(page, frontend_url)
            assert page.locator("h1").inner_text() == "Yeni ana başlık"
            assert not page.locator("#alinti").is_visible()
            assert errors == []


@pytest.mark.parametrize(
    "status,body,expected",
    [
        (400, {"message": "not_allowed"}, "Bu işlem için yetkiniz yok."),
        (404, {"message": "Could not find the function"}, "Kaydedilemedi."),
    ],
)
def test_super_admin_reports_a_failed_content_save(frontend_url, status, body, expected):
    def rpc(route):
        if route.request.method == "OPTIONS":
            return route.fulfill(status=204, headers=CORS)
        route.fulfill(status=status, json=body, headers=CORS)

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _open_content_editor(browser, frontend_url, {"content": {}}, rpc)
            page.wait_for_function("!document.getElementById('contentSave').disabled")
            page.fill("#c-heroTitle", "Kaydedilemeyecek")
            page.click("#contentSave")
            page.locator("#contentMsg", has_text=expected).wait_for()
            assert page.input_value("#c-heroTitle") == "Kaydedilemeyecek"


def test_super_admin_cannot_overwrite_content_it_could_not_read(frontend_url):
    saved = []
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _open_content_editor(browser, frontend_url, {"content": None}, lambda r: saved.append(1))
            page.locator("#contentMsg", has_text="Kayıtlı içerik okunamadı").wait_for()
            assert page.locator("#contentSave").is_disabled()
            assert page.locator("#contentReset").is_disabled()
            assert saved == []


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_plan_request_never_claims_a_payment_session(frontend_url, vp_name, viewport):
    from urllib.parse import parse_qs, urlparse

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": {"whatsapp": "905001112233"}}, viewport)
            page = context.new_page()
            errors, requests = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: requests.append(r.url))
            page.goto(f"{frontend_url}/pricing.html", wait_until="load")
            card = page.locator("#ap-v3-checkout-card")
            card.wait_for()
            link = card.locator("#ap-v3-request-link")
            page.wait_for_function("document.getElementById('ap-v3-request-link').href.includes('wa.me/905001112233?')")
            assert card.locator("#ap-v3-billing-toggle").count() == 1
            card.locator("select").select_option("orta")
            card.get_by_role("button", name="Yıllık", exact=True).click()
            target = urlparse(link.get_attribute("href"))
            assert (target.hostname, target.path) == ("wa.me", "/905001112233")
            message = parse_qs(target.query)["text"][0]
            for part in ("Orta paketi", "yıllık", "21.600 TL"):
                assert part in message, message
            text = card.inner_text()
            assert "Bu ekranda ödeme alınmaz" in text
            assert "mesajı gönderdiğinizde" in text
            for claim in ("Referans", "AP-PAY", "Ödeme Oturumu", "Checkout"):
                assert claim not in text and claim not in message, claim
            assert not any("checkout-session" in url for url in requests)
            _assert_no_overflow(page)
            assert errors == []


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_program_draft_does_not_claim_ai(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, viewport)
            context.add_init_script(DEMO)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/program.html", wait_until="load")
            card = page.locator("#ap-v3-ai-schedule-card")
            card.wait_for()
            # Sayfadaki sabit hatırlatma kutusu küçük ekranda düğmenin üstüne gelebiliyor.
            page.locator("#meeting-reminder button", has_text="Tamam").click()
            card.get_by_role("button", name="Taslak Oluştur").click()
            text = card.inner_text()
            assert "Haftalık Program Taslağı" in text
            assert "yapay zekâ kullanılmaz" in text
            assert "Yapay Zekâ" not in text
            assert "Pazartesi" in text
            assert card.evaluate("e => e.scrollWidth <= e.clientWidth + 2")
            _assert_no_overflow(page)
            assert errors == []


@pytest.mark.parametrize("state,expected", [(SIGNED_IN, 0), (DEMO, 1)], ids=["real", "demo"])
def test_badge_card_is_demo_only(frontend_url, state, expected):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, VIEWPORTS[0][1])
            context.add_init_script(state)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/student.html", wait_until="load")
            page.wait_for_function("Boolean(window.AdimplanSite)")
            page.wait_for_timeout(1000)
            card = page.locator("#ap-v3-gamification-card")
            assert card.count() == expected
            if expected:
                assert card.is_visible()
                assert "Örnek gösterim" in card.inner_text()
                assert page.locator("#sec-home #ap-v3-gamification-card").count() == 1
                _assert_no_overflow(page)
            assert errors == []


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
@pytest.mark.parametrize("state,demo", [(SIGNED_IN, False), (DEMO, True)], ids=["real", "demo"])
def test_program_page_layout_and_sample_extras(frontend_url, state, demo, vp_name, viewport):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, viewport)
            context.add_init_script(state)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/program.html", wait_until="load")
            page.locator("#ap-v3-ai-schedule-card").wait_for()
            # Uydurma hatırlatma ve deneme süresi yalnızca demo modunda görünür.
            for selector in ("#meeting-reminder", "#trial-banner"):
                assert page.locator(selector).is_visible() is demo, selector
            assert page.locator("#sidebar-user-name").inner_text() == "Test Koc"
            assert page.locator("#sidebar-user-initials").inner_text() == "TK"
            assert "Haluk" not in page.locator("#sidebar").inner_text()
            # Örnek öğrenciler ve görevler yalnızca demo modunda gelir.
            options = page.locator("#student-select option").all_inner_texts()
            assert any("Zeynep Kaya" in o for o in options) is demo, options
            assert page.locator(".real-note").is_visible() is (not demo)
            if not demo:
                assert page.evaluate("state.tasks.length") == 0
            # İçerik alanı dar ekranda yan menünün yanında sıkışmaz.
            width = page.evaluate("document.querySelector('main').offsetWidth")
            assert width >= (viewport["width"] if vp_name == "mobile" else 900), width
            _assert_no_overflow(page)
            assert errors == []


# Veli portalı için sahte Supabase istemcisi: ana tablolar veliye boş döner.
FAKE_PARENT_SUPABASE = """
(() => {
  const data = {
    parent_student_links: [{ student_id: 's1', relationship: 'Veli' }],
    parent_students_view: [{ id: 's1', user_id: 'u1', full_name: 'Deneme Ogrenci', goal: null }],
    parent_study_tasks_view: [{ student_id: 's1', title: 'Paragraf', status: 'pending', due_date: null }],
    parent_coaching_sessions_view: [], parent_email_prefs: [],
    notifications: [{ id: 'n1', title: 'Duyuru', body: 'Yarın ders yok', read_at: null, created_at: '2026-12-10T09:00:00Z' }],
  };
  window.__prefCalls = [];
  const query = (table) => {
    const q = { then: (ok, no) => Promise.resolve({ data: data[table] || [], error: null }).then(ok, no) };
    for (const m of ['select', 'eq', 'in', 'order', 'limit', 'gte']) q[m] = () => q;
    return q;
  };
  const client = {
    from: query,
    rpc: async (name, args) => { if (name === 'set_parent_digest_pref') window.__prefCalls.push(args); return ({ error: null, data: name === 'parent_learning_summary' ? [{
      student_id: 's1', task_completion_percent: 40, latest_net: 55.5,
      questions_last_7_days: 12, average_mastery: null }] : [] }); },
    auth: {
      getSession: async () => ({ data: { session: { access_token: 't', user: { id: 'p1', email: 'veli@t.com' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({ error: null }),
    },
  };
  window.supabase = { createClient: () => client };
})();
"""


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_parent_portal_shows_summary_without_risk(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, viewport)
            context.route(
                "**/@supabase/supabase-js@2*",
                lambda route: route.fulfill(
                    status=200, content_type="application/javascript", body=FAKE_PARENT_SUPABASE
                ),
            )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"{frontend_url}/parent-portal.html", wait_until="load")
            page.get_by_text("Deneme Ogrenci").first.wait_for()
            text = page.locator("#students").inner_text()
            for expected in ("%40", "55,5 net", "Paragraf"):
                assert expected in text, expected
            for hidden in ("Gelişim göstergesi", "Yakın takip", "Dengeli"):
                assert hidden not in text, hidden
            digest = page.locator("#students [data-digest]").first
            assert digest.is_visible()
            assert "görev" in digest.inner_text()
            assert "görüşme" in digest.inner_text()
            nav = page.locator("#parentNav")
            assert nav.is_visible()
            for label, target in (
                ("Öğrencim", "#students"),
                ("Görüşmeler", "#sessionsCard"),
                ("Bildirimler", "#notificationsCard"),
            ):
                assert nav.get_by_role("link", name=label).get_attribute("href") == target
                assert page.locator(target).count() == 1
            assert "10.12.2026 · Yarın ders yok" in page.locator("#notifications").inner_text()
            toggle = page.locator("#digestPrefToggle")
            toggle.wait_for()
            page.wait_for_function("!document.getElementById('digestPrefToggle').disabled")
            assert not toggle.is_checked()
            toggle.check()
            page.get_by_text("Tercihiniz kaydedildi: açık.").wait_for()
            assert page.evaluate("window.__prefCalls") == [{"p_enabled": True}]
            _assert_no_overflow(page)
            assert errors == []


def test_wrong_notebook_ai_is_opt_in_and_reviewed():
    """Wrong notebook sends a photo only after consent and treats model output as a suggestion."""
    root = Path(__file__).resolve().parents[1] / "frontend"
    source = (root / "student-wrong-notebook.js").read_text(encoding="utf-8")
    assert "Fotoğrafın konu tahmini için OpenAI yapay zekâ servisine gönderilmesini onaylıyorum" in source
    assert '"/api/v1/ai/analyze-wrong-question"' in source
    assert "Öneriyi düzenleyip Deftere Ekle'ye basarak kaydedin." in source
    assert "Bir fotoğrafta tek soru kullanın." in source


def test_super_admin_bug_inbox_uses_api_address_and_token(frontend_url):
    """Hata kutusu, siteye göreli adres yerine API adresine oturum bilgisiyle istek atmalı."""
    seen = []

    def fake_api(route):
        request = route.request
        headers = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
        if request.method == "OPTIONS":
            return route.fulfill(status=204, headers=headers)
        seen.append((request.method, request.url, request.headers.get("authorization")))
        route.fulfill(
            status=200,
            headers=headers,
            content_type="application/json",
            body='{"ok": true, "reports": [{"ticket_id": "AP-BUG-1", "category": "ui", '
            '"page_path": "/x", "description": "deneme-kaydi", "status": "open"}]}',
        )

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            _mock_supabase(context)
            context.route("https://adimplan-api.onrender.com/**", fake_api)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
            _admin_login(page, "super")
            page.locator("#app").wait_for(state="visible")
            page.locator(".nav-btn", has_text="Destek").first.click()
            page.locator("#bugRefreshBtn").click()
            page.locator("#bugInboxBody", has_text="deneme-kaydi").wait_for(timeout=8000)
            context.close()
    assert errors == []
    gets = [c for c in seen if c[0] == "GET" and c[1].endswith("/api/v1/bug-reports")]
    assert gets and gets[-1][2] == "Bearer good-token"


@pytest.mark.parametrize("demo,expect_sample", [(False, False), (True, True)])
def test_app_sample_student_only_for_demo(frontend_url, demo, expect_sample):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            context.route(lambda u: not u.startswith("http://127.0.0.1"), lambda route: route.abort())
            context.add_init_script(
                "if (!sessionStorage.getItem('_init')) { sessionStorage.setItem('_init', '1');"
                "localStorage.setItem('ivme_onboarding_done', '1');"
                + SIGNED_IN
                + f"localStorage.setItem('ivme_demo', '{'true' if demo else 'false'}');"
                + "}"
            )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(f"{frontend_url}/app.html", wait_until="load")
            page.wait_for_timeout(800)
            text = page.locator("body").inner_text()
            assert ("Zeynep" in text) == expect_sample
            assert ("İlk Öğrenci" in text) == (not expect_sample)
            assert errors == []
            _assert_no_overflow(page)
            context.close()


def test_prices_follow_site_content_on_landing_and_pricing_page(frontend_url):
    custom = {"texts": {"priceMini": "799₺", "priceOrta": "<b>1.999₺</b>"}}
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": custom})
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            _open_landing(page, frontend_url)
            prices = page.locator("#fiyatlar .price-val").all_inner_texts()
            assert prices[0].startswith("799₺") and prices[1].startswith("1.200₺")
            assert prices[2].startswith("<b>1.999₺</b>")  # düz yazı; HTML çalışmaz
            assert page.locator("#fiyatlar .price-val b").count() == 0
            page.goto(f"{frontend_url}/pricing.html", wait_until="load")
            page.wait_for_function("Boolean(window.AdimplanSite)")
            page.evaluate("AdimplanSite.ready")
            grid = page.locator("#pricing-grid")
            grid.get_by_text("799₺", exact=True).wait_for()
            assert grid.get_by_text("1.200 ₺", exact=True).count() == 1
            assert grid.get_by_text("3.000 ₺", exact=True).count() == 1
            assert errors == []
            context.close()

    # Kayıt yoksa varsayılan fiyatlar görünür.
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None})
            page = context.new_page()
            page.goto(f"{frontend_url}/pricing.html", wait_until="load")
            page.locator("#pricing-grid").get_by_text("700 ₺", exact=True).wait_for()
            context.close()


def test_api_address_comes_from_one_config_and_ignores_stored_override_online():
    """API adresi yalnızca config.js'te yazılı olmalı; localStorage ile değiştirilemez (localhost hariç)."""
    root = Path(__file__).resolve().parents[1] / "frontend"
    for path in sorted(list(root.glob("*.html")) + list(root.glob("*.js"))):
        if path.name in {"config.js", "sw.js"}:
            continue
        text = path.read_text(encoding="utf-8")
        assert "onrender.com" not in text and "adimplan-api." not in text, path.name
        assert "ivme_api_url" not in text, path.name

    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_page()
            seen = {}

            def route(r):
                seen["host"] = r.request.url
                r.fulfill(status=200, content_type="text/html", body="<html></html>")

            # Çevrimiçi (localhost dışı) bir sayfada saklanan adres yok sayılır.
            page.route("https://adimplan.example/**", route)
            page.goto("https://adimplan.example/x.html", wait_until="load")
            page.add_script_tag(path=str(root / "config.js"))
            page.evaluate("localStorage.setItem('ivme_api_url', 'https://evil.example')")
            assert page.evaluate("adimplanApiBase()") == "https://adimplan-api.onrender.com"


def test_site_does_not_advertise_unbacked_discount():
    root = Path(__file__).resolve().parents[1] / "frontend"
    found = []
    for path in sorted(list(root.glob("*.html")) + list(root.glob("*.js"))):
        if path.name == "adimplan-i18n.js":
            continue
        text = path.read_text(encoding="utf-8")
        if re.search(r"%\s?20\s*(\\u0130|İ)ndirim|(\\u0130|İ)ndirimli", text):
            found.append(path.name)
    assert found == []


@pytest.mark.parametrize("vp_name,viewport", VIEWPORTS)
def test_landing_has_audience_tools_and_final_cta(frontend_url, vp_name, viewport):
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, viewport=viewport)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            _open_landing(page, frontend_url)
            for section in ("#kimler-icin", "#ucretsiz-araclar", "#son-cagri"):
                assert page.locator(section).count() == 1, section
            assert page.locator("#kimler-icin .card").count() == 3
            assert "risk puanı gösterilmez" in page.locator("#kimler-icin").inner_text()
            _assert_no_overflow(page)
            for link, marker in (
                ("#ucretsiz-araclar a[href='./puan-hesapla.html']", "puan-hesapla"),
                ("#ucretsiz-araclar a[href='./optical-reader.html']", "optical-reader"),
            ):
                page.locator(link).scroll_into_view_if_needed()
                with page.expect_navigation():
                    page.locator(link).click()
                assert marker in page.url and "login" not in page.url, page.url
                page.goto(f"{frontend_url}/index.html", wait_until="load")
            context.close()
    assert errors == []


def test_coach_sidebar_groups_collapse_and_remember(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", COACH_DB, "Bireysel Koç")
        # Kenar çubuğu örnek (demo) panelin parçasıdır; gerçek hesapta gizlidir.
        page.evaluate("localStorage.setItem('ivme_demo', 'true')")
        page.reload(wait_until="load")
        nav = page.locator("#sidebarNav")
        group = '[data-group="Analiz & Rapor"]'
        items = '#sidebarNav [data-nav="exam-analytics"]'
        panel_hidden = "document.querySelector('%s').closest('.nav-group').querySelector('.nav-group-items').hidden"
        assert nav.locator("svg.nav-icon").count() >= 15
        assert "🏠" not in nav.inner_text()
        assert nav.locator(group).get_attribute("aria-expanded") == "true"
        assert page.evaluate(panel_hidden % group) is False
        nav.locator(group).click()
        assert nav.locator(group).get_attribute("aria-expanded") == "false"
        assert page.evaluate(panel_hidden % group) is True
        # Seçim hatırlanır
        page.reload(wait_until="load")
        assert page.locator("#sidebarNav " + group).get_attribute("aria-expanded") == "false"
        # Etkin sayfanın grubu kapalı olsa da açık kalır
        page.locator("#sidebarNav " + group).click()
        page.locator(items).click()
        assert page.locator(items).get_attribute("aria-current") == "page"
        assert page.locator("#sidebarAvatar").inner_text().strip() != ""
        assert errors == []
        browser.close()


def test_coach_adds_and_edits_real_students(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveStudents > summary")
        section = page.locator("#liveStudents")
        section.locator("li", has_text="Ayla").wait_for()
        assert "Hesabı bağlı" in section.locator("li", has_text="Ayla").inner_text()
        assert "Hesabı yok" in section.locator("li", has_text="Bora").inner_text()
        # Kısa ad reddedilir, istek gitmez
        page.fill('#liveStudents [name="name"]', "A")
        page.click("#liveStudents .lt-primary")
        assert "en az 2 harf" in section.inner_text()
        assert page.evaluate("window.__calls.filter(c => c.table === 'students' && c.op === 'insert').length") == 0
        page.fill('#liveStudents [name="name"]', "  Deniz Kara ")
        page.fill('#liveStudents [name="goal"]', "Tıp")
        page.click("#liveStudents form >> .lt-primary")
        section.locator("li", has_text="Deniz Kara").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'students' && c.op === 'insert')")
        assert sent[0]["payload"] == {"tenant_id": "ten", "full_name": "Deniz Kara", "goal": "Tıp"}
        assert "Hedef: Tıp" in section.locator("li", has_text="Deniz Kara").inner_text()
        # Düzenleme
        section.locator("li", has_text="Bora").get_by_role("button", name="Düzenle").click()
        page.fill("#liveStudents li form input >> nth=1", "Mühendislik")
        section.locator("li form .lt-primary").click()
        section.locator("li", has_text="Hedef: Mühendislik").wait_for()
        updates = page.evaluate("window.__calls.filter(c => c.table === 'students' && c.op === 'update')")
        assert updates[0]["payload"]["goal"] == "Mühendislik"
        assert ["eq", "tenant_id", "ten"] in updates[0]["filters"]
        assert errors == []
        browser.close()


def test_coach_marks_real_topic_progress(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["exam_subjects"] = [
        {
            "name": "Matematik",
            "exam_type": "TYT",
            "exam_topics": [{"name": "Temel Kavramlar", "order_index": 1}, {"name": "Problemler", "order_index": 2}],
        }
    ]
    db["student_topic_progress"] = [
        {
            "id": "p1",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_code": "TYT",
            "subject": "Matematik",
            "topic": "Problemler",
            "completed": True,
            "is_custom": False,
        }
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveTopics > summary")
        section = page.locator("#liveTopics")
        section.locator('input[data-topic="Temel Kavramlar"]').wait_for()
        assert "1 / 2 konu tamamlandı" in section.inner_text()
        assert section.locator('input[data-topic="Problemler"]').is_checked()
        section.locator('input[data-topic="Temel Kavramlar"]').check()
        section.get_by_text("2 / 2 konu tamamlandı").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'student_topic_progress' && c.op === 'upsert')")
        assert sent[0]["payload"]["student_id"] == "s1" and sent[0]["payload"]["tenant_id"] == "ten"
        assert sent[0]["payload"]["completed"] is True
        # Hesabı olmayan öğrenciye geçiş: kayıtlar o öğrenciye göre gelir
        section.locator("select").first.select_option("s2")
        section.get_by_text("0 / 2 konu tamamlandı").wait_for()
        # Özel konu ekleme
        section.locator("form input >> nth=0").fill("Fizik")
        section.locator("form input >> nth=1").fill("Optik")
        section.locator("form .lt-primary").click()
        section.get_by_text("Optik (özel)").wait_for()
        assert "0 / 3 konu tamamlandı" in section.inner_text()
        assert errors == []
        browser.close()


def test_coach_weekly_program_shows_and_adds_real_tasks(frontend_url):
    import copy
    import datetime

    today = datetime.date.today()
    monday = today - datetime.timedelta(days=today.weekday())
    db = copy.deepcopy(COACH_DB)
    db["study_tasks"] = [
        {
            "id": "w1",
            "tenant_id": "ten",
            "student_id": "s1",
            "title": "Pazartesi problemleri",
            "task_type": "Konu",
            "meta": "",
            "due_date": monday.isoformat(),
            "status": "completed",
        },
        {
            "id": "w2",
            "tenant_id": "ten",
            "student_id": "s1",
            "title": "Gelecek hafta",
            "task_type": "Konu",
            "meta": "",
            "due_date": (monday + datetime.timedelta(days=8)).isoformat(),
            "status": "pending",
        },
        {
            "id": "w3",
            "tenant_id": "ten",
            "student_id": "s2",
            "title": "Bora görevi",
            "task_type": "Konu",
            "meta": "",
            "due_date": monday.isoformat(),
            "status": "pending",
        },
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveWeek > summary")
        section = page.locator("#liveWeek")
        cell = section.locator(f'[data-day="{monday.isoformat()}"]')
        cell.wait_for()
        assert "1/1 tamam" in cell.inner_text()
        assert "Gelecek hafta" not in section.inner_text()
        cell.click()
        assert "Pazartesi problemleri" in section.inner_text()
        assert "Bora görevi" not in section.inner_text()
        section.locator('[name="quick"]').fill("  Paragraf 20 soru ")
        section.get_by_role("button", name="Ekle").click()
        section.get_by_text("Paragraf 20 soru").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'study_tasks' && c.op === 'insert')")
        assert sent[0]["payload"]["due_date"] == monday.isoformat()
        assert sent[0]["payload"]["student_id"] == "s1" and sent[0]["payload"]["title"] == "Paragraf 20 soru"
        # Sonraki haftaya geçince o haftanın görevi gelir
        section.get_by_role("button", name="Sonraki hafta").click()
        next_cell = section.locator(f'[data-day="{(monday + datetime.timedelta(days=7)).isoformat()}"]')
        next_cell.wait_for()
        section.locator(f'[data-day="{(monday + datetime.timedelta(days=8)).isoformat()}"]').click()
        section.get_by_text("Gelecek hafta").wait_for()
        assert errors == []
        browser.close()


def test_coach_manages_real_goals_and_resources(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["student_goals"] = [
        {
            "id": "g1",
            "tenant_id": "ten",
            "student_id": "s1",
            "title": "TYT Mat neti",
            "exam_code": "",
            "current_value": 10,
            "target_value": 40,
            "due_date": None,
        },
        {
            "id": "g2",
            "tenant_id": "ten",
            "student_id": "s2",
            "title": "Bora hedefi",
            "exam_code": "",
            "current_value": 1,
            "target_value": 2,
            "due_date": None,
        },
    ]
    db["student_resources"] = [
        {
            "id": "r1",
            "tenant_id": "ten",
            "student_id": "s1",
            "title": "Problemler Kitabı",
            "total_units": 20,
            "done_units": 5,
        }
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.on("dialog", lambda d: d.accept())
        page.click("#liveGoals > summary")
        section = page.locator("#liveGoals")
        section.locator("li", has_text="TYT Mat neti").wait_for()
        assert "%25" in section.locator("li", has_text="TYT Mat neti").inner_text()
        assert "Bora hedefi" not in section.inner_text()
        assert "5 / 20 tamamlandı (%25)" in section.inner_text()
        # Hedef ekle
        section.locator('[name="goal-title"]').fill(" Paragraf neti ")
        section.locator('[name="goal-target"]').fill("30")
        section.get_by_role("button", name="Hedef ekle").click()
        section.locator("li", has_text="Paragraf neti").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'student_goals' && c.op === 'insert')")
        assert sent[0]["payload"]["title"] == "Paragraf neti" and sent[0]["payload"]["target_value"] == 30
        assert sent[0]["payload"]["student_id"] == "s1" and sent[0]["payload"]["tenant_id"] == "ten"
        # Hedef güncelle
        row = section.locator("li", has_text="TYT Mat neti")
        row.locator("input").fill("20")
        row.get_by_role("button", name="Güncelle").click()
        section.locator("li", has_text="%50").wait_for()
        # Kaynak: toplamı aşan değer reddedilir, istek gitmez
        res = section.locator("li", has_text="Problemler Kitabı")
        res.locator("input").fill("25")
        res.get_by_role("button", name="Güncelle").click()
        assert "0 ile 20 arasında" in section.inner_text()
        assert (
            page.evaluate("window.__calls.filter(c => c.table === 'student_resources' && c.op === 'update').length")
            == 0
        )
        res.locator("input").fill("10")
        res.get_by_role("button", name="Güncelle").click()
        section.locator("li", has_text="10 / 20 tamamlandı").wait_for()
        # Silme
        section.locator("li", has_text="Paragraf neti").get_by_role("button", name="Sil").click()
        section.locator("li", has_text="Paragraf neti").wait_for(state="detached")
        assert errors == []
        browser.close()


def test_coach_analysis_report_from_real_records(frontend_url):
    import copy
    import datetime

    today = datetime.date.today()

    def day(n):
        return (today - datetime.timedelta(days=n)).isoformat()

    db = copy.deepcopy(COACH_DB)
    db["exam_attempts"] = [
        {
            "id": "e1",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "Deneme 1",
            "exam_type": "TYT",
            "exam_date": day(20),
            "total_net": 40,
            "created_at": day(20),
        },
        {
            "id": "e2",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "Deneme 2",
            "exam_type": "TYT",
            "exam_date": day(10),
            "total_net": 60,
            "created_at": day(10),
        },
        {
            "id": "e3",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "Deneme 3",
            "exam_type": "TYT",
            "exam_date": day(2),
            "total_net": 50,
            "created_at": day(2),
        },
        {
            "id": "e4",
            "tenant_id": "ten",
            "student_id": "s2",
            "exam_name": "Bora denemesi",
            "exam_type": "AYT",
            "exam_date": day(1),
            "total_net": 99,
            "created_at": day(1),
        },
    ]
    db["study_tasks"] = [
        {"id": "a1", "tenant_id": "ten", "student_id": "s1", "status": "completed", "due_date": day(5)},
        {"id": "a2", "tenant_id": "ten", "student_id": "s1", "status": "pending", "due_date": day(3)},
        {"id": "a3", "tenant_id": "ten", "student_id": "s1", "status": "pending", "due_date": day(1)},
        {"id": "a4", "tenant_id": "ten", "student_id": "s1", "status": "completed", "due_date": day(90)},
    ]
    db["student_topic_progress"] = [
        {"id": "t1", "tenant_id": "ten", "student_id": "s1", "completed": True},
        {"id": "t2", "tenant_id": "ten", "student_id": "s1", "completed": False},
    ]
    db["student_goals"] = [
        {
            "id": "g1",
            "tenant_id": "ten",
            "student_id": "s1",
            "title": "Net 100",
            "current_value": 50,
            "target_value": 100,
        }
    ]
    db["student_resources"] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveAnalysis > summary")
        section = page.locator("#liveAnalysis")
        section.get_by_text("Deneme sayısı").wait_for()
        text = section.inner_text()
        assert "50" in text and "-10 önceki denemeye göre" in text
        assert "Bora denemesi" not in text
        assert section.locator("svg[role=img] circle").count() == 3
        assert "1/3 tamamlandı (%33)" in text  # 30 günden eski görev sayılmaz
        assert "2 görevin son günü geçmiş" in text
        assert "Son deneme neti öncekinden 10 düşük" in text
        assert "Net 100 %50" in text
        assert "henüz işaretlenmiş" not in text and "1/2 işaretli konu" in text
        assert "kaynak girilmemiş" in text
        section.locator("select").select_option("s2")
        section.locator("li", has_text="Bora denemesi").wait_for()
        assert "Deneme 1" not in section.inner_text()
        assert errors == []
        browser.close()


def test_coach_enters_wrong_records_and_sees_weak_topics(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["exam_subjects"] = [{"name": "Matematik", "exam_type": "TYT", "exam_topics": []}]
    db["student_wrong_entries"] = [
        {
            "id": "w1",
            "tenant_id": "ten",
            "student_id": "s1",
            "entry_date": "2026-12-01",
            "subject": "Matematik",
            "topic": "Problemler",
            "solved_count": 20,
            "wrong_count": 10,
            "blank_count": 0,
        },
        {
            "id": "w2",
            "tenant_id": "ten",
            "student_id": "s1",
            "entry_date": "2026-12-02",
            "subject": "Matematik",
            "topic": "Fonksiyonlar",
            "solved_count": 20,
            "wrong_count": 2,
            "blank_count": 0,
        },
        {
            "id": "w3",
            "tenant_id": "ten",
            "student_id": "s2",
            "entry_date": "2026-12-02",
            "subject": "Fizik",
            "topic": "Bora konusu",
            "solved_count": 10,
            "wrong_count": 9,
            "blank_count": 0,
        },
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.on("dialog", lambda d: d.accept())
        page.click("#liveWrong > summary")
        section = page.locator("#liveWrong")
        section.get_by_role("heading", name="Zayıf konular").wait_for()
        text = section.inner_text()
        assert "Toplam: 40 soru, 12 yanlış, 0 boş. Genel hata oranı %30." in text
        assert "Bora konusu" not in text
        weak = section.locator("ol li")
        assert "Problemler: %50 hata" in weak.nth(0).inner_text()
        assert "Fonksiyonlar: %10 hata" in weak.nth(1).inner_text()
        # Geçersiz sayılar reddedilir, istek gitmez
        section.locator('[name="subject"]').fill("Matematik")
        section.locator('[name="topic"]').fill("Türev")
        section.locator('[name="solved"]').fill("10")
        section.locator('[name="wrong"]').fill("8")
        section.locator('[name="blank"]').fill("5")
        section.get_by_role("button", name="Kaydı ekle").click()
        assert "aşamaz" in section.inner_text()
        assert (
            page.evaluate("window.__calls.filter(c => c.table === 'student_wrong_entries' && c.op === 'insert').length")
            == 0
        )
        section.locator('[name="blank"]').fill("0")
        section.get_by_role("button", name="Kaydı ekle").click()
        section.locator("ol li", has_text="Türev").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'student_wrong_entries' && c.op === 'insert')")
        assert sent[0]["payload"]["student_id"] == "s1" and sent[0]["payload"]["wrong_count"] == 8
        assert sent[0]["payload"]["tenant_id"] == "ten" and sent[0]["payload"]["solved_count"] == 10
        # Silme
        section.locator("ul li", has_text="Fonksiyonlar").get_by_role("button", name="Sil").click()
        section.locator("ul li", has_text="Fonksiyonlar").wait_for(state="detached")
        # Öğrenci değişince kendi kayıtları
        section.locator("select").first.select_option("s2")
        section.locator("ol li", has_text="Bora konusu").wait_for()
        assert "Problemler" not in section.inner_text()
        assert errors == []
        browser.close()


def test_coach_bulk_assigns_tasks_with_template_and_quick_dates(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["study_tasks"] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.on("dialog", lambda d: d.accept())
        page.click("#liveTasks > summary")
        section = page.locator("#liveTasks")
        section.locator('[name="template"]').wait_for()
        section.locator('[name="template"]').select_option(label="Paragraf 20 soru")
        assert section.locator('[name="title"]').input_value() == "Paragraf 20 soru"
        assert section.locator('[name="type"]').input_value() == "Soru Çözümü"
        section.locator('[name="repeat"]').select_option("weekdays")
        section.locator('[name="everyone"]').check()
        section.get_by_role("button", name="Görevi ata").click()
        section.get_by_text("10 görev kaydedildi.").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'study_tasks' && c.op === 'insert')")
        rows = sent[0]["payload"]
        assert len(rows) == 10  # 2 öğrenci x 5 hafta içi günü
        assert {r["student_id"] for r in rows} == {"s1", "s2"}
        import datetime

        days = {r["due_date"] for r in rows}
        assert len(days) == 5 and all(datetime.date.fromisoformat(d).weekday() < 5 for d in days)
        assert all(r["tenant_id"] == "ten" and r["title"] == "Paragraf 20 soru" for r in rows)
        assert errors == []
        browser.close()


def test_coach_archives_and_restores_a_student(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.on("dialog", lambda d: d.accept())
        page.click("#liveStudents > summary")
        section = page.locator("#liveStudents")
        section.locator("li", has_text="Bora").get_by_role("button", name="Arşivle").click()
        section.get_by_text("arşive alındı").wait_for()
        assert section.locator("li", has_text="Bora").count() == 0
        updates = page.evaluate("window.__calls.filter(c => c.table === 'students' && c.op === 'update')")
        assert updates[0]["payload"]["archived_at"] and ["eq", "tenant_id", "ten"] in updates[0]["filters"]
        section.locator('[name="show-archived"]').check()
        row = section.locator("li", has_text="Bora")
        assert "(arşivde)" in row.inner_text()
        row.get_by_role("button", name="Arşivden çıkar").click()
        section.get_by_text("arşivden çıkarıldı").wait_for()
        assert page.evaluate("window.__db.students.find(s => s.id === 's2').archived_at") is None
        # Arşivdeki öğrenci diğer bölümlerin seçim listesinde görünmez
        page.evaluate("window.__db.students.find(s => s.id === 's2').archived_at = '2026-12-01T00:00:00Z'")
        page.locator("#liveTasks > summary").click()
        page.locator("#liveTasks").locator("[data-live-refresh]").click()
        page.locator('#liveTasks [name="student"]').wait_for()
        options = page.locator('#liveTasks [name="student"] option').all_inner_texts()
        assert all("Bora" not in o for o in options) and any("Ayla" in o for o in options)
        assert errors == []


SOLUTION_PAGES = [
    "ogrenci-takip-sistemi",
    "egitim-kocu-yazilimi",
    "kocluk-programi",
    "dershane-otomasyonu",
    "veli-takip-sistemi",
]


@pytest.mark.parametrize("slug", SOLUTION_PAGES)
def test_solution_pages_are_complete_and_honest(frontend_url, slug):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 800})
        page.goto(f"{frontend_url}/{slug}.html", wait_until="load")
        assert page.locator("h1").count() == 1
        assert page.title().endswith("AdımPlan")
        assert page.locator('link[rel="canonical"]').get_attribute("href").endswith(f"/{slug}.html")
        assert page.locator('a[href="./login.html#kayit"]').count() >= 1
        assert page.locator("footer a").count() >= 5
        _assert_no_overflow(page)
        text = page.inner_text("body")
        # Olmayan özellikler vaat edilmez; yapay zekâ yalnızca "yoktur" diye anılır.
        for banned in ["indirim", "%20", "otomatik program üretir", "kredi kartı çek"]:
            assert banned not in text.lower(), banned
        browser.close()
    sitemap = (FRONTEND_DIR / "sitemap.xml").read_text(encoding="utf-8")
    assert f"/{slug}.html" in sitemap


def test_whatsapp_button_links_to_the_cms_number(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(service_workers="block")
        page = context.new_page()
        page.goto(f"{frontend_url}/ogrenci-takip-sistemi.html", wait_until="load")
        link = page.locator("#apWhatsappFab")
        link.wait_for()
        href = link.get_attribute("href")
        assert href.startswith("https://wa.me/") and "?text=" in href
        assert link.get_attribute("rel") == "noopener noreferrer"
        browser.close()


def test_student_keeps_private_note_and_logs_extra_work(frontend_url):
    db = {
        "students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}],
        "student_private_notes": [{"id": "n1", "tenant_id": "ten", "student_id": "s1", "body": "Eski notum"}],
        "student_extra_work": [
            {
                "id": "x1",
                "tenant_id": "ten",
                "student_id": "s1",
                "work_date": "2026-12-01",
                "subject": "Fizik",
                "book": "",
                "topic": "",
                "question_count": 20,
                "minutes": 30,
            }
        ],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci")
        note = page.locator("#liveNote")
        area = note.locator('[name="private-note"]')
        area.wait_for()
        assert area.input_value() == "Eski notum"
        assert "kimse okuyamaz" in note.inner_text()
        area.fill("Yeni gizli notum")
        note.get_by_role("button", name="Kaydet").click()
        note.get_by_text("Kaydedildi.").wait_for()
        saved = page.evaluate("window.__calls.filter(c => c.table === 'student_private_notes' && c.op === 'upsert')")
        assert saved[0]["payload"]["body"] == "Yeni gizli notum"
        assert saved[0]["payload"]["student_id"] == "s1" and saved[0]["payload"]["tenant_id"] == "ten"

        extra = page.locator("#liveExtra")
        extra.get_by_text("Toplam 1 kayıt: 20 soru, 30 dakika.").wait_for()
        extra.locator('[name="extra-subject"]').fill("Matematik")
        extra.get_by_role("button", name="Çalışmayı ekle").click()
        assert "en az biri" in extra.inner_text()
        assert (
            page.evaluate("window.__calls.filter(c => c.table === 'student_extra_work' && c.op === 'insert').length")
            == 0
        )
        extra.locator('[name="extra-questions"]').fill("40")
        extra.locator('[name="extra-minutes"]').fill("50")
        extra.get_by_role("button", name="Çalışmayı ekle").click()
        extra.get_by_text("Toplam 2 kayıt: 60 soru, 80 dakika.").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.table === 'student_extra_work' && c.op === 'insert')")
        assert sent[0]["payload"]["question_count"] == 40 and sent[0]["payload"]["student_id"] == "s1"
        page.on("dialog", lambda d: d.accept())
        extra.locator("li", has_text="Fizik").get_by_role("button", name="Sil").click()
        extra.get_by_text("Toplam 1 kayıt: 40 soru, 50 dakika.").wait_for()
        assert errors == []


def test_full_student_quota_shows_a_clear_message(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveStudents > summary")
        section = page.locator("#liveStudents")
        section.locator("li", has_text="Ayla").wait_for()
        page.evaluate(
            "window.__fail = {table: 'students', op: 'insert', response: "
            "{data: null, error: {code: 'P0001', message: 'student_quota_exceeded'}}}"
        )
        page.fill('#liveStudents [name="name"]', "Yeni Öğrenci")
        page.click("#liveStudents form >> .lt-primary")
        section.get_by_text("kontenjanı doldu").wait_for()
        assert "arşivleyin" in section.inner_text()
        assert "student_quota_exceeded" not in section.inner_text()
        browser.close()


def test_real_student_has_a_left_menu_that_works_on_desktop_and_phone(frontend_url):
    db = {"students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}]}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", {"width": 1280, "height": 800})
        side = page.locator("#realSidebar")
        side.wait_for()
        assert side.is_visible() and not page.locator("#sidebar").is_visible()
        for name in ["Görevlerim", "Deneme Netlerim", "Koçumla Mesajlar", "Kişisel Notum", "Program", "Çıkış yap"]:
            assert side.locator("a, button", has_text=name).first.is_visible(), name
        side.locator("a", has_text="Kişisel Notum").click()
        page.wait_for_function("scrollY > 200")
        # kaydırınca menü yerinde kalır (yapışkan)
        assert page.evaluate("document.getElementById('realSidebar').getBoundingClientRect().y") == 0
        assert errors == []
        page.close()

        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", {"width": 390, "height": 800})
        page.locator("#liveTasks").wait_for()
        assert not page.locator("#realSidebar").is_visible()
        page.get_by_role("button", name="Menü").click()
        assert page.locator("#realSidebar").is_visible()
        page.locator("#realSidebar a", has_text="Görevlerim").click()
        assert not page.locator("#realSidebar").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0
        assert errors == []
        browser.close()


def test_signed_in_bug_report_is_also_saved_to_the_account(frontend_url):
    db = {"students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}]}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "student.html", db, "Öğrenci", {"width": 1280, "height": 800})
        page.wait_for_function("typeof window.openAdimplanBugReport === 'function'")
        page.evaluate("openAdimplanBugReport()")
        modal = page.locator("#ap-bug-report-modal")
        modal.locator("textarea").fill("Düğme çalışmıyor")
        modal.locator("button[type=submit]").click()
        modal.locator("#ap-bug-saved").wait_for()
        sent = page.evaluate("window.__calls.filter(c => c.op === 'insert' && c.table === 'product_feedback')")
        assert len(sent) == 1
        assert sent[0]["payload"]["category"] == "Hata Bildirimi"
        assert "Düğme çalışmıyor" in sent[0]["payload"]["message"]
        assert "henüz gönderilmedi" in modal.inner_text()
        assert errors == []
        browser.close()


def test_coach_can_delete_only_archived_students_after_typing_the_name(frontend_url):
    import copy

    db = copy.deepcopy(COACH_DB)
    db["students"].append(
        {
            "id": "s9",
            "tenant_id": "ten",
            "user_id": None,
            "full_name": "Eski Öğrenci",
            "goal": "",
            "archived_at": "2026-11-01T00:00:00Z",
        }
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveStudents > summary")
        section = page.locator("#liveStudents")
        # Aktif öğrencide kalıcı silme düğmesi yok
        assert section.locator("li", has_text="Bora").get_by_role("button", name="Kalıcı sil").count() == 0
        section.locator('[name="show-archived"]').check()
        section.locator("li", has_text="Eski Öğrenci").get_by_role("button", name="Kalıcı sil").click()
        go = section.get_by_role("button", name="Kalıcı sil")
        assert go.is_disabled()
        box = section.get_by_label("Silmeyi onaylamak için öğrencinin adı")
        box.fill("Yanlış Ad")
        assert go.is_disabled()
        box.fill("Eski Öğrenci")
        assert go.is_enabled()
        go.click()
        section.get_by_text("kalıcı olarak silindi").wait_for()
        assert section.locator("li", has_text="Eski Öğrenci").count() == 0
        deletes = page.evaluate("window.__calls.filter(c => c.table === 'students' && c.op === 'delete')")
        assert len(deletes) == 1 and ["eq", "id", "s9"] in deletes[0]["filters"]
        assert errors == []
        browser.close()


def test_coach_weekly_summary_flags_students_who_need_attention(frontend_url):
    import copy
    import datetime

    today = datetime.date.today()

    def day(n):
        return (today - datetime.timedelta(days=n)).isoformat()

    db = copy.deepcopy(COACH_DB)
    db["study_tasks"] = [
        {"id": "a1", "tenant_id": "ten", "student_id": "s1", "title": "x", "status": "completed", "due_date": day(1)},
        {"id": "a2", "tenant_id": "ten", "student_id": "s1", "title": "y", "status": "pending", "due_date": day(0)},
        {"id": "b1", "tenant_id": "ten", "student_id": "s2", "title": "z", "status": "pending", "due_date": day(3)},
        {"id": "b2", "tenant_id": "ten", "student_id": "s2", "title": "w", "status": "pending", "due_date": day(2)},
    ]
    db["exam_attempts"] = [
        {
            "id": "e1",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "A",
            "exam_date": day(9),
            "total_net": 50,
            "created_at": day(9),
        },
        {
            "id": "e2",
            "tenant_id": "ten",
            "student_id": "s1",
            "exam_name": "B",
            "exam_date": day(2),
            "total_net": 58.5,
            "created_at": day(2),
        },
    ]
    db["student_goals"] = [
        {"id": "g1", "tenant_id": "ten", "student_id": "s1", "title": "net", "current_value": 50, "target_value": 100},
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", db, "Bireysel Koç")
        page.click("#liveSummary > summary")
        section = page.locator("#liveSummary")
        section.locator("li", has_text="Ayla").wait_for()
        rows = section.locator("li")
        assert rows.count() == 2
        # Dikkat gerektiren öğrenci (Bora) üstte
        assert "Bora" in rows.nth(0).inner_text()
        bora = rows.nth(0).inner_text()
        assert "2 gecikmiş görev" in bora and "Henüz deneme yok" in bora and "Hedef: girilmemiş" in bora
        ayla = rows.nth(1).inner_text()
        assert "Görev: 1/2 tamamlandı" in ayla and "Son net: 58,5 (+8,5)" in ayla and "Hedef ilerlemesi: %50" in ayla
        assert "dikkat gerektiriyor" in section.inner_text()
        from urllib.parse import unquote

        link = rows.nth(1).locator("[data-parent-wa]")
        href = link.get_attribute("href")
        assert href.startswith("https://wa.me/?text=")
        message = unquote(href.split("text=", 1)[1])
        assert "Ayla için bu haftanın özeti" in message
        assert "2 görevden 1 tanesi tamamlandı" in message
        assert "Son deneme neti: 58,5 (önceki denemeye göre +8,5)" in message
        assert "Bora" not in message
        assert link.get_attribute("rel") == "noopener noreferrer"
        rows.nth(1).locator("[data-parent-copy]").click()
        assert errors == []
        browser.close()


@pytest.mark.parametrize(
    "rpc_result,visible_text,accept_visible,preview_visible",
    [
        (
            "{data: [{state: 'valid', tenant_name: 'Rota Akademi', role: 'student', expires_at: '2030-01-05T10:00:00Z'}]}",
            "Rota Akademi",
            True,
            True,
        ),
        ("{data: [{state: 'email_mismatch'}]}", "başka bir e-posta adresi", False, False),
        ("{data: [{state: 'invalid'}]}", "geçersiz, iptal edilmiş veya süresi dolmuş", False, False),
        ("{data: [{state: 'already_member'}]}", "zaten bir kuruma bağlı", False, False),
        ("{error: {message: 'function not found'}}", "hesabıyla daveti kabul edeceksiniz", True, False),
    ],
)
def test_invite_preview_shows_server_checked_details(
    frontend_url, rpc_result, visible_text, accept_visible, preview_visible
):
    stub = (
        "window.supabase = {createClient: () => ({"
        "auth: {getSession: async () => ({data: {session: {user: {id: 'u1', email: 'ogrenci@d.com'}}}})},"
        f"rpc: async () => ({rpc_result})}})}};"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = browser.new_context(service_workers="block").new_page()
            page.route(lambda u: not u.startswith("http://127.0.0.1"), lambda r: r.abort())
            page.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(body=stub, content_type="application/javascript"))
            page.goto(f"{frontend_url}/davet.html#davet={'b' * 64}")
            page.get_by_text(visible_text).first.wait_for()
            page.wait_for_timeout(300)
            assert page.locator("#accept").is_visible() == accept_visible
            assert page.locator("#invitePreview").is_visible() == preview_visible
            if preview_visible:
                assert page.locator("#previewRole").inner_text() == "Öğrenci"


ANNOUNCEMENT_DB = {
    "memberships": COACH_DB["memberships"],
    "students": COACH_DB["students"],
    "notifications": [
        {
            "dedupe_key": "ann:a1:student:s1",
            "tenant_id": "ten",
            "notification_type": "announcement",
            "read_at": "2026-12-10T10:00:00Z",
        },
        {"dedupe_key": "ann:a1:student:s2", "tenant_id": "ten", "notification_type": "announcement", "read_at": None},
        {"dedupe_key": "ann:a1:parent:s1:x", "tenant_id": "ten", "notification_type": "announcement", "read_at": None},
        {"dedupe_key": "ann:zz:student:s1", "tenant_id": "ten", "notification_type": "task_assigned", "read_at": None},
    ],
    "institution_announcements": [
        {
            "id": "a1",
            "tenant_id": "ten",
            "author_id": "me",
            "title": "<img src=x onerror=window.__xss=1>",
            "body": "Metin",
            "audience": "all",
            "recipient_count": 3,
            "created_at": "2026-12-10T09:00:00Z",
            "retracted_at": None,
        },
        {
            "id": "a2",
            "tenant_id": "ten",
            "author_id": "me",
            "title": "Eski duyuru",
            "body": "x",
            "audience": "parents",
            "recipient_count": 1,
            "created_at": "2026-12-09T09:00:00Z",
            "retracted_at": "2026-12-09T10:00:00Z",
        },
        {
            "id": "a3",
            "tenant_id": "other",
            "author_id": "x",
            "title": "Başka kurum",
            "body": "x",
            "audience": "all",
            "recipient_count": 1,
            "created_at": "2026-12-08T09:00:00Z",
            "retracted_at": None,
        },
    ],
}


def test_coach_publishes_and_retracts_real_announcements(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "coach-panel.html", ANNOUNCEMENT_DB, "Bireysel Koç")
        page.click("#liveAnnouncements > summary")
        section = page.locator("#liveAnnouncements")
        section.locator("li", has_text="onerror").wait_for()
        assert page.evaluate("window.__xss") is None
        assert "Başka kurum" not in section.inner_text()
        assert "1/3 okundu" in section.inner_text()
        assert section.locator("li", has_text="geri çekildi").count() == 1
        # Boş başlıkla yayın gönderilmez.
        section.locator("textarea").fill("   ")
        section.locator("input").fill("Başlık")
        section.locator(".lt-primary").click()
        assert page.evaluate("window.__calls.filter(c => c.op === 'rpc')") == []
        section.locator("textarea").fill("  Yarın ders yok  ")
        section.locator("select").select_option("students")
        section.locator(".lt-primary").click()
        section.get_by_text("Duyuru yayınlandı.").wait_for()
        calls = page.evaluate("window.__calls.filter(c => c.op === 'rpc')")
        assert calls == [
            {
                "op": "rpc",
                "name": "publish_announcement",
                "args": {
                    "p_tenant_id": "ten",
                    "p_title": "Başlık",
                    "p_body": "Yarın ders yok",
                    "p_audience": "students",
                },
            }
        ]
        section.locator("li", has_text="onerror").get_by_role("button", name="Geri çek").click()
        section.get_by_text("Duyuru geri çekildi").wait_for()
        calls = page.evaluate("window.__calls.filter(c => c.op === 'rpc')")
        assert calls[-1]["name"] == "retract_announcement" and calls[-1]["args"] == {"p_id": "a1"}
        section.get_by_role("button", name="Haftalık özeti velilere gönder").click()
        section.get_by_text("Gönderilecek yeni özet yok").wait_for()
        calls = page.evaluate("window.__calls.filter(c => c.op === 'rpc')")
        assert calls[-1]["name"] == "send_weekly_parent_digest" and calls[-1]["args"] == {"p_tenant_id": "ten"}
        assert errors == []
        browser.close()


def test_parent_weekly_insights_never_shows_sample_numbers_for_real_data(frontend_url):
    db = {"students": [{"id": "s1", "tenant_id": "ten", "user_id": "me", "full_name": "Ayla"}]}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(browser, frontend_url, "parent-portal.html", db, "Veli")
        card = page.locator("#parentWeeklyInsightsCard")
        card.wait_for()
        page.wait_for_timeout(1500)
        text = card.inner_text()
        assert "Canlı Portal Verisi" in text
        for fake in ("4,25", "%86", "72,50", "68,25", "5 / 6"):
            assert fake not in text, fake
        assert "Henüz deneme verisi yok" in text
        browser.close()


def test_student_streak_share_downloads_png_without_personal_data(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page, errors = _tasks_page(
            browser, frontend_url, "student.html", COACH_DB, "Öğrenci", {"width": 390, "height": 900}
        )
        page.evaluate("Object.defineProperty(navigator, 'share', {value: undefined, configurable: true})")
        page.click("#ssf-checkin-btn")
        with page.expect_download() as info:
            page.click("#ssf-share-btn")
        download = info.value
        assert download.suggested_filename == "adimplan-seri.png"
        data = open(download.path(), "rb").read()
        assert data[:8] == b"\x89PNG\r\n\x1a\n"
        assert "Görsel indirildi" in page.inner_text("#ssf-share-btn")
        assert not [e for e in errors if "ssf" in e.lower() or "share" in e.lower()]
        browser.close()


def test_parent_portal_lists_past_sessions_separately(frontend_url):
    now = int(time.time() * 1000)
    old = datetime.fromtimestamp((now - 40 * 86400000) / 1000, tz=timezone.utc).isoformat()
    recent = datetime.fromtimestamp((now - 1 * 86400000) / 1000, tz=timezone.utc).isoformat()
    sessions = (
        "["
        f"{{student_id:'u1',title:'Eski görüşme',scheduled_at:'{old}',duration_minutes:30,status:'completed'}},"
        f"{{student_id:'u1',title:'Dünkü görüşme',scheduled_at:'{recent}',duration_minutes:45,status:'completed'}}"
        "]"
    )
    fake = FAKE_PARENT_SUPABASE.replace(
        "parent_coaching_sessions_view: []", f"parent_coaching_sessions_view: {sessions}"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            context = _site_context(browser, {"content": None}, {"width": 1280, "height": 900})
            context.route(
                "**/@supabase/supabase-js@2*",
                lambda route: route.fulfill(status=200, content_type="application/javascript", body=fake),
            )
            page = context.new_page()
            page.goto(f"{frontend_url}/parent-portal.html", wait_until="load")
            page.get_by_text("Deneme Ogrenci").first.wait_for()
            page.locator("#pastSessions li").first.wait_for()
            assert "Eski görüşme" in page.locator("#pastSessions").inner_text()
            assert "Eski görüşme" not in page.locator("#sessions").inner_text()
            assert "Dünkü görüşme" in page.locator("#sessions").inner_text()


def _parent_page_with_attempts(browser, frontend_url, attempts_js):
    fake = FAKE_PARENT_SUPABASE.replace(
        "parent_email_prefs: [],", f"parent_email_prefs: [], exam_attempts: {attempts_js},"
    )
    context = _site_context(browser, {"content": None}, {"width": 1280, "height": 900})
    context.route(
        "**/@supabase/supabase-js@2*",
        lambda route: route.fulfill(status=200, content_type="application/javascript", body=fake),
    )
    page = context.new_page()
    page.goto(f"{frontend_url}/parent-portal.html", wait_until="load")
    page.get_by_text("Deneme Ogrenci").first.wait_for()
    return page


def test_parent_portal_draws_net_chart_from_exam_attempts(frontend_url):
    attempts = (
        "[{student_id:'u1',exam_name:'D1',exam_date:'2026-10-01',total_net:40},"
        "{student_id:'u1',exam_name:'D2',exam_date:'2026-11-01',total_net:52.5},"
        "{student_id:'u1',exam_name:'D3',exam_date:'2026-12-01',total_net:61}]"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _parent_page_with_attempts(browser, frontend_url, attempts)
            page.locator(".net-chart-svg").wait_for()
            assert page.locator(".net-chart-svg circle").count() == 3
            label = page.locator(".net-chart-svg").get_attribute("aria-label")
            assert "yükseldi" in label and "61" in label


def test_parent_portal_net_chart_translates_to_english(frontend_url):
    attempts = (
        "[{student_id:'u1',exam_name:'D1',exam_date:'2026-10-01',total_net:40},"
        "{student_id:'u1',exam_name:'D2',exam_date:'2026-12-01',total_net:61}]"
    )
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _parent_page_with_attempts(browser, frontend_url, attempts)
            page.evaluate("localStorage.setItem('adimplan_lang','en')")
            page.reload()
            page.get_by_text("Net progress").wait_for()
            page.get_by_text("rose from 40 to 61").wait_for()


def test_parent_portal_net_chart_needs_two_exams(frontend_url):
    attempts = "[{student_id:'u1',exam_name:'D1',exam_date:'2026-10-01',total_net:40}]"
    with sync_playwright() as p:
        with p.chromium.launch() as browser:
            page = _parent_page_with_attempts(browser, frontend_url, attempts)
            page.get_by_text("en az iki deneme").wait_for()
            assert page.locator(".net-chart-svg").count() == 0


def test_super_admin_sidebar_is_compact_on_phone(frontend_url):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 390, "height": 800})
        _mock_supabase(context)
        page = context.new_page()
        page.goto(f"{frontend_url}/super-admin.html", wait_until="load")
        _admin_login(page, "super")
        page.locator("#app").wait_for(state="visible")
        height = page.evaluate("document.querySelector('.sidebar').getBoundingClientRect().height")
        browser.close()
    assert height < 250, height
