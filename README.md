# Rhinebeck Central School District — Website Redesign

A static-first, WCAG 2.2 AA / ADA Title II and NY Education Law § 2-d compliant website for the **Rhinebeck Central School District** (Rhinebeck, NY), built for **GitHub Pages** (`Deploy from a branch` → `main` / `/ (root)`).

## Information Architecture (26 Focused Public Pages)

Built from scratch around **economy of information, low text density, and single-purpose subpages** so every piece of live district content lives once in a clear directory hierarchy with zero repetition:

- **Homepage (`index.html`)** — Calm editorial front door: authentic RHS campus hero (`Create. Connect. Contribute.`), 5 essential quick portals, our three schools, top 3 *What's New* stories, next 4 calendar dates (`.ics`), and 4 key district links.
- **Schools (`/schools/`)**
  - `schools/cls.html`, `schools/cls-prek.html`, `schools/cls-health.html` — Chancellor Livingston Elementary (Pre-K–5), Universal Pre-K Program & late-May Lottery, CLS Health Office nurses/NYS forms & K–5 Curriculum/Library/PE.
  - `schools/bms.html`, `schools/bms-student-life.html` — Bulkeley Middle School (Grades 6–8), *Bridges* Monthly Newsletter, 2026–27 Grade 6–8 Supply Lists & Summer Reading, BMS Clubs & Activity Catalog, Counseling/Health/Library.
  - `schools/rhs.html`, `schools/rhs-guidance.html` — Rhinebeck High School (Grades 9–12), Regular & 2-Hour Delay Bell Schedules, Attendance/Free Period Forms, Guidance Office & Program of Studies, *Rhinebeck Reality*, Gale Library, and Hawks Athletics & SAAC.
- **Families (`/families/`)**
  - `families/index.html` — Parent & student portals (SchoolTool, Canvas, ClassLink, MySchoolBucks, Naviance, Athletics, Peachjar).
  - `families/calendar.html` — Filterable district & campus calendar with `.ics` export + official Google Calendars.
  - `families/registration.html` — Central Registration (Online Pre-Registration, Coverage Map), Transportation (First Student, Private/Parochial form), and Food Services (MySchoolBucks, Lunch Menus).
  - `families/contact.html` — Interactive **"Who Do I Contact?"** communication router and building phone numbers.
  - `families/guides.html` — 2026–27 Summer Mailing, SchoolMessenger App, Canvas Guide, and District Forms.
- **District (`/district/`)**
  - `district/index.html` — Verbatim Mission & Vision (*"Create. Connect. Contribute."*).
  - `district/departments.html` — Filterable 10-department directory (Curriculum, Special Ed/PPS, ENL, Technology/SDPC, Facilities, HR, Speech, Performing Arts, Registration, Transportation, Food Services).
  - `district/directory.html` — Searchable Central & Building Administration Directory + CLS/BMS/RHS teacher directory links.
  - `district/committees.html` — CDEP (3 teams), Wellness, Arts in Education, Strategic Plan, and Quarterly Newsletter PDFs.
  - `district/policies.html` — Filterable 15-document Policy, Plan & Annual Notification Library (SAVE Safety Plan, Code of Conduct, Electronic Devices, Parents' Bill of Rights, SDPC Registry, FERPA, DASA, Title IX, McKinney-Vento, ESSA, AHERA), live Zero-PII check, and ADA/WCAG 2.2 AA accessibility statement.
- **Board of Education (`/board/`)**
  - `board/index.html` — Official 2026–2027 Board photo, trustees roster, 2nd & 4th Tuesday schedule, BoardDocs & livestream.
  - `board/capital-project.html` — October 20, 2026 Capital Project official vote tallies, campus scope, FAQs & Tax Calculator.
  - `board/budget.html` — May 2026 Budget official vote results, trustee election, and Budget Archive.
  - `board/goals.html` — 2026–2027 District Goals, standing Board committees, and prospective member resources.
- **Community (`/community/`)**
  - `community/index.html` — *Welcome to Rhinebeck*, District Partners (PTSO, RSF, Alumni, Dutchess BOCES), Peachjar, and Employment.
  - `community/taxes-water.html` — Info-Tax Online school tax payments, legal notice, and 2024 RHS/BMS & CLS Water Test PDFs.
  - `community/foil.html` — Client-side **NY FOIL Request & Appeal Letter Builder** (Records Access Officer Ms. Whitney Druker; Appeals Officer Mr. Albert Cousins IV).
- **Staff (`/staff/`)**
  - `staff/index.html` — Verified faculty portals (ClassLink, SchoolTool, Canvas, Microsoft 365 Email, NWEA, MyLearningPlan, Frontline AESOP, My School Building) and mandatory annual compliance training.

## Private CMS Backdoor (Completely Unlinked from Public Site)

No public page, header, footer, portal list, or global search index links to the CMS. All management routes carry `<meta name="robots" content="noindex, nofollow" />` and use a separate dark-slate utilitarian admin console (`assets/css/admin-console.css`):

- **`/admin/` (`admin/index.html` + `admin/config.yml`)** — Production Git-backed **Sveltia CMS** (GitHub OAuth required to commit to `elliottmalkin/rhinebeckcsd` `main`).
- **`/cms-studio.html`** — Private Site Management Console for local draft preview (1-click Snow Day/Delay presets, Newsroom, Calendar `.ics`, Directory, Resources, ADA/Ed Law § 2-d check, and JSON export).
- **`/migration-guide.html`** — Private IT & SchoolMessenger Presence cutover runbook (including Cloudflare Access / Microsoft 365 Entra SSO gating guidance).