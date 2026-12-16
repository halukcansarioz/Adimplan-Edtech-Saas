# Changelog

This file documents notable release changes in the **İvme Akademi — Adımplan EdTech SaaS** project.

## Speed: CDN preconnect

- Added `preconnect` to the 9 pages that load the Supabase library from jsDelivr, so the connection starts earlier and login/panel startup is faster. No behavior change. SW v222.
## New: target net in the database (coach can see it)

- The student's target net is now stored in `student_exam_targets` (migration 043, **not yet applied to the live database**); the coach sees the student's target and the remaining net in the exam card. Without the table the target stays on the device as before. Students write their own target; staff and linked parents can read it. SW v223.

## New: student target net

- In the student exam card, a target net can be set per exam type; the gap to the latest net and a progress bar are shown. The target is stored only on the student's device, nothing is written to the server. Includes English translation. SW v221.

## New: net progress chart in the parent portal

- Each student card in the parent portal now shows a line chart of the last 12 exam nets (at least 2 exams needed). Uses existing permissions: data only comes for the parent's linked students, no database change. Includes an accessible summary and English translation. SW v220.

## English: pricing FAQ

- Pricing page FAQ answers and trial explanations, the home page quote and the tools page description are now translated. SW v219.

## English: tool page translations

- 169 UI strings that stayed Turkish in English mode are now translated: flashcards, optical reader, exam builder, institution application, timer, coach profile, net calculator, focus tools, blog, score calculator, schedule, preference robot and home page institution features. SW v218.

## Fix: pricing page at tablet width

- At 768 px (portrait tablet) the pricing page header menu and "Try free for 14 days" button overflowed the screen; the menu now shows from 1024 px up. SW v217.

## Fix: optical reader on small phones

- At 320 px the optical reader header and buttons (EN, Apply, Add, answer bubbles) overflowed the screen; they now wrap. SW v216.

## Fix: dark mode (phone)

- Dim links in the student panel's phone layout in dark mode (Schedule, Score Calculator, Timer, Flashcards, Main app, My Data) now use readable colours. SW v215.

## Fix: dark mode

- With the dark theme selected, headings on landing, pricing and tool pages were dark-on-dark and invisible; dark theme now applies only to the fully supported panels (student, parent, coach, app, admin).
- Dim headings, goal indicators and day tiles in the student and coach panels fixed in dark mode. SW v214.

## Accessibility: colour contrast

- Fixed insufficient contrast found by the desktop axe sweep: student menu headings, coach panel sidebar (brand subtitle, Home button, avatar), schedule page (labels, "Süre", Add Task button). SW v213.

## Accessibility: keyboard focus ring

- Tab sweep over 12 main pages: in the legacy app screen (app.html) the header student select and buttons showed no focus ring; a white ring was added. SW v212.

## New: "Skip to main content" link (accessibility)

- On every page the first Tab stop is a "Skip to main content" link; Enter jumps to the main area (keyboard and screen reader users). Hidden otherwise. SW v211.

## Look: coach panel card titles

- Removed the redundant "(live records)" suffix from the 12 coach panel card titles; English translations updated. SW v210.

## Look: 404 page

- The 404 page now uses the site's light theme (white card, gradient 404) instead of a flat grey card. SW v209.

## Look: coach panel header

- Title now has its own row with the links grouped below; on phones the menu button no longer overlaps the title. SW v208.

## Fix: super admin mobile menu

- On phones the super admin menu strip took a full screen of empty space; full height now applies only on wide screens. SW v207.

## Fix: small visual details

- Parent report EN button now matches the dark header; on the My Data page it no longer overlaps the card corner. SW v206.

## Fix: visual review

- The coach profile booking card is now Turkish by default (English mode still translated).
- The EN button moved into the header on optical reader, timer, coach profile and schedule pages (no more stray row / overlap).
- Parent portal attendance note only uses the warning colour when real records exist. SW v205.

## Look: landing pages and coach panel cards

- The 5 landing pages (institution automation, coach software, coaching program, student and parent tracking) now share `landing-polish.css`: sticky translucent header, larger headline, check-mark list cards, tidy FAQ boxes; the EN button sits inside the header.
- Coach panel live cards: chevron, hover and open-state highlight. SW v204.

## New: streak share image and parent session history

- Student panel "Share Streak": 1080×1080 image with study streak and focus minutes (no name or personal data); share sheet on phones, PNG download otherwise.
- Parent panel: sessions from the last 120 days; ones older than 7 days appear in a separate "Past sessions" card (coach private notes are not shown).
- The coach "Today's attention" card already existed; unchanged. SW v203.

## Fix: home page heading order

- Home page footer headings changed from h4 to h3 (Lighthouse heading-order warning). SW v202.

## Fix: English mode for the legacy workspace (app.html)

- About 190 strings left in Turkish in English mode on app.html (menus, buttons, headings, calculators, badges, notifications) are now translated; test added. SW v201.

## Fix: desktop language button, floating button, coach panel shortcuts

- EN/TR button moved into the header menu on the tools/blog/preference-robot/how-many-nets pages.
- WhatsApp floating button is smaller on phones.
- Coach panel: "Jump to" shortcut bar and "Close all" above the 12 live cards. SW v200.

## Fix: language button on mobile

- On phones the EN/TR button sat large and left-aligned under the header; it is now compact and right-aligned. SW v198.

## Fix: score calculator mobile layout

- On phones the Correct/Wrong inputs in the score calculator were misaligned; the subject name now spans the row and inputs sit side by side. SW v197.

## [Fix: interface review]
- **Parent portal:** raw `/head>` text appeared at the top of the page (broken tag); fixed. Header buttons overflowed on phones; they now wrap.
- **Parent portal, "Weekly progress" card:** with real data, sample numbers ("+4.25 net", "86% completed") were shown under a "Live Portal Data" badge whenever values could not be derived. Fields that cannot be derived now say "No ... data yet"; a new test covers it.
- **Institution application:** the readiness checklist was in English on the Turkish page; translated (English mode has its own translation).
- **My data:** showed "undefined account records" without an e-mail; fixed.

## [New: announcement read counts]
- The coach panel's announcement list shows how many recipients have read each announcement (`1/3 read`). No new migration: institution staff could already read notifications.

## [New: English interface, round 3]
- Scanned English mode: untranslated text in the coach panel dropped from 124 to 26 (the rest is sample data). About 240 new translations plus patterns for announcement rows, weekday abbreviations and "(no account)"-style strings.
- Much of the legacy demo workspace in `app.html` is still Turkish only (mostly sample data).

## [Fix: accessibility scan]
- Colour-contrast and label issues fixed on 11 pages (WhatsApp button, blog tabs, 404 text, home page tab groups, progress bar name, etc.). The language switch (EN/TR) was invisible on pages with a light top bar; fixed.
- These pages are now covered by the accessibility (axe) and overflow tests. The accessible name of two button-role elements in `flashcard.html` and `sinav-hazirla.html` now comes from their visible text.

## [New: weekly parent summary (in-app)]
- Coach panel "Send weekly summary to parents": linked parents get a 7-day task summary as an in-app notification; never twice in one week. No e-mail is sent (free option).
- **Database:** `042_weekly_parent_digest.sql` (`send_weekly_parent_digest`; staff only, own institution only).

## [New: parent e-mail consent]
- Parent panel "Weekly e-mail summary" switch (off by default). For now only the choice is stored; no e-mail is sent yet.
- **Database:** `041_parent_email_prefs.sql` (`parent_email_prefs`, `set_parent_digest_pref`; only a verified e-mail can set a choice).

## [New: real institution announcements]
- Coach panel "Announcements (live records)": institution owners and coaches publish announcements to students, parents or both; they reach linked accounts as in-app notifications. Announcements can be withdrawn (unread notifications are deleted). At most 10 per day.
- **Database:** `040_announcements.sql` (`institution_announcements`, `publish_announcement`, `retract_announcement`; permission, limit and audience are enforced on the server). The old ticker-bar table is untouched.

## [New: English UI, backup security, and bundled features]
- **English UI:** pattern (regex) support for sentences containing numbers and about 700 new translations; covers login, pricing, home page, student, coach and parent panels, and the new cards.
- **Backup center security:** the "Personal Data & Study Backup Center" no longer puts password hashes, the admin password or keys into the backup (verified by a test).
- **New cards:** target net tracking, study streak, weekly parent insights, risk radar, notification center, stopwatch analytics, optical history export, flashcard stats, cost calculator, blog bookmarks and more. Most cards keep data in the browser only.
- **Dependencies:** Dependabot enabled; fastapi, pydantic, uvicorn and Python 3.13 updated.
- **Docs:** English versions added under `docs/en/`.

## [New: analytics, survey, onboarding, and accessibility]
- **Accessibility testing (axe) and layout rules:** `tests/test_ui_quality.py`; critical/serious accessibility violations, horizontal overflow, unlabeled buttons, and overlapping fixed buttons are checked in CI.
- **Screen rating and SUS survey:** "Did you find this screen useful?" (1–5) and a 10-question short usability survey; results are written to the `product_feedback` table.
- **Privacy-preserving page view counter:** `036_page_view_counts.sql` (day + page + role counts only; readable only by platform admin).
- **Onboarding checklist:** getting-started checklist with a progress bar in the coach and student panels.
- **Parent panel:** plain-language weekly summary sentence, overdue indicator. **Coach:** send weekly summary to parent via WhatsApp / copy text; quick net score entry with exam name suggestions.
- **Performance:** `038_fk_indexes_and_exam_catalog_grant.sql` — indexes on 53 foreign keys (indexes only) and read permission on `exam_catalog`.
- **Performance:** `037_rls_initplan_policies.sql` — `auth.uid()` is evaluated once per query in RLS policies (semantics unchanged).

## [New: plan quota enforced in database]
- Student quota is now enforced in the database (`033_enforce_student_quota.sql`, before-insert trigger on `students`): if the institution has a `subscriptions` record and a `student_limit` value, new students cannot be added once the count of non-archived students reaches the limit; the panel displays "Your plan's student quota is full...". **Institutions without a subscription record (trial) are not restricted**; no existing institution's behavior changes today. `service_role` is not restricted. RLS and UI tests added. PWA `adimplan-pwa-v153`.

## [New: real mistake analysis]
- Added "Mistake Analysis (real records)" section to the coach panel: topic-based solved/wrong/blank question entry per student; overall error rate, weak topics by error rate, subject summary, and record deletion. Only entered records are used; a low-confidence rate warning is shown when fewer than 10 questions are recorded.
- **Database:** new `031_student_wrong_entries.sql` (RLS: staff can write, students can only read their own rows, parents and other institutions cannot view). Applied to production upon approval. RLS and UI tests added. PWA `adimplan-pwa-v148`.

## [New: coach workflow]
- **Bulk task assignment:** added preset task templates, quick dates (tomorrow, 5 weekdays, 7 consecutive days), and "assign to all students in list" to the task form; up to 200 records at once, with confirmation prompt.
- **Student archiving:** Archive / Unarchive in the "Students" card; archived students are excluded from selection lists in other sections without deleting their records. **Database:** `030_student_archive.sql` (`students.archived_at`). Migration must be applied to production BEFORE this release. PWA `adimplan-pwa-v147`.
- Password generator was not added: coach-created student accounts require a server admin key; instead, students create their own accounts via an invitation link.

## [New: solution pages and WhatsApp button]
- Added 5 new solution pages (student tracking system, education coach software, coaching program, tutoring center automation, parent tracking system); describes existing features only. Linked in the sitemap and homepage footer.
- Fixed WhatsApp button at bottom right (`whatsapp-fab.js`): phone number is managed from super admin "Site Content". PWA `adimplan-pwa-v146`.

## [New: student personal notes and extra study]
- Added "My Personal Note" (up to 2000 characters; private, unreadable by anyone else including coaches, institution admins, and parents) and "My Extra Study" (logging subjects/books/topics/questions/duration outside coach assignments) to the student panel. Coaches see only the extra study summary in the "Analysis and Report" card.
- **Database:** new `032_student_private_note_extra_work.sql` (`student_private_notes`: student only; `student_extra_work`: student writes, staff reads). Applied to production upon approval. RLS and UI tests added. PWA `adimplan-pwa-v152`.

## [New: real analysis and report]
- Added "Analysis and Report (real records)" section to the coach panel: student selection, mock exam analytics (count, average, highest, latest net score and change, average by exam type), last 30-day task completion, topic/goal/resource summary, data-driven alerts, and print/PDF. Read-only; uses existing tables and RLS with no database changes. Topic-based mistake data required for mistake analysis was not included as it has not been entered yet. Tests added. PWA `adimplan-pwa-v138`.

## [New: real goals and resources]
- Added "Goals and Resources (real records)" section to the coach panel: adding, updating, and deleting per-student goals (current/target value, progress bar) and resources (book/test, completed/total). Also works for students without an account.
- **Database:** new `025_student_goals_resources.sql` (`student_goals`, `student_resources`; RLS: staff writes, student reads own rows only, parents and other institutions cannot view). Applied to production upon approval. RLS and UI tests added. PWA `adimplan-pwa-v137`.

## [New: real weekly schedule]
- Added "Weekly / Daily Schedule (real records)" section to the coach panel: student selection, 7-day week grid (completion count), previous/next week navigation, day details, and quick task addition for that day. Uses existing `study_tasks` table and RLS; no database changes. Tests added. PWA `adimplan-pwa-v136`.

## [New: real topic tracking]
- Added "Topic Tracking (real records)" section to the coach panel: select a student and mark topic completion, All/Completed/Incomplete filter, and custom topic addition. Also works for students without an account.
- **Database:** new `024_student_topic_progress.sql` (table `student_topic_progress`, RLS: staff writes, student reads own rows only, parents and other institutions cannot view). Applied to production database upon approval. RLS and UI tests added. PWA `adimplan-pwa-v135`.

## [New: real student list]
- Added "Students (real records)" section to the coach panel: adding (name, goal) and editing students, account linked/unlinked status. Uses existing `students` table and RLS; no database changes. Tests added. PWA `adimplan-pwa-v123`.

## [v3.7.0 — Student Panel Tools & CSS Synchronization] (`adimplan-pwa-v120`)
- **Student Panel (`student-tools-plus.js`):** Added persistent daily 5-level mood selector, 200×200 `<canvas>` profile photo upload, Pomodoro 13-subject (TYT+AYT) selector with one-click "Stop and Save", Weekly Schedule `< Previous / Next >` week navigation, and Question Tracking Duration (min) + 13 colored subject pills with a dynamic `LEVEL N` badge based on total questions.
- **Tailwind CSS:** Synchronized the `.flex-shrink` class in `frontend/tw-program.css`, turning the `Backend CI / tailwind-css` check green.

## [New: coach panel sidebar]
- Redesigned the coach panel (sample/demo view) sidebar with line icons, collapsible groups (selection remembered), active page indicator, and profile avatar. Tests added. PWA `adimplan-pwa-v122`.

## [New: homepage sections]
- Added "Who It's For" (coach/student/parent), "Free Tools" (score calculator, optical reader; no account required), and a bottom call-to-action section to the homepage. Tests added. PWA `adimplan-pwa-v120`.

## [v3.4.0 — Unified Design, Admin Panels, and Security]
- **Design System:** Aligned `adimplan-design-system.css` + `adimplan-motion.css` across 18 HTML pages.
- **Admin Panels:** Added 5 new control/analytics/API tabs for Super Admin; added table search/risk filter and bulk fee accrual for Institution Admin.
- **Student, Coach, and Tools:** Added Student and Coach panel goal/streak tools (including mobile sidebar button), Score Calculator AYT SÖZ + copy/reset, and Optical Reader sample CSV templates and status reporting.
- **Security and Validation:** Applied backend security headers, `X-Forwarded-For` proxy rate limiting, `optical_parser` DoS/CSV injection protection, and `v17`/`v25` validation hardening. PWA `adimplan-pwa-v113`.

## [Fix: unsubstantiated annual discount wording]
- Removed the "Annual (20% Discount)" wording and discount calculation from the plan request card and admin billing screen; the annual payment option is now shown without a discount (monthly × 12). Tests added. Updated compiled Tailwind CSS for the program page (resolved CI warning). PWA `adimplan-pwa-v121`.

## [Improvement: split app.html scripts]
- Moved the 6 large scripts inside `app.html` (~127 KB total) as-is into separate files: app-core, app-curriculum, app-charts, app-home, app-session, app-reports (.js). Execution order and behavior are unchanged; file size dropped from 223 KB to 95 KB. Added to offline cache. PWA `adimplan-pwa-v104`.

## [Improvement: single source for API URL]
- API URL is now kept exclusively in `config.js` (`adimplanApiBase()`); coach messaging, parent report, app, admin, and super admin pages read from it. The `ivme_api_url` browser storage entry is now valid only on localhost, preventing requests carrying credentials from being redirected to another address. Tests added. PWA `adimplan-pwa-v103`.

## [New: pricing managed by super admin]
- Mini/Başlangıç/Orta/Profesyonel prices on the homepage and pricing page can now be updated from the super admin "Site Content" screen (display only; no payment is processed). Text is rendered as plain text. No database changes required. Tests added. PWA `adimplan-pwa-v102`.

## [Fix: sample data on program page]
- On real accounts, the program page now starts empty instead of with a sample student and sample tasks; sample data is shown only on the demo account. Tests added. PWA `adimplan-pwa-v101`.

## [Fix: sample student on real account]
- On real accounts, the app page (`app.html`) now starts with an empty "First Student" record instead of the sample student (Zeynep Kaya); sample data is shown only on the demo account. Tests added. PWA `adimplan-pwa-v100`.

## [Fix: super admin error box]
- The error reports box now sends requests with session credentials to the configured API URL instead of a site-relative path, and displays a clear message when unauthorized. Tests added. PWA `adimplan-pwa-v99`.

## [Fix: exam commentary label]
- `/api/v1/ai/exam-commentary` now always returns `mode: deterministic`, even when an AI key is configured; commentary is always generated from a fixed template. Tests added.

## [Fix: AI wording]
- The product does not use an actual AI service; "AI / yapay zekâ" references on the pricing page, homepage FAQ, student/coach panels, and program screen were replaced with accurate descriptions (rule-based, automated draft). Added a test to prevent these terms from returning. PWA `adimplan-pwa-v97`.

## [Fix: parent views]
- Parent views are read-only regardless of the project's default permissions.
- Parent analytics summary is served via `parent_learning_summary()`; risk score and level are neither exposed to nor displayed for parents. PWA `adimplan-pwa-v96`.

## [Security and Backup Quota]
- Restricted direct parent role access to sensitive columns using `security_barrier` views (`parent_students_view`, `parent_study_tasks_view`, `parent_coaching_sessions_view`) and migrated `frontend/parent-portal.js` queries to these views.
- Backup version history is limited to 5 versions per key and 25 MB total per user. PWA `adimplan-pwa-v94`.

## [Fix: program page]
- On mobile, the sidebar now collapses into a top bar; the schedule is displayed at full width.
- On real accounts, placeholder meeting reminders, the static trial duration banner, and the notification dot are hidden. The left info panel now displays the signed-in user's name instead of a hardcoded name. PWA `adimplan-pwa-v93`.

## [Fix: schedule draft and badges]
- Renamed "AI Weekly Schedule Generator" to "Weekly Schedule Draft". The box states that the schedule is generated using fixed rules and does not use AI.
- The XP/badge card was mistakenly appended to the Pomodoro history box. It now appears only in demo mode in the main section of the student panel and indicates that it is a sample. PWA `adimplan-pwa-v87`.

## [Fix: plan request]
- The payment box on the pricing page no longer generates a reference code or pretends a payment session was opened. The box only prepares a WhatsApp request message and states that no payment is collected. Monthly/Annual buttons were moved inside the box they affect. PWA `adimplan-pwa-v86`.

## [Site content management]
- The **Site Content** tab in Super Admin now saves to the database and changes are visible to all visitors: homepage copy, section show/hide toggles, FAQs, and WhatsApp number. Only platform admins can modify it. `020_site_content.sql` must be applied in production.
- Removed the legacy editor that saved only to the admin's browser and `cms-cloud.js`. Existing browser storage is not deleted, but is no longer applied. PWA `adimplan-pwa-v85`.

## [Support email setting]
- The support email address is now configured from the **Support Email** tab in the Super Admin panel. It is used on the homepage, support chat, Report Bug modal, and My Data page. Default address is `halukcansarioz19@gmail.com`. `019_support_contact.sql` must be applied in production. PWA `adimplan-pwa-v79`.

## [Sample data and cookie banner]
- Sample data in the coach and student panels is now shown only in demo mode. Real accounts retain real sections (tasks, mock exam net scores, messages, and toolbar). Local tools inside sample sections on the student panel (e.g., OBP calculator, speed reading) are also hidden on real accounts. Local browser records are not deleted.
- On the homepage, the **Report Bug** button no longer overlaps the **Got it** button on the cookie banner. PWA `adimplan-pwa-v78`.

## [Fix: Report Bug]
- **Report Bug** no longer pretends an undelivered report was received or fabricates a tracking number. It prepares the message and asks the user to send it via WhatsApp or email.
- The download button on the My Data page states that the file contains only consent and request records. PWA `adimplan-pwa-v77`.

## [v2.8.0]
### Added
- **Coach-student messaging:** Coaches can message their assigned students, and students can message their institution's owners and coaches. Only the two parties can view the conversation in the app; messages cannot be edited or deleted. Failed messages are not shown as sent. New messages load on page open or via **Refresh** (no real-time notifications). `018_private_messages.sql` must be applied in production. PWA `adimplan-pwa-v61`.

## [v2.7.4]
### Fixed
- The server can be redeployed: `v25_routes` was blocking startup due to a missing `httpx` package. These unauthenticated endpoints are not mounted to the app for now.
- Removed the coach-student messaging, plan management, and export panel from pages. The panel was showing unsaved messages as sent and selected plans as active. PWA `adimplan-pwa-v60`.
- CI now also verifies that the server starts with production packages only.

## [v2.5.0]
### Added
- **Coach-Student Messaging:** Added RLS-backed messaging infrastructure (`012_coach_student_messages.sql`) and `backend/v25_routes.py` endpoints.
- **Subscription & Plan Management Screen:** Added plan and subscription management UI.
- **Automated Excel/CSV & PDF Export:** Added automated export of reports and data to Excel/CSV and PDF.

## [v2.7.3]
### Fixed
- On narrow phone screens, the "Start Free" button at the top of the homepage is no longer clipped on the right; it stays on a single line. On screens narrower than 480 pixels, the "AKADEMİ" subtitle is hidden. PWA `adimplan-pwa-v53`.

## [v2.7.2]
### Fixed
- Fixed visible `meta name="description"` text on the homepage and malformed closing tags on admin pages. Removed the broken `admin-enterprise.js` link in `admin.html` (the file was already failing to load due to this error and contained placeholder records).
- Super Admin no longer displays placeholder subscribers and revenue; sample entries written to the browser by older versions are cleared.
- Added a "Sample data" notice to the main app and a "representative" note to homepage images. PWA `adimplan-pwa-v52`.

## [v2.7.1]
### Fixed
- The weekly parent report dispatch endpoint no longer reports "dispatched" without sending anything; it returns `not_implemented` and logs a warning in the scheduled job. Automated dispatch is not yet available.
- The "Suggest AI Plan" button was never reaching the server (missing URL, session credentials, and fields). Renamed to **Plan Draft**: the coach enters topics and duration; it indicates that it is a preset template and whether it was generated on the server or in the browser. API URL is in `config.js`. PWA `adimplan-pwa-v51`.

## [v2.7.0]
### Added
- **In-app notifications:** Pending new tasks and new mock exam net scores are counted at the top of the student panel, badged as "New" in the list, and dismissed with "Got it". Seen state is stored only in that browser. Not a push or email notification. No database changes. PWA `adimplan-pwa-v50`.

## [v2.6.0]
### Added
- **Weekly Parent Summary:** The report list in the coach panel now also includes actual task completion counts (due within the last 7 days) and this week's mock exam net scores (latest per exam type). Reports also open for students without an account. No database changes. PWA `adimplan-pwa-v49`.
### Fixed
- For students with no question or focus records, "0 questions" is no longer shown; the field is omitted.

## [v2.5.0]
### Added
- **Real mock exam net scores:** Coaches can enter and delete TYT, AYT, LGS, or other mock exam net scores in the "Mock Exam Net Scores" section; students view per-type lists, changes, and charts in "My Mock Exam Net Scores". Requires `017_exam_attempts_students.sql`.
- Shared code for task and exam sections is in `live-common.js`. PWA `adimplan-pwa-v45`.
### Security
- The exam table also accepts students without an account (linked to the `students` record). Only necessary permissions are granted; students have read-only access to their own net scores. Added text, type, net score, and date constraints.

## [v2.4.0]
### Added
- **Real tasks:** Coaches assign and delete tasks from "Student Tasks" in the coach panel; students view and complete them in "My Coach's Tasks". Requires `016_study_task_grants.sql`.
- After sign-in, institution-linked students are directed to the student panel, while coaches and institution owners go to the coach panel. Both panels include links to the main app and "My Data".
### Fixed
- "Log Out" in the coach panel now signs out of the session; added a log out button to the student panel. PWA `adimplan-pwa-v44`.
### Security
- Only required column permissions are granted on the tasks table; the assigner is set on the server, and text lengths are constrained.

## [v2.3.2]
### Security
- Plan suggestion, parent report summary, and session log endpoints now verify the access token with Supabase and require coach or institution owner membership. Previously any string was accepted.
- `SUPABASE_SERVICE_ROLE_KEY` is not used for session logs; requests are made with the user's own session. In-memory records are isolated per user.
- Invite creation is restricted to the relevant institution's coach or owner; public invite lookup does not return internal IDs and rejects expired invites.
- Unsigned payment webhooks are not stored.
### Fixed
- Removed the non-functional "Generate Student Invite Link" box, meeting-time-independent reminder, and login invite banner; the coach panel now links to `davet.html`. PWA `adimplan-pwa-v43`.

## [v2.3.1]
### Fixed
- Coach panel: removed placeholder notification list, non-functional reminder setting, "Create Now" button generating drafts with hardcoded names/dates, and bulk message button that reported "delivered" without sending.
- The "Send" button on weekly report screens was renamed to "Mark as sent"; these screens do not send messages.
- Student panel: net score line chart now displays all mock exams and no longer caps net scores above 100.
- Main app parent report: removed "Weekly" label and hardcoded institution name; mood is shown only if selected.
- Fixed malformed `</html>` text appearing at the bottom of the login page. PWA `adimplan-pwa-v42`.

## [v2.3.0]
### Added & Improved
- **Subscription Quota, Webhook, AI Exam Commentary, and Invite API (PR #72):** Added `011_billing_invites_attendance.sql` migration and `public.is_tenant_staff` RLS tests, plus `backend/v23_routes.py` endpoints for subscription quota, exam lock, HMAC billing webhook, AI exam commentary, and invite tokens.
- **Enterprise CSV/Attendance, Coach Invite/Notification, and PWA v41 (PR #73):** Added bulk CSV import and attendance via `frontend/admin-enterprise.js`, invite link, 30-min Notification API reminder, and `?invite=` onboarding via `frontend/coach-reminders-invites.js`, along with `adimplan-pwa-v41` service worker update.

## [v2.2.0]
### Added & Improved
- **Parent Email Sender (PR #67):** Added email delivery for weekly approved parent reports.
- **Homepage Visual Fixes (PR #68):** Improved homepage layout and visual consistency.
- **Super Admin Full-Text CMS (PR #69):** Added full-text content management system (CMS) support to the Super Admin panel.
- **Supabase Cloud CMS (PR #70):** Added `010_site_settings_cms.sql` migration, `cms-cloud.js` integration, and `adimplan-pwa-v40` service worker update.
- **Permissions/Persistence and Sunday 15:00 Cron (PR #71):** Added `v17_routes.py` permission/persistence improvements, `get_system_capabilities()` compatibility, and `weekly-parent-reports.yml` workflow running every Sunday at 12:00 UTC (15:00 TR).

## [v2.1.1]
### Security & Infrastructure
- **CodeQL Security Fixes (PR #55):** Resolved CodeQL #1 and #5 security alerts and upgraded workflow to `CodeQL Action v4`.
- **Routing and Documentation (PR #55):** Added `/reset-password` rewrite rule and aligned `README.md`.
- **Database Migration:** Renamed `supabase/migrations/006_full_panels_rls.sql` to `009_full_panels_rls.sql` to resolve duplicate `006_` prefix conflict.
- **Docker Compose:** Added optional `.env` loading and `SUPABASE_URL`/`SUPABASE_ANON_KEY` environment variables to the `backend` service; defined `frontend/` static preview service (`python:3.11-slim`) on port `8080`.

## [v2.9.0]
### Changed
- Tailwind is no longer compiled in the browser from CDN; per-page precompiled `frontend/tw-*.css` files are used instead (`tools/tailwind`, CI checks freshness). Service worker cache updated to `adimplan-pwa-v38`.

## [v2.8.1]
### Fixed
- Removed or corrected unverified or inaccurate privacy and security statements on the site (KVKK compliance, deletion within 30 days including backups, not writing sensitive data to browser storage, performance cookies). Texts have not undergone legal review. Service worker cache updated to `adimplan-pwa-v37`.

## [v2.8.0]
### Added
- Server-side consent logging and access, rectification, and deletion requests via `verilerim.html`; "Data Requests" tab in Super Admin (`015_kvkk_records.sql`, must be applied manually). Service worker cache updated to `adimplan-pwa-v36`.

## [v2.7.0]
### Security
- Cloud backup is restricted to signed-in, institution-linked coaches and institution owners; each backup belongs to the creating account, with up to 5 keys per account (`014_workspace_snapshot_owners.sql`, must be applied manually). Service worker cache updated to `adimplan-pwa-v35`.

## [v2.6.0]
### Fixed
- Parent report no longer fills missing fields with sample values; fields without data are hidden. Reports opened without parameters are marked as "SAMPLE REPORT".
- Removed the "Generate Parent Report" button in the coach panel that generated reports with hardcoded numbers.
### Added
- Question and Pomodoro records from the database for the last 7 days in the coach panel, and parent reports generated from them.
- "Sample data" notice on coach, student, and schedule screens. Service worker cache updated to `adimplan-pwa-v34`.

## [v2.5.1]
### Fixed
- Pomodoro and question logs in student quick tools no longer disappear on page refresh; they are written to the database and queued in the browser if delivery fails (`013_student_log_grants.sql`, must be applied manually). Service worker cache updated to `adimplan-pwa-v33`.

## [v2.5.0]
### Security
- Students can no longer view each other's membership and profile records (`012_member_privacy.sql`, must be applied manually).
- For users with a membership record, the panel role comes from the membership rather than the registration form. Service worker cache updated to `adimplan-pwa-v32`.
- Institution and student isolation test (`tests/rls`) added to CI.

## [v2.4.1]
### Fixed
- The "Tutoring Center Institution" role no longer appears as "Individual Coach". Unlinked tutoring center accounts are redirected to the institution application page on sign-in.
- Service worker cache updated to `adimplan-pwa-v31`.

## [v2.4.0]
### Added
- **Coach and Student Invitations:** `davet.html` and `011_invitations.sql`. Database update must be applied manually. Service worker cache updated to `adimplan-pwa-v30`.

## [v2.3.0]
### Added
- **Approved Institution Application:** `kurum-basvuru.html`, approval screen in the Super Admin panel, and `010_organization_requests.sql`. Database update must be applied manually. Service worker cache updated to `adimplan-pwa-v29`.

## [v2.2.3]
### Fixed
- **Login and Registration Alerts:** Supabase errors for login, registration, and password reset requests are now displayed in Turkish. Service worker cache updated to `adimplan-pwa-v28`.

## [v2.2.2]
### Fixed
- **Password Update Alerts:** Password update errors are now displayed in Turkish. Service worker cache updated to `adimplan-pwa-v27`.

## [v2.2.1]
### Fixed
- **Student Panel Layout:** Restored the misplaced `<main>` tag at the end of the file; content is now inside the main area. The quick toolbar can be collapsed and no longer covers content at the bottom of the page. Service worker cache updated to `adimplan-pwa-v26`.

## [v2.2.0]
### Added
- **Sign in with Google:** Added "Continue with Google" button to the login page. Role selection and KVKK consent are required on first sign-in. The button is visible only when the Google provider is enabled in Supabase. Setup: `supabase/GOOGLE_LOGIN_SETUP.md`. Service worker cache updated to `adimplan-pwa-v25`.

## [v2.1.1]
### Fixed
- **Parent Email:** Added `User-Agent` header to Resend requests (requests without a header are rejected with 403 / 1010). Empty `RESEND_FROM_EMAIL` now falls back to the default sender.
- **Password Reset:** Removed the secondary (`prompt`) reset flow on the login page; `login.html` and `auth-callback.js` now use a single Supabase client.
- **Email Setup:** Added `supabase/EMAIL_SETUP.md` (redirect URLs and custom SMTP). Service worker cache updated to `adimplan-pwa-v24`.

## [v2.1.0]
### Added & Improved
- **Animations and SVG Illustrations (PR #45):** Added smooth animations and custom SVG illustrations for the homepage and product sections.
- **FAQ Section (PR #46):** Updated the Frequently Asked Questions section with 12 comprehensive Q&As.
- **3D Perspective Layered Visual Showcases (PR #47):** Added 3D perspective layered visual showcases highlighting product interfaces.
- **SEO, Open Graph, and Sitemap:** Added Turkish SEO meta description, canonical link, and Open Graph / Twitter Card tags for `frontend/index.html`; updated `frontend/sitemap.xml` with all v2 pages and date `2026-11-27`.

## [v2.0.0]
### Added & Improved
- **Interactive Optical Reader:** Added interactive optical bubble grid, CSV bulk import/export, automatic Correct/Wrong/Blank + net score analysis, and parent report shortcut via `frontend/optical-reader.html`.
- **PWA Update:** Updated service worker cache version to `adimplan-pwa-v23`.
- **Playwright E2E Tests:** Added `test_optical_reader_loads_and_scores` E2E test.

## [v1.9.0]
### Added & Improved
- **Shareable Weekly Parent Report:** Added shareable weekly parent report page via URL parameters with `parent-report.html`.
- **Coach Panel One-Click Report Link:** Added **Open Shareable Report** link generated with `URLSearchParams` to the **Generate Parent Report** modal in `frontend/coach-live-hooks.js`.
- **PWA Update:** Updated service worker cache version to `adimplan-pwa-v22`.
- **Playwright E2E Tests:** Added new E2E tests for `parent-report.html` and the coach modal report link.

## [v1.8.1]
### Added & Improved
- **Email Verification and Auth Redirect:** Added `emailRedirectTo`, PKCE (`code`), and OTP (`token_hash`) verification flows.
- **Password Reset Modal:** Added in-page password reset modal and error/info alert banner support via `auth-callback.js`.
- **Vercel Auth Rewrite Rules:** Added auth callback redirect/rewrite rules to `vercel.json` configuration.
- **PWA Update:** Updated service worker cache version to `adimplan-pwa-v21`.
- **Playwright E2E Tests:** Added `auth-callback` PKCE redirect and error alert E2E tests to `tests/test_frontend_e2e.py`.

## [v1.8.0]
### Added & Improved
- **Live Sync and Hooks:** Added `supabase-sync.js`, `coach-live-hooks.js`, and `student-live-hooks.js` integrations.
- **PWA Update:** Updated service worker cache version to `adimplan-pwa-v20`.
- **New Read and Capabilities Endpoints:** Added new API read and capabilities endpoints.

## [v1.7.0]
### Added & Improved
- **New Frontend Panel and Routes:** Added new frontend panel UI and `v17_routes.py` API routes.
- **Database Migration:** Added `006_full_panels_rls.sql` full-panel RLS database migration.
- **Docker Compose Setup:** Added `docker-compose.yml` configuration for local development and execution.

## [v1.6.0]
### Added & Improved
- **New Pages and PWA Caching:** Added `program.html`, `student.html`, `coach-panel.html`, and `pricing.html` pages; updated `index.html` navigation links and added them to the `frontend/sw.js` cache list.
- **Playwright E2E Tests:** Added new Playwright E2E tests for new pages and user flows.
- **Authentication and Security Improvements:** Improved authentication flows; applied CodeQL static analysis and Dependabot dependency security improvements.

## [v1.5.0]
### Added & Improved
- **Authentication and Role-Based Authorization (PR #2):** Added real login authentication, role-based access controls, and `005_role_based_access.sql` database migration.
- **Dependency Pinning, Redis, and CI/E2E Updates (PR #3):** Pinned production dependencies and separated development dependencies into `requirements-dev.txt`; added optional Redis-based rate limiting and caching support; added Playwright E2E tests, CI Node 24 update, and `README.md` documentation update.
- **Docker Security Hardening:** Added non-root `appuser` (`USER appuser`) and a Python-based `HEALTHCHECK` directive verifying the `/health` endpoint to `backend/Dockerfile`.

## [v1.4.0]
### Added
- **Cross-Day Drag-and-Drop Weekly Calendar:** Made each day column in the 7-day `.week-grid` table on `frontend/app.html` (`#tab-0`) a drag-and-drop target (`ondragover`, `ondrop`); made task cards draggable (`draggable="true"`) and clickable to mark completed, with day changes saved immediately to `localStorage`.
- **Playwright E2E Coverage:** Added `test_weekly_grid_view_toggle` to `tests/test_frontend_e2e.py` to verify visibility of the 7-column grid with `#btnViewGrid` and zero horizontal overflow on a `390px` mobile viewport (17/17 E2E).

## [v1.3.0]
### Added
- **7-Day Weekly Grid View:** Added a 7-column Monday-to-Sunday `.week-grid` weekly schedule table in `frontend/app.html` with `#btnViewGrid` / `#btnViewList` toggle.
- **Web Audio Pomodoro Chime:** Added a Web Audio API notification chime when the Pomodoro timer completes.

## [v1.2.0]
### Added
- **Corporate Branding & Favicon:** Created `frontend/favicon.svg` (İvme Akademi indigo `#4f46e5` → `#6366f1` badge and white `İA` logo); added to `index.html`, `login.html`, `app.html`, and `admin.html`.
- **Security and Transparency Documentation:** Added `SECURITY.md` (KVKK contact email, PostgreSQL RLS isolation, rate limiting, 30-min session lock, security headers) and `CHANGELOG.md`.
- **Vercel & Security Headers:** Configured `cleanUrls` and HTTP security headers in `vercel.json`.
- **End-to-End Tests (E2E):** Added `frontend-e2e` job running 16/16 Playwright scenarios to the GitHub Actions CI workflow.

## [v1.1.0]
### Added
- **Multi-Tenant & RLS Infrastructure:** Completed tenant isolation and database migrations (including `daily_mood_logs`) on Supabase/PostgreSQL.
- **Billing and Parent Notifications:** Added `/api/billing/quote` and `/api/notify/parent-email` endpoints along with comprehensive backend tests.
- **UI Improvements:** Modernized typography and admin panel for `login.html`, `app.html`, and `admin.html`.

## [v1.0.0]
### Added
- **Initial Release (MVP):** Launched FastAPI-based analytics and coaching backend service, student tracking UI, invitation/registration flow, and basic CI (`test`) workflow.
