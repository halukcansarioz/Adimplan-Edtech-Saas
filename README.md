# 🚀 Adimplan — EdTech Coaching SaaS

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
[![pytest](https://img.shields.io/badge/pytest-0A9EDC?logo=pytest&logoColor=white)](https://img.shields.io/badge/pytest-0A9EDC?logo=pytest&logoColor=white)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://img.shields.io/badge/License-MIT-green.svg)

---

Multi-tenant EdTech coaching and student tracking SaaS featuring a modular coaching workspace, **42 Supabase SQL migrations**, a rate-limited FastAPI analytics backend, an optical exam parser, PWA offline support (`sw.js`), and desktop + 390px mobile Playwright E2E tests.

> 🚀 **Live Demo:** **[https://adimplan.vercel.app/](https://adimplan.vercel.app/)**

---

## 📝 Table of Contents

- [Live Pages](#-live-pages)
- [About the Project](#-about-the-project)
- [Feature Summary](#-feature-summary)
- [Tech Stack](#-tech-stack)
- [Installation & Usage](#-installation--usage)
- [Project Structure](#-project-structure)
- [License](#-license)

---

## 🌐 Live Pages

| Page | Path | Description |
| :--- | :--- | :--- |
| **Landing Page** | `/` | Product overview, pricing/value proposition, and live entry point |
| **Login & Onboarding** | `/login.html` | Role-based authentication & demo access |
| **Coaching Workspace** | `/app.html` | Main 27-module student, coach, and parent coaching workspace |
| **Admin Console** | `/admin.html` | Multi-tenant institutional management, coach handover, and analytics |
| **Super Admin / CMS Console** | `/super-admin.html` | Super admin / CMS console (Süper yönetici / CMS konsolu) |
| **Weekly Program** | `/program.html` | Weekly study program & schedule (Haftalık Program) |
| **Student Panel** | `/student.html` | Student dashboard & progress tracking (Öğrenci Paneli) |
| **Pricing** | `/pricing.html` | Subscription plans & pricing (Fiyatlandırma) |
| **Parent Report** | `/parent-report.html` | Shareable weekly parent report (Paylaşılabilir Haftalık Veli Raporu) |
| **Parent Portal** | `/parent-portal.html` | Authenticated parent dashboard with linked-student progress, tasks, sessions, and notifications |
| **Optical Reader** | `/optical-reader.html` | Interactive optical reader & scoring (Etkileşimli Optik Okuyucu & Puanlama) |
| **Reset Password** | `/reset-password.html` | Password reset & recovery flow (Şifre Sıfırlama) |

---

## 📌 About the Project

**AdımPlan EdTech SaaS** is a full-stack educational coaching platform designed for multi-tenant institutions, coaches, students, and parents. It combines database-level tenant isolation, rate-limited FastAPI endpoints (`backend/main.py`), optical exam CSV ingestion (`backend/optical_parser.py`), and a responsive PWA frontend (`frontend/`).

---

## ✨ Feature Summary

- **27 Koçluk / Kurumsal Modül:** Öğrenci, koç, veli ve kurum yöneticisi iş akışlarını kapsayan 27 uçtan uca koçluk ve kurumsal yönetim modülü.
- **6 Chart.js Etkileşimli Grafik + 2 SVG İlerleme Halkası:** Deneme neti trendleri, ders dağılımları, hedef takibi ve anlık ilerleme göstergeleri.
- **Senkronize Gece / Gündüz Modu:** Tüm canlı sayfalarda (`/`, `/login.html`, `/app.html`, `/admin.html`) eşzamanlı tema senkronizasyonu.
- **3 Adımlı İlk Kurulum Sihirbazı:** Yeni kurum/koç/öğrenci başlangıcı için rehberli 3 adımlı kurulum akışı.
- **PWA Çevrimdışı Desteği (`sw.js`):** Service Worker (`sw.js`) ile çevrimdışı önbellekleme ve yüklenebilir PWA deneyimi.
- **8 Sınav Türü Konu Ağacı:** 8 farklı sınav türü için yapılandırılmış müfredat ve konu ilerleme ağacı.
- **Hata Kök Nedeni Analizi:** Yanlış ve boş soruların konu/beceri bazlı kök neden analizi.
- **Koç Devir Aracı:** Öğrencilerin ve koçluk geçmişinin kurum içi başka bir koça güvenli devri.
- **Veli portalı, oturum takvimi ve kalıcı bildirimler:** E-posta ile öğrenci bağlantısı; yalnızca bağlantılı öğrenci verisine RLS kontrollü erişim.
- **Öğrenme analitiği ve risk göstergeleri:** Görev tamamlanması, son deneme, soru aktivitesi ve konu hakimiyetini birleştiren kurum içi görünüm.
- **Kalıcı faturalandırma, denetim ve yedek geçmişi:** İmzalı webhook için idempotent Supabase kaydı; son 10 yedeği listeleme ve geri yükleme.
- **42 Supabase SQL migration dosyası:** `001`–`037` aralığındadır; `010`–`013` öneklerinin her biri iki kez geçtiğinden dosya adları yeniden numaralandırılmamıştır. Tam envanter ve sıralama uyarısı aşağıdadır.
- **FastAPI Rate-Limited & SHA-256 Önbellekli Backend:** Hız sınırlamalı (rate-limited), SHA-256 önbellekli API uç noktaları ve Optik CSV ayrıştırıcı (`backend/optical_parser.py`).
- **Playwright Masaüstü + 390px Mobil E2E & Backend CI Testleri:** GitHub Actions üzerinde hem `test` (pytest) hem `frontend-e2e` (masaüstü ve 390px mobil viewport Playwright) test doğrulaması.

---

## 🛠 Tech Stack

- **Frontend:** Vanilla HTML5, CSS3, JavaScript (27 Modules, Chart.js, SVG Progress Rings, PWA `sw.js`, Dark/Light Theme Sync)
- **Backend:** Python 3.11, FastAPI, Uvicorn (Rate Limiting & SHA-256 Response Caching)
- **Database & Auth:** Supabase (PostgreSQL with Row-Level Security — 42 SQL migration files)
- **Testing & CI:** `pytest`, Playwright E2E (Desktop + 390px Mobile), GitHub Actions (`test` & `frontend-e2e`)
- **Deployment:** Vercel (Frontend) & Render (Backend)

---

## 🚀 Installation & Usage

### 1. Clone the repository

```bash
git clone https://github.com/halukcansarioz/Adimplan-Edtech-Saas
cd Adimplan-Edtech-Saas
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
# Fill in your SUPABASE_URL and SUPABASE_ANON_KEY for authenticated API use.
# Never put a service-role key in the frontend or commit it to the repository.
```

### 3. Database Migration Inventory

The repository currently contains these 42 SQL migration files:

1. `supabase/migrations/001_initial_schema_rls.sql`
2. `supabase/migrations/002_full_27_modules_rls.sql`
3. `supabase/migrations/003_workspace_snapshots.sql`
4. `supabase/migrations/004_security_hardening.sql`
5. `supabase/migrations/005_role_based_access.sql`
6. `supabase/migrations/006_private_staff_notes.sql`
7. `supabase/migrations/007_restrict_staff_lookup.sql`
8. `supabase/migrations/008_students_without_accounts.sql`
9. `supabase/migrations/009_full_panels_rls.sql`
10. `supabase/migrations/010_organization_requests.sql`
11. `supabase/migrations/010_site_settings_cms.sql`
12. `supabase/migrations/011_billing_invites_attendance.sql`
13. `supabase/migrations/011_invitations.sql`
14. `supabase/migrations/012_coach_student_messages.sql`
15. `supabase/migrations/012_member_privacy.sql`
16. `supabase/migrations/013_revoke_anon_function_exec.sql`
17. `supabase/migrations/013_student_log_grants.sql`
18. `supabase/migrations/014_workspace_snapshot_owners.sql`
19. `supabase/migrations/015_kvkk_records.sql`
20. `supabase/migrations/016_study_task_grants.sql`
21. `supabase/migrations/017_exam_attempts_students.sql`
22. `supabase/migrations/018_private_messages.sql`
23. `supabase/migrations/019_support_contact.sql`
24. `supabase/migrations/020_site_content.sql`
25. `supabase/migrations/021_product_foundation.sql`
26. `supabase/migrations/022_restore_function_grants.sql`
27. `supabase/migrations/023_parent_column_isolation_and_backup_quota.sql`
28. `supabase/migrations/024_student_topic_progress.sql`
29. `supabase/migrations/025_student_goals_resources.sql`
30. `supabase/migrations/026_session_ledger.sql`
31. `supabase/migrations/027_session_ledger_delta_sessions.sql`
32. `supabase/migrations/028_product_feedback.sql`
33. `supabase/migrations/029_student_resource_owner_access.sql`
34. `supabase/migrations/030_student_archive.sql`
35. `supabase/migrations/031_student_wrong_entries.sql`
36. `supabase/migrations/032_student_private_note_extra_work.sql`
37. `supabase/migrations/033_enforce_student_quota.sql`
38. `supabase/migrations/034_grant_sessions_and_exam_catalog.sql`
39. `supabase/migrations/035_student_delete_only_when_archived.sql`
40. `supabase/migrations/036_page_view_counts.sql`
41. `supabase/migrations/037_rls_initplan_policies.sql`
42. `supabase/migrations/038_fk_indexes_and_exam_catalog_grant.sql`
43. `supabase/migrations/039_preview_invitation.sql`
44. `supabase/migrations/040_announcements.sql`
45. `supabase/migrations/041_parent_email_prefs.sql`
46. `supabase/migrations/042_weekly_parent_digest.sql`

**Important:** this is a filename inventory, not a guaranteed execution order. Prefixes `010`, `011`, `012`, and `013` are duplicated, so do not infer a unique migration sequence from the numeric prefixes alone. Before applying SQL to an existing project, compare its migration history and current schema; never blindly rerun production migrations. The migration filenames are intentionally left unchanged to avoid breaking databases that may already have applied them.

**API authentication:** set `APP_ENV=production`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY` on the API server. Production startup fails if either Supabase setting is missing, and protected routes never fall back to demo authorization. Local development defaults to demo mode when Supabase is not configured. The parent e-mail and optical CSV import endpoints require a signed-in Supabase user with an `owner` or `coach` row in `public.memberships`. Create the first tenant and its owner membership in the SQL Editor.

**Product capability setup:** review and apply `021_product_foundation.sql` only after checking the target project's migration history and schema. The signed billing webhook additionally requires `SUPABASE_SERVICE_ROLE_KEY` and `BILLING_WEBHOOK_SECRET` on the backend; the service-role key must never be exposed to the browser. The webhook persists subscription updates and deduplicates provider event IDs, but does not create checkout sessions or charge customers. A coach can link a parent email and schedule sessions from the coach panel's **Veli, Takvim ve Risk** tools. Parents register/sign in with that same verified email at `/parent-portal.html`; RLS limits them to linked students.

Signed-in product feedback requires `028_product_feedback.sql`; review the migration history before applying it. Feedback from demo or unsigned sessions remains local to that browser. Platform administrators can review submitted entries in the Supabase `product_feedback` table.

### 4. Run the Backend Locally

```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload
```

Or run locally with Docker Compose:

```bash
docker compose up --build
```

### 5. Run Tests

```bash
# Backend unit & API tests
pytest backend/tests

# Frontend E2E tests (Desktop + 390px Mobile, Python Playwright)
pip install playwright && playwright install chromium
pytest tests/test_frontend_e2e.py
```

### 6. API Endpoints (`/api/v1`)

Versioned v1.7+ and v1.8+ backend routes are served under `/api/v1` (via `v17_routes.py`), providing read and capabilities endpoints for the coach and student panels.

---

## 📂 Project Structure

```text
Adimplan-Edtech-Saas/
├── .github/workflows/
│   └── ci.yml                       # GitHub Actions CI (test + frontend-e2e)
├── backend/
│   ├── main.py                      # FastAPI app (rate-limited & SHA-256 cached)
│   ├── optical_parser.py            # Optical exam CSV parser
│   ├── v23_routes.py          # v23 API routes
│   ├── v25_routes.py          # v25 API routes
│   ├── v26_routes.py          # v26 API routes
│   └── requirements.txt
├── docs/                      # Project documentation (docs/en/ = English versions of the changelog, security policy, roadmap and launch checklist)
├── frontend/
│   ├── index.html                   # Landing page (/)
│   ├── login.html                   # Auth page (/login.html)
│   ├── app.html                     # 27-module coaching workspace (/app.html)
│   ├── admin.html                   # Admin & coach handover console (/admin.html)
│   └── sw.js                        # PWA offline Service Worker
├── supabase/migrations/
│   ├── 001_initial_schema_rls.sql   # Initial multi-tenant RLS schema
│   ├── 002_full_27_modules_rls.sql  # 27-module tables & RLS policies
│   ├── 003_workspace_snapshots.sql  # Workspace snapshots migration
│   ├── 004_security_hardening.sql   # RLS and cloud sync security fixes
│   └── 005_role_based_access.sql    # Role-based access (owner/coach/student)
├── tests/                           # pytest & Playwright E2E test suites
├── tools/tailwind/            # Tailwind CSS build tooling
├── docker-compose.yml         # Local Docker Compose setup
├── pyproject.toml             # Python project & pytest configuration
├── .env.example
├── render.yaml
├── vercel.json
└── README.md
```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
---

## Güncel Sayfalar ve Migration Özeti

- **Yeni Eklenen Frontend Sayfaları:** `araclar.html`, `blog.html`, `deneme-kronometre.html`, `flashcard.html`, `koc-profili.html`, `puan-hesapla.html`, `sinav-hazirla.html`, `verilerim.html`, `kac-net.html`, `tercih-robotu.html`, `odak-araclari.html`
- **Veritabanı Migration (024–027 dahil, toplam 30+ migration):** `026_session_ledger.sql`, `027_session_ledger_delta_sessions.sql` – Oturum defteri (`session_ledger`) tablosu, `delta_sessions` kolonu ve RLS politikaları eklendi.
- **Ortak Kabuk (Shell):** `adimplan-shell.js` — Ortak navigasyon ve arayüz kabuğu eklendi.
- **Backend v26 Rotaları (`v26_routes.py`):** `Gemini Vision`, `WhatsApp Cloud API`, `iyzico HMAC-SHA256` entegrasyonları eklendi.
