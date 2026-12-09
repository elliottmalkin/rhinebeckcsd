# Rhinebeck Central School District — Redesigned Website

A static-first, WCAG 2.2 AA / ADA Title II and NY Education Law § 2-d compliant website for the **Rhinebeck Central School District** (Rhinebeck, NY), deployed on **GitHub Pages** (`Deploy from a branch` → `main` / `/ (root)`).

## Public Information Architecture (Economy of Information)

Designed around a clean **6-hub navigation** with progressive disclosure (segmented tabs, filterable indexes, and scannable accordions) so every live district resource is accounted for without cluttered pages:

- **`index.html` (Homepage)** — Focused strictly on essential district signals: campus hero, 6 quick portals, our three schools, top 3 *What's New* stories, next 4 calendar dates (`.ics`), and a compact 2026–2027 goals & votes snapshot.
- **`district.html` (District & Departments)** — Verbatim Mission & Vision (*"Create. Connect. Contribute."*), filterable 10-department directory (Curriculum, Special Ed/PPS, ENL/Temporary Housing, Athletics/Arts/Speech, Central Registration, Transportation/First Student, Food Services, Office of Technology/SDPC, Facilities/Business, HR), district committees (CDEP, Wellness, Arts in Education), and Quarterly Newsletters archive.
- **`schools/cls.html`, `schools/bms.html`, `schools/rhs.html`** — 3-tab school hubs covering Overview & Quick Links, Pre-K Lottery & CLS Health Office / K–5 Curriculum, BMS *Bridges* Newsletter / 2026–27 Supply Lists / Clubs, RHS Regular & 2-Hour Delay Bell Schedules / Program of Studies / Guidance Office / *Rhinebeck Reality* / Hawks Athletics & SAAC, plus school-filtered calendars (`.ics`) and news.
- **`families.html`** — Verified parent/student portals, interactive **"Who Do I Contact?"** router, filterable district & campus calendar (`.ics` + Google Calendars), Summer Mailing, Online Pre-Registration, SchoolMessenger & Canvas parent guides.
- **`board.html`** — Official 2026–2027 Board photo, roster, 2nd & 4th Tuesday schedule, BoardDocs & livestream, October 2026 Capital Project official vote tallies & archive links, May 2026 Budget & archive, standing committees, and prospective member resources.
- **`community.html`** — Info-Tax Online school tax payment, 2024 Water Test Results PDFs, District Partners (PTSO, RSF, Alumni, Dutchess BOCES), Peachjar, Employment, *Welcome to Rhinebeck*, and client-side **NY FOIL Request & Appeal Letter Builder**.
- **`staff.html`** — Verified faculty portals (ClassLink, SchoolTool, Canvas, Microsoft 365 Email, NWEA, My Learning Plan, Frontline Absence Management / AESOP, My School Building), searchable Administration & Office Directory, building teacher directory links, and mandatory annual compliance training.
- **`compliance.html`** — Searchable/filterable **15-item Policy, Plan & Annual Notification Library** (2026–27 SAVE Safety Plan, Code of Conduct, Personal Electronic Device Policy, Parents' Bill of Rights, SDPC Vendor Registry, FERPA, DASA, Title IX/Sexual Harassment, Ed Law § 3201-b, McKinney-Vento, ESSA, AHERA Facilities, APPR/CDEP/ARP), live Zero-PII audit, and WCAG 2.2 AA display controls.

## Private CMS Backdoor (Unlinked from Public Site)

No public page, header, footer, portal list, or search index links to the CMS. All management routes carry `<meta name="robots" content="noindex, nofollow" />` and use a separate utilitarian admin console UI (`assets/css/admin-console.css`):

- **`/admin/` (`admin/index.html` + `admin/config.yml`)** — Production Git-backed **Sveltia CMS** (GitHub OAuth required to commit to `elliottmalkin/rhinebeckcsd` `main`).
- **`/cms-studio.html`** — Private Site Management Console for local draft preview (1-click Snow Day/Delay presets, Newsroom, Calendar `.ics`, Directory, Resources, ADA/Ed Law § 2-d check, and JSON export).
- **`/migration-guide.html`** — Private IT & SchoolMessenger Presence cutover runbook (including Cloudflare Access / Microsoft 365 Entra SSO gating guidance for production).