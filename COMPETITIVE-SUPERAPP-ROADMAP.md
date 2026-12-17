# Pocket Resolve — competitive super-app vision
## Product direction
Build a trustworthy financial super app for households and businesses,
combining financial recovery, intelligent budgeting, money management,
financial education and carefully reviewed growth opportunities. One account
for the storage-friendly phone edition and full web experience. The ambition
is category leadership, not an unverified claim to be the first or best.

Owner priorities: benchmark useful competing features, build original and
distinct workflows, aim for greater breadth and practical value, support both
personal and business budget needs, and calculate or estimate tax categories
including state and property taxes where appropriate. $0 development spend
until passive income or explicit approval. No release claims without evidence.

## Competitive benchmark (December 2026)
- Rocket Money: recurring charges, budget, bill negotiation and savings.
- Monarch: financial accounts, net worth, recurring bills, budgets and goals.
- Cleo: conversational AI coaching, savings and regulated credit/advance offerings.
- Empower: retirement, investments, net worth and budgeting.
- SoFi: connected financial accounts, debt, credit, spending and investments.
- Origin: AI planning, subscription management, budgets, investments and net worth.
Sources: https://www.rocketmoney.com/faq
https://www.monarch.com/about
https://apps.apple.com/us/app/cleo-ai-cash-advance-budget/id1447274646
https://www.empower.com/tools
https://support.sofi.com/hc/en-us/articles/360039736392-What-is-SoFi-Relay
https://useorigin.com/
The presence of a competitor feature is not permission to copy its assets,
interface, code, branding, regulated service, or unsupported claim.

## Prioritized build
1. Reliability and trust: authentic account identity, account-scoped app/web
   sync, storage management, backup, recovery, retention/export/deletion,
   consent, verified regional controls, independent testing.
2. Personal money: category budget, cash flow, goals, bills, renewal watchlist,
   receipts, net worth, debt repayment planning, opportunity alerts, financial
   health explanation and planning. Securely connected accounts only through
   reviewed authorized provider partnerships with transparent consent.
3. Recover and save: refund/price-drop/warranty/billing-dispute workflows,
   evidence organizer, deadlines, approved negotiation assistance, verified
   recovered amounts and actual savings. Never claim a refund or gain unless
   received or verified. Optional user-approved actions with clear review.
4. Small business mode: separate personal/business workspaces; cash flow and
   revenue/expense forecasts; category budgets, recurring operating expenses;
   invoice tracking; project/department budgets; profit and loss summary;
   cash reserve scenarios; invoice/receipt organization; exports for accountants;
   role-based owner/team access later. Begin with manual input/local calculations,
   then integrate the same reviewed sync data model and account separation.
5. Tax planning center: calculators and scenario estimates for federal,
   state/province/local income taxes, property taxes, sales/use taxes,
   payroll taxes and business estimated tax reserves where relevant and reviewed.
   Do not present unverified statutory rates. Each supported region must have
   dated authoritative sources, applicable tax year, currency, filing/entity
   assumptions, deductions/exemptions where reviewed, update workflow, limitations,
   and clear separation of estimates from payment obligations. For unsupported
   jurisdictions allow only transparent math using a verified user-entered rate,
   or block the tool. Professional review required for legal/tax advice, returns,
   filing, or regulated service. Do not use a single rate for all locations.
6. Personal AI companion: three original base character types (Liquid Glass,
   male, female), avatar personalization, appearance presets, adult visual age,
   name, personality, voice and background; privacy-conscious optional
   personalization, consent for data access, safe educational guidance,
   voice/video call feasibility. No unapproved financial actions or automatic
   sharing to AI vendors. Heavy media on-demand or full web.
7. Family and business collaboration: private accounts and role permissions.
   Share selected budgets only with consent. Data ownership, deletion and audit.
8. Growth tools: investment education, transparent calculators, retirement,
   savings goals, credit insights, and optional licensed partners for actual
   investment, lending, bank/payment or earned-wage services. No unauthorized
   handling of funds, promises of returns or advice requiring licensing.
9. Market expansion: country/state compliance, localized notices, legal and
   financial partners, reviewed translated documents, accessibility and security
   audit, App Store review. Only reviewed, eligible market/feature pairs enabled.

## Measure success
Track real customer outcomes: verified recovery, actual savings, continued
budget usage, retention, successful sync, reliability, user trust scores,
privacy requests fulfilled, incident rates and policy compliance. Avoid
unsubstantiated "world's best" or first-ever claims. A feature being present
in development is not evidence it is live, legally approved or effective.

## V75 current state
Full and Lite developer previews contain a staging-only five-dataset sync
client and candidate Supabase migration with default-deny readiness and
account permissions. Tested via simulated UI and protocol, not deployed to
live Postgres or published website; backend/real device verification pending.
Business budget/tax expansion is planned, not implemented as part of V75.


## V76: automation-first business preview (December 17, 2026)
- Added separate Business Center in Full and Lite: planned and recorded cash
  budgets, cash receipts and operating payments, debt/equipment and manually
  entered tax payments, extra reserve, cash movement, ending and unreserved
  cash, and automatic comparison as valid inputs change. No accrual P&L or
  statutory tax calculation. Explicit JSON download/reopen on either edition.
- Added fictional customer receipt generator from manually verified payment:
  business, receipt reference, date, goods/services, subtotal, entered tax,
  total and optional payment method; unencrypted text export. No payment
  processor, verification, tax invoice certification or electronic delivery.
- Use fictional data only; scenario and receipt fields clear on screen exit,
  workspace switch or pagehide. Neither data type is automatically persisted or
  synced; business account data/schema/privacy review remains a dependency.
- Automation priorities: automatic calculations and safe local updates first;
  consented account sync, recurring reminders, duplicate receipt detection,
  document recognition with review, transaction categorization with correction,
  forecast refresh, proposed budgets, deadline and bill alerts next; then
  partner-authorized payments, receipts from verified payment events, invoicing
  and approved communications only after applicable review. User-configurable
  controls, approval thresholds, activity log, revoke/pause, idempotency and
  error recovery are mandatory before consequential actions. Never present a
  generated receipt as payment verification; subscription receipts depend on
  platform billing and verified events. No real financial actions in preview.
- Both editions passed 53 simulated/unit/contract checks (including 15 new
  checks). Chromium executable failed to launch in the development environment;
  real browser rendering, iPhone QA, live deployment and sync are not verified.
