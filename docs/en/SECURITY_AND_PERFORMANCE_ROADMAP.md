# Security and Performance Roadmap

Last reviewed: December 9, 2026 (Supabase advisor reports + code scan). No critical vulnerabilities found.

## Completed
- Wrapped `auth.uid()` / `auth.role()` calls inside `(select ...)` in RLS policies (`037_rls_initplan_policies.sql`, 26 policies). Policy semantics did not change.

- Dependabot is enabled; dependency updates arrive as PRs (Python 3.13 and package versions updated via #297–#303).

- Added indexes to 53 foreign keys and granted read access on `exam_catalog` (`038_fk_indexes_and_exam_catalog_grant.sql`).

- Added invitation preview (`039`), institution announcements (`040`), parent e-mail consent (`041`) and the weekly parent summary (`042`), all applied to the live database. They are written only through functions (no direct table writes) and covered by RLS tests (835 checks).

## Action Items (via Dashboard)
1. Enable leaked password protection in Supabase → Authentication. **This option requires a Pro plan; it will be enabled once upgraded to Pro.** Until then, minimum password length can be increased to 10–12 characters in Authentication settings.
2. ~~Enable Dependabot alerts and security updates in GitHub → Settings → Code security.~~ **Done** (Dependabot update PRs have started arriving).
3. Ensure "Confirm email" is enabled in Supabase → Authentication (required for parent linking).

## Up Next (Requires Separate Review)
- **Multiple permissive policies (186 warnings):** especially `book_progress`, `daily_mood_logs`, `mistake_vault`, `pomodoro_sessions`, `daily_question_logs`, `study_tasks`. Multiple policies for the same table/action are evaluated per row. Because combining policies can alter access semantics, each table must be tested individually (RLS tests safeguard this).
- **Unused indexes (16):** should be re-evaluated after real traffic is generated, not deleted now.

## Content Security Policy (CSP)
The policy in `vercel.json` is currently in report-only mode and allows `unsafe-inline` / `unsafe-eval`; it does not block anything. Transition plan to enforced mode:
1. Move inline `<script>` and `onclick=` usages in pages to external files (present on most pages, significant effort).
2. Identify libraries using `unsafe-eval` (no Tailwind CDN; compiled CSS is used).
3. First monitor the tightened policy with `Content-Security-Policy-Report-Only` for a while, then enforce it as `Content-Security-Policy`. Rushing carries a high risk of breaking the site; proceed in small steps.

## Intentionally Left As-Is
- `parent_*_view` views are marked as "security definer"; their definitions only return the linked parent's student and `security_barrier` is enabled. By design.
- Most of the 32 `security definer` functions callable by authenticated users are intentional (accepting invitations, data requests, etc.); they contain their own authorization checks.
