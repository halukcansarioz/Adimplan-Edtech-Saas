# Product discovery and growth plan

This plan turns the current product into testable assumptions. It does not
assume that the first customer segment has already been proven.

## First customer segment to test

Start with independent coaches who manage several students. Adimplan already
has coach, weekly plan, progress, parent report, and session workflows, so this
segment can test the product's main value without requiring a new product area.
Treat this as a two-week hypothesis, not a permanent positioning decision.

Compare it with one small-institution segment. Do not build institution-only
features until interviews show that institution buyers have a distinct,
repeated need and are willing to pay for it.

## Two-week discovery sprint

1. Invite five independent coaches and three small-institution decision makers
   to a 20-minute interview. The product owner must arrange these interviews;
   the repository cannot contact customers.
2. Ask each person to show how they currently prepare a weekly plan, follow
   student progress, and update parents. Ask what they tried before, what failed,
   and what they would pay to stop doing manually.
3. Let them try one workflow without coaching. Record where they pause, abandon,
   or ask for help.
4. Ask them to choose the one outcome they would pay to make reliable. Avoid
   asking whether they simply like the product.
5. Compare the two segments by repeated pain, successful unaided task
   completion, return intent, and willingness to pay. Pick one segment for the
   next release cycle.

Do not record student names, grades, contact details, or interview audio in
product metrics. Keep interview notes in an access-controlled workspace and
delete them when they are no longer needed.

## Product metrics

The app does not currently send a central product-usage event stream. Use these
definitions for a small, consent-aware manual pilot; do not treat browser-local
feedback or demo data as production analytics.

The numeric targets below are starting hypotheses, not established benchmarks.
Change them after the first interviews and pilot cohort.

| Metric | Definition | Initial target |
| --- | --- | --- |
| Coach activation | A coach adds a real student and assigns that student's first task within seven days | At least 60% of pilot coaches |
| First value | A student completes an assigned task or the coach records a real exam result | At least 70% of activated workspaces |
| Week-four retention | A coach completes one real coaching action during days 22–28 after activation | At least 40% of activated workspaces |
| Workflow completion | A coach can create a weekly plan and share a parent report without help | 4 of 5 interviewed coaches |
| Support burden | Repeated support issues per active workspace, grouped by issue type | Establish a baseline before setting a target |

Count workspaces, not students. Keep only weekly aggregate counts for the pilot.
Do not add third-party analytics or send student-level data until the product
has an approved privacy notice, consent flow, retention policy, and data owner.

## Release order

1. Fix misleading or incomplete flows and verify role/tenant isolation.
2. Run the coach activation workflow with the interview group.
3. Fix the most common blocker before adding new modules.
4. Repeat the sprint with parents or students only if interviews show that they
   are decision makers or the main source of lost activation.
5. Build usage analytics only after the pilot proves which metrics change a
   product decision.

## Current product boundaries

- Pricing requests on the public pricing page open a WhatsApp message. They do
  not create a saved request, checkout session, or subscription.
- Signed-in feedback is stored in the RLS-protected `product_feedback` table
  after migration `028_product_feedback.sql` is applied. Demo and unsigned
  feedback stays in that browser and is not delivered to the team.
- The separate “Hata Bildir” tool prepares a message for manual delivery.
- The backend has Sentry support through `SENTRY_DSN`; production must configure
  it and verify that an intentional test error appears in the project dashboard.
- The admin panel's learning analytics are student-level coaching data, not
  product adoption analytics. Do not reuse them as a product usage dashboard.
