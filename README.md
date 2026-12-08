# Rhinebeck Central School District — Redesigned Website

A static-first, WCAG 2.2 AA / ADA Title II and NY Education Law § 2-d compliant website for the **Rhinebeck Central School District** (Rhinebeck, NY), ready for **GitHub Pages** (`Deploy from a branch` → `main` / `/ (root)`).

## Highlights

- **Authentic Photography & Verified District Content**: Uses only authentic campus, Board of Education, and What's New photography downloaded from `rhinebeckcsd.org` and its school subdomains — zero AI-generated photos.
- **High-Res Vectorized Hawk Emblems**: Cleanly vectorized from the official Rhinebeck Athletics Hawk PNG (`potrace`) into:
  - `assets/img/hawk-seal.svg` — circular Royal Purple (`#4C2A79`), Deep Eggplant (`#271640`), and Hawk Gold (`#F3D03E`) district seal for header, footer, and governance.
  - `assets/img/hawk-standalone.svg` — standalone Hawk emblem for school spirit and athletics.
- **Hybrid CMS (SchoolMessenger Presence Module Parity)** backed by `content/*.json` (`alert.json`, `news.json`, `events.json`, `schools.json`, `board.json`, `directory.json`, `portals.json`):
  - **No-Login Staff CMS Studio (`cms-studio.html`)**: Tailored for Superintendent Albert Cousins IV (1-click Snow Day/Delay presets), Director of Technology Greg Arent (zero-PII & ADA audit, JSON export), and building/district office staff (guided forms + live browser preview across all pages).
  - **Production Git-Backed CMS (`admin/index.html` + `admin/config.yml`)**: Open-source **Sveltia CMS** (Decap-compatible) pointed at `elliottmalkin/rhinebeckcsd` (`main`).
- **Civic & Compliance Features**:
  - NY Education Law § 2-d zero-PII static architecture (0 cookies, 0 analytics trackers).
  - ADA Title II / WCAG 2.2 AA controls (text size scaling, high-contrast mode, skip link, keyboard focus rings, global instant search).
  - RFC 5545 `.ics` calendar exports on Home, Families, Board, and School pages.
  - Interactive **Who Do I Contact?** communication router (`families.html#contact-router`).
  - Interactive **NY FOIL Request & Appeal Letter Builder** (`community.html#foil-builder`) pre-addressed to Records Access Officer **Ms. Whitney Druker** and Appeals Officer **Mr. Albert Cousins IV**.
  - **IT & SchoolMessenger Presence Migration Blueprint** (`migration-guide.html`).

## GitHub Pages Deployment

1. Repository **Settings → Pages**
2. **Source**: `Deploy from a branch`
3. **Branch**: `main` / `/ (root)`
4. All asset, navigation, and `content/*.json` paths are relative so the site works seamlessly at both `/rhinebeckcsd/` and a custom domain (`www.rhinebeckcsd.org`).