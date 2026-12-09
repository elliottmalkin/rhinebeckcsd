/* ==========================================================================
   Rhinebeck Central School District — Clean Shared Shell (From Scratch)
   Single-bar navigation | Zero utility-bar clutter | Zero public CMS links
   ========================================================================== */

(function () {
  'use strict';

  const PREVIEW_PREFIX = 'rcsd_cms_preview_';
  const FONT_KEY = 'rcsd_a11y_font';
  const CONTRAST_KEY = 'rcsd_a11y_contrast';
  const VER = '20261209v27';

  const CHEVRON_SVG = `<svg class="nav-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 6L8 10.5L12.5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SEARCH_SVG = `<svg class="search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.8" stroke="currentColor" stroke-width="2.1"/><path d="M10.8 10.8L14.2 14.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`;

  const base = document.body.dataset.base || '.';
  const section = document.body.dataset.section || 'home';

  function url(rel) {
    if (!rel) return '#';
    if (/^(https?:|mailto:|tel:|#)/i.test(rel)) return rel;
    const clean = rel.replace(/^\.?\//, '');
    return base === '.' ? clean : `${base}/${clean}`;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hasPreview() {
    return ['alert', 'news', 'events', 'directory'].some(
      (k) => localStorage.getItem(PREVIEW_PREFIX + k) !== null
    );
  }

  function clearPreview() {
    ['alert', 'news', 'events', 'directory'].forEach((k) =>
      localStorage.removeItem(PREVIEW_PREFIX + k)
    );
  }

  async function loadCollection(name) {
    const raw = localStorage.getItem(PREVIEW_PREFIX + name);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const res = await fetch(url(`content/${name}.json`), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} for content/${name}.json`);
    return res.json();
  }

  function applyA11y() {
    const f = localStorage.getItem(FONT_KEY) || 'normal';
    const c = localStorage.getItem(CONTRAST_KEY) || 'standard';
    document.documentElement.setAttribute('data-font-size', f);
    document.documentElement.setAttribute('data-contrast', c);
    document.querySelectorAll('[data-a11y-font]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.a11yFont === f))
    );
    document.querySelectorAll('[data-a11y-contrast]').forEach((b) =>
      b.setAttribute('aria-pressed', String(c === 'high'))
    );
  }

  /* RFC 5545 .ics export */
  function toICSDate(d, t) {
    return `${(d || '2026-12-08').replace(/-/g, '')}T${(t || '09:00').replace(/:/g, '').padEnd(4, '0')}00`;
  }
  function escICS(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }
  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 100);
  }
  function buildICS(events) {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rhinebeck Central School District//Calendar//EN',
      'X-WR-TIMEZONE:America/New_York'
    ];
    events.forEach((ev) => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${escICS(ev.id || ev.date)}@rhinebeckcsd.org`,
        `DTSTART;TZID=America/New_York:${toICSDate(ev.date, ev.startTime)}`,
        `DTEND;TZID=America/New_York:${toICSDate(ev.date, ev.endTime)}`,
        `SUMMARY:${escICS(ev.title)}`
      );
      if (ev.location) lines.push(`LOCATION:${escICS(ev.location)}`);
      if (ev.notes) lines.push(`DESCRIPTION:${escICS(ev.notes)}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }
  function downloadICS(ev) {
    triggerDownload(`${(ev.id || 'event').replace(/[^a-z0-9-_]/gi, '_')}.ics`, buildICS([ev]), 'text/calendar;charset=utf-8');
  }
  function downloadAllICS(events, filename) {
    triggerDownload(filename || 'rhinebeck-csd-calendar.ics', buildICS(events), 'text/calendar;charset=utf-8');
  }

  function renderShell() {
    const headerMount = document.getElementById('site-header-mount');
    if (headerMount) {
      headerMount.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>
        <div id="preview-mount"></div>
        <div id="alert-mount" role="region" aria-label="District announcements"></div>

        <header class="site-header">
          <div class="container header-inner">
            <a class="brand" href="${url('index.html')}" aria-label="Rhinebeck Central School District Home">
              <img src="${url('assets/img/hawk-seal.svg')}?v=${VER}" alt="Rhinebeck CSD Hawk Emblem" width="42" height="42" />
              <span class="brand-title"><span class="brand-full">Rhinebeck Central School District</span><span class="brand-short" aria-hidden="true">Rhinebeck CSD</span></span>
            </a>

            <div class="header-tools">
              <button type="button" class="icon-btn" id="open-search" aria-label="Search site">${SEARCH_SVG}<span class="search-label">Search</span></button>
              <div class="a11y-wrap" id="a11y-wrap">
                <button type="button" class="icon-btn" id="a11y-toggle" aria-expanded="false" aria-label="Display and accessibility options">Aa</button>
                <div class="a11y-popover" role="dialog" aria-label="Accessibility display settings">
                  <p class="a11y-popover-title">Text Size</p>
                  <div class="a11y-btn-row">
                    <button type="button" class="a11y-chip" data-a11y-font="normal">A</button>
                    <button type="button" class="a11y-chip" data-a11y-font="large">A+</button>
                    <button type="button" class="a11y-chip" data-a11y-font="xlarge">A++</button>
                  </div>
                  <p class="a11y-popover-title">Contrast</p>
                  <button type="button" class="a11y-chip" style="width:100%;" data-a11y-contrast="toggle">High Contrast Mode</button>
                </div>
              </div>
              <button type="button" class="icon-btn" id="mobile-toggle" aria-expanded="false" aria-controls="mobile-drawer">Menu</button>
            </div>
          </div>

          <nav class="mobile-ribbon" id="mobile-ribbon" aria-label="Primary navigation">
            <div class="container ribbon-inner">
              <button type="button" class="ribbon-item" data-ribbon-tray="schools" aria-expanded="false" aria-controls="mobile-ribbon-tray" ${section === 'schools' ? 'aria-current="page"' : ''}>Schools ${CHEVRON_SVG}</button>
              <a class="ribbon-item" href="${url('families/index.html')}" ${section === 'families' ? 'aria-current="page"' : ''}>Families</a>
              <a class="ribbon-item" href="${url('staff/index.html')}" ${section === 'staff' ? 'aria-current="page"' : ''}>Staff</a>
              <button type="button" class="ribbon-item" data-ribbon-tray="district" aria-expanded="false" aria-controls="mobile-ribbon-tray" ${section === 'district' || section === 'board' ? 'aria-current="page"' : ''}>District ${CHEVRON_SVG}</button>
              <a class="ribbon-item" href="${url('community/index.html')}" ${section === 'community' ? 'aria-current="page"' : ''}>Community</a>
            </div>
          </nav>
          <div class="mobile-ribbon-tray" id="mobile-ribbon-tray" hidden></div>
        </header>

        <div class="drawer-backdrop" id="mobile-drawer-bg" aria-hidden="true"></div>
        <aside class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Site navigation" aria-hidden="true">
          <div class="drawer-head">
            <a class="drawer-brand" href="${url('index.html')}">
              <img src="${url('assets/img/hawk-seal.svg')}?v=${VER}" alt="" aria-hidden="true" width="32" height="32" />
              <span>Rhinebeck CSD</span>
            </a>
            <button type="button" class="drawer-close" id="mobile-drawer-close" aria-label="Close menu">Close ✕</button>
          </div>

          <div class="drawer-body">
            <div class="drawer-col">
              <div class="drawer-group">
                <button type="button" class="drawer-row drawer-acc-btn" data-drawer-acc="schools" aria-expanded="true">
                  <span>Schools</span>
                  ${CHEVRON_SVG}
                </button>
                <div class="drawer-sub" id="drawer-acc-schools">
                  <div class="drawer-item">
                    <a class="drawer-link" href="${url('schools/cls.html')}">Chancellor Livingston <span class="drawer-meta">Pre-K–5</span></a>
                    <div class="drawer-nested">
                      <a href="${url('schools/cls-prek.html')}">Pre-K Program</a>
                      <a href="${url('schools/cls-health.html')}">Health &amp; Curriculum</a>
                    </div>
                  </div>
                  <div class="drawer-item">
                    <a class="drawer-link" href="${url('schools/bms.html')}">Bulkeley Middle <span class="drawer-meta">Grades 6–8</span></a>
                    <div class="drawer-nested">
                      <a href="${url('schools/bms-student-life.html')}">Student Life &amp; Supplies</a>
                    </div>
                  </div>
                  <div class="drawer-item">
                    <a class="drawer-link" href="${url('schools/rhs.html')}">Rhinebeck High <span class="drawer-meta">Grades 9–12</span></a>
                    <div class="drawer-nested">
                      <a href="${url('schools/rhs-guidance.html')}">Guidance &amp; Athletics</a>
                    </div>
                  </div>
                </div>
              </div>

              <div class="drawer-group">
                <button type="button" class="drawer-row drawer-acc-btn" data-drawer-acc="families" aria-expanded="true">
                  <span>Families</span>
                  ${CHEVRON_SVG}
                </button>
                <div class="drawer-sub" id="drawer-acc-families">
                  <a class="drawer-link" href="${url('families/index.html')}">Portals &amp; Daily Tools</a>
                  <a class="drawer-link" href="${url('families/calendar.html')}">Calendar &amp; Printable PDF</a>
                  <a class="drawer-link" href="${url('families/contact.html')}">Who Do I Contact?</a>
                  <a class="drawer-link" href="${url('families/registration.html')}">Registration, Buses &amp; Meals</a>
                  <a class="drawer-link" href="${url('families/guides.html')}">Parent Guides &amp; Forms</a>
                </div>
              </div>

              <div class="drawer-group">
                <button type="button" class="drawer-row drawer-acc-btn" data-drawer-acc="staff" aria-expanded="true">
                  <span>Staff</span>
                  ${CHEVRON_SVG}
                </button>
                <div class="drawer-sub" id="drawer-acc-staff">
                  <a class="drawer-link" href="${url('staff/index.html')}">Staff &amp; Faculty Portals<span class="drawer-desc">ClassLink · SchoolTool · Canvas · M365 · Frontline</span></a>
                </div>
              </div>
            </div>

            <div class="drawer-col">
              <div class="drawer-group">
                <button type="button" class="drawer-row drawer-acc-btn" data-drawer-acc="district" aria-expanded="true">
                  <span>District</span>
                  ${CHEVRON_SVG}
                </button>
                <div class="drawer-sub" id="drawer-acc-district">
                  <a class="drawer-link" href="${url('district/index.html')}">Mission &amp; Vision</a>
                  <div class="drawer-item">
                    <a class="drawer-link" href="${url('board/index.html')}">Board of Education</a>
                    <div class="drawer-nested">
                      <a href="${url('board/goals.html')}">District Goals</a>
                      <a href="${url('board/capital-project.html')}">Capital Project</a>
                      <a href="${url('board/budget.html')}">School Budget</a>
                    </div>
                  </div>
                  <a class="drawer-link" href="${url('district/departments.html')}">Departments</a>
                  <a class="drawer-link" href="${url('district/directory.html')}">Administration &amp; Staff Directory</a>
                  <a class="drawer-link" href="${url('district/committees.html')}">Committees &amp; Newsletters</a>
                  <a class="drawer-link" href="${url('district/policies.html')}">Policies, Ed Law § 2-d &amp; ADA</a>
                </div>
              </div>

              <div class="drawer-group">
                <button type="button" class="drawer-row drawer-acc-btn" data-drawer-acc="community" aria-expanded="true">
                  <span>Community</span>
                  ${CHEVRON_SVG}
                </button>
                <div class="drawer-sub" id="drawer-acc-community">
                  <a class="drawer-link" href="${url('community/index.html')}">Community &amp; District Partners</a>
                  <a class="drawer-link" href="${url('community/taxes-water.html')}">School Taxes &amp; Water Testing</a>
                  <a class="drawer-link" href="${url('community/foil.html')}">NY FOIL Requests</a>
                </div>
              </div>
            </div>
          </div>

          <div class="drawer-foot">
            <div class="drawer-foot-actions">
              <a class="btn btn-gold btn-sm" href="${url('families/calendar.html')}">School Calendar</a>
              <a class="btn btn-ghost-light btn-sm" href="${url('families/contact.html')}">Who to Contact</a>
            </div>
            <div class="drawer-foot-tel">District Office: <a href="tel:+18458715520">(845) 871-5520</a></div>
          </div>
        </aside>
      `;
    }

    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="footer-brand">
                  <strong>Rhinebeck Central School District</strong>
                </div>
                <p style="font-size:0.88rem;margin:0 0 8px;">45 N. Park Rd · P.O. Box 351 · Rhinebeck, NY 12572</p>
                <p style="font-size:0.88rem;margin:0;line-height:1.7;">
                  District: <a href="tel:+18458715520" style="color:rgba(255,255,255,0.86);">(845) 871-5520</a><br />
                  CLS: <a href="tel:+18458715570" style="color:rgba(255,255,255,0.86);">(845) 871-5570</a><br />
                  BMS / RHS: <a href="tel:+18458715500" style="color:rgba(255,255,255,0.86);">(845) 871-5500</a><br />
                  <a href="${url('district/directory.html')}" style="color:rgba(255,255,255,0.86);">Directory</a>
                </p>
              </div>
              <div>
                <h3>Schools</h3>
                <ul class="footer-links">
                  <li><a href="${url('schools/cls.html')}">Chancellor Livingston (Pre-K–5)</a></li>
                  <li><a href="${url('schools/cls-prek.html')}">Universal Pre-K Program</a></li>
                  <li><a href="${url('schools/bms.html')}">Bulkeley Middle (6–8)</a></li>
                  <li><a href="${url('schools/rhs.html')}">Rhinebeck High (9–12)</a></li>
                  <li><a href="https://rhinebeckathletics.com/" target="_blank" rel="noopener noreferrer">Hawks Athletics ↗</a></li>
                </ul>
              </div>
              <div>
                <h3>Families &amp; Staff</h3>
                <ul class="footer-links">
                  <li><a href="${url('families/index.html')}">Parent &amp; Student Portals</a></li>
                  <li><a href="${url('assets/docs/rcsd-2026-27-one-page-calendar.pdf')}" target="_blank" rel="noopener noreferrer">Printable 2026–27 Calendar ↗</a></li>
                  <li><a href="${url('families/calendar.html')}">Live Calendar &amp; Subscriptions</a></li>
                  <li><a href="${url('families/registration.html')}">Registration, Buses &amp; Meals</a></li>
                  <li><a href="${url('families/contact.html')}">Who Do I Contact?</a></li>
                  <li><a href="${url('staff/index.html')}">Staff Portals</a></li>
                </ul>
              </div>
              <div>
                <h3>District &amp; Public</h3>
                <ul class="footer-links">
                  <li><a href="${url('district/departments.html')}">Departments &amp; Directory</a></li>
                  <li><a href="${url('board/index.html')}">Board, Capital Project &amp; Budget</a></li>
                  <li><a href="${url('community/taxes-water.html')}">School Taxes &amp; Water Testing</a></li>
                  <li><a href="${url('community/foil.html')}">NY FOIL Requests</a></li>
                  <li><a href="${url('district/policies.html')}">Policies, Ed Law § 2-d &amp; ADA</a></li>
                </ul>
              </div>
            </div>
            <div class="footer-bottom">
              <span>© 2026 Rhinebeck Central School District · NY Education Law § 2-d &amp; WCAG 2.2 AA</span>
              <span><a href="${url('district/policies.html')}">Accessibility &amp; Privacy</a></span>
            </div>
          </div>
        </footer>

        <div class="modal-bg" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-title">
          <div class="modal-card">
            <div class="modal-head">
              <h2 id="search-title">Search Rhinebeck CSD</h2>
              <button type="button" class="modal-close" id="close-search">Close (Esc)</button>
            </div>
            <div class="modal-body">
              <label for="search-input" class="sr-only">Search site</label>
              <input type="search" id="search-input" class="input" placeholder="Search schools, Pre-K, bell schedules, policies, FOIL, taxes, staff..." autocomplete="off" />
              <div id="search-status" class="small" style="margin-top:8px;">Search every subpage, department, policy, portal, event, and directory contact.</div>
              <ul class="search-list" id="search-results"></ul>
            </div>
          </div>
        </div>
      `;
    }

    wireUI();
    renderPreview();
    renderAlert();
    applyA11y();
  }

  function renderPreview() {
    const m = document.getElementById('preview-mount');
    if (!m || !hasPreview()) return;
    m.innerHTML = `<div class="preview-strip"><div class="container"><span>Local Draft Preview Active</span><button type="button" id="exit-preview">Exit Preview</button></div></div>`;
    document.getElementById('exit-preview').addEventListener('click', () => {
      clearPreview();
      window.location.reload();
    });
  }

  async function renderAlert() {
    const m = document.getElementById('alert-mount');
    if (!m) return;
    try {
      const a = await loadCollection('alert');
      if (!a || !a.active) { m.innerHTML = ''; return; }
      const link = a.linkText && a.linkUrl ? `<a href="${url(a.linkUrl)}">${esc(a.linkText)} →</a>` : '';
      m.innerHTML = `<div class="alert-bar" data-severity="${esc(a.severity || 'info')}" role="alert"><div class="container"><div><strong>${esc(a.title)}:</strong> ${esc(a.message)}</div>${link}</div></div>`;
    } catch (e) {}
  }

  function wireUI() {
    document.querySelectorAll('[data-a11y-font]').forEach((b) =>
      b.addEventListener('click', () => { localStorage.setItem(FONT_KEY, b.dataset.a11yFont); applyA11y(); })
    );
    document.querySelectorAll('[data-a11y-contrast]').forEach((b) =>
      b.addEventListener('click', () => {
        const cur = localStorage.getItem(CONTRAST_KEY) || 'standard';
        localStorage.setItem(CONTRAST_KEY, cur === 'high' ? 'standard' : 'high');
        applyA11y();
      })
    );

    const a11y = document.getElementById('a11y-wrap');
    if (a11y) {
      const btn = document.getElementById('a11y-toggle');
      btn.addEventListener('click', () => {
        const o = a11y.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(o));
      });
    }
    document.addEventListener('click', (e) => {
      if (a11y && !a11y.contains(e.target)) {
        a11y.classList.remove('open');
        document.getElementById('a11y-toggle').setAttribute('aria-expanded', 'false');
      }
    });

    // Unified Sticky Section Ribbon Sub-Trays (Desktop & Mobile)
    const ribbon = document.getElementById('mobile-ribbon');
    const ribbonTray = document.getElementById('mobile-ribbon-tray');
    const ribbonTrays = {
      schools: `
        <a href="${url('schools/cls.html')}">CLS (Pre-K–5)</a>
        <a href="${url('schools/bms.html')}">BMS (6–8)</a>
        <a href="${url('schools/rhs.html')}">RHS (9–12)</a>
      `,
      district: `
        <a href="${url('district/index.html')}">Mission</a>
        <a href="${url('board/index.html')}">Board of Ed</a>
        <a href="${url('district/departments.html')}">Departments</a>
        <a href="${url('district/directory.html')}">Directory</a>
        <a href="${url('district/committees.html')}">Committees &amp; Newsletters</a>
        <a href="${url('district/policies.html')}">Policies &amp; Privacy</a>
      `
    };
    let activeRibbonKey = null;
    function closeRibbonTray() {
      if (!ribbonTray) return;
      ribbonTray.hidden = true;
      ribbonTray.innerHTML = '';
      activeRibbonKey = null;
      document.querySelectorAll('[data-ribbon-tray]').forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
        b.classList.remove('tray-open');
      });
    }
    document.querySelectorAll('[data-ribbon-tray]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.ribbonTray;
        if (activeRibbonKey === key) {
          closeRibbonTray();
          return;
        }
        closeRibbonTray();
        if (ribbonTray && ribbonTrays[key]) {
          ribbonTray.innerHTML = `<div class="container ribbon-tray-inner">${ribbonTrays[key]}</div>`;
          ribbonTray.hidden = false;
          activeRibbonKey = key;
          btn.setAttribute('aria-expanded', 'true');
          btn.classList.add('tray-open');
        }
      });
    });
    document.addEventListener('click', (e) => {
      if (ribbon && ribbonTray && !ribbon.contains(e.target) && !ribbonTray.contains(e.target)) {
        closeRibbonTray();
      }
    });

    // Hybrid 2A x 2B Deep Eggplant Slide-Over Accordion Drawer (Desktop & Mobile)
    const mob = document.getElementById('mobile-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const drawerBg = document.getElementById('mobile-drawer-bg');
    const drawerClose = document.getElementById('mobile-drawer-close');

    function openDrawer() {
      if (!drawer || !drawerBg) return;
      closeRibbonTray();
      if (window.innerWidth > 700) {
        document.querySelectorAll('[data-drawer-acc]').forEach((b) => {
          const panel = document.getElementById('drawer-acc-' + b.dataset.drawerAcc);
          if (panel) panel.hidden = false;
          b.setAttribute('aria-expanded', 'true');
        });
      }
      drawer.classList.add('open');
      drawerBg.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      if (mob) mob.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (drawerClose) drawerClose.focus();
    }
    function closeDrawer() {
      if (!drawer || !drawerBg) return;
      drawer.classList.remove('open');
      drawerBg.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      if (mob) {
        mob.setAttribute('aria-expanded', 'false');
        mob.focus();
      }
      document.body.style.overflow = '';
    }
    if (mob) mob.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerBg) drawerBg.addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-drawer-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.innerWidth > 700) return;
        const key = btn.dataset.drawerAcc;
        const target = document.getElementById('drawer-acc-' + key);
        if (!target) return;
        const willOpen = target.hidden;
        target.hidden = !willOpen;
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    });

    if (drawer) {
      const curPath = window.location.pathname.replace(/\/index\.html$/, '/');
      drawer.querySelectorAll('.drawer-sub a[href]').forEach((a) => {
        try {
          const p = new URL(a.href, window.location.href).pathname.replace(/\/index\.html$/, '/');
          if (p === curPath) a.setAttribute('aria-current', 'page');
        } catch (e) {}
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (drawer && drawer.classList.contains('open')) closeDrawer();
      if (activeRibbonKey) closeRibbonTray();
      if (a11y && a11y.classList.contains('open')) {
        a11y.classList.remove('open');
        const btn = document.getElementById('a11y-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });

    // Global Search (Public hierarchy only — zero CMS entries)
    const modal = document.getElementById('search-modal');
    const openBtn = document.getElementById('open-search');
    const closeBtn = document.getElementById('close-search');
    const input = document.getElementById('search-input');

    let idxPromise = null;
    function getIndex() {
      if (idxPromise) return idxPromise;
      idxPromise = (async () => {
        const pages = [
          { title: 'Chancellor Livingston Elementary (Pre-K – 5)', type: 'School', desc: '48 Knollwood Rd, Principal Brett King, contacts, calendar', href: url('schools/cls.html') },
          { title: 'Universal Pre-K Program & May Lottery', type: 'CLS', desc: 'Full-day 180-day Pre-K at CLS, max 18 students, lottery details', href: url('schools/cls-prek.html') },
          { title: 'CLS Health Office, Forms & K–5 Curriculum', type: 'CLS', desc: 'Nurses Colleen Bouyea-Essency & Sue Hart, NYS physicals, immunizations, CLS Library', href: url('schools/cls-health.html') },
          { title: 'Bulkeley Middle School (Grades 6 – 8)', type: 'School', desc: '45 N. Park Rd, Principal John Kemnitzer, Attendance Note, calendar', href: url('schools/bms.html') },
          { title: 'BMS Bridges Newsletter, Supply Lists & Clubs', type: 'BMS', desc: '2026–27 Grade 6–8 supplies, summer reading, Drama, Environmental & Activity Catalog', href: url('schools/bms-student-life.html') },
          { title: 'Rhinebeck High School & Bell Schedules', type: 'School', desc: '45 N. Park Rd, Principal Dr. Edwin Davenport, Regular & 2-Hour Delay blocks, Attendance Note', href: url('schools/rhs.html') },
          { title: 'RHS Guidance, Course Catalog, Rhinebeck Reality & SAAC', type: 'RHS', desc: 'Program of Studies, Naviance, Junior Year Blueprint, Scholarships, AP, Hawks Athletics', href: url('schools/rhs-guidance.html') },
          { title: 'Families: Parent & Student Portals', type: 'Families', desc: 'SchoolTool, Canvas, ClassLink, MySchoolBucks, Naviance, Athletics, Peachjar', href: url('families/index.html') },
          { title: '2026–2027 Printable Full-Year District Calendar (One-Page PDF)', type: 'Calendar', desc: 'BOE-approved holidays, recesses, 2-hour late arrivals, conference days, and Commencement', href: url('assets/docs/rcsd-2026-27-one-page-calendar.pdf') },
          { title: 'Live District & School Calendar (Apple, Google, Outlook)', type: 'Families', desc: 'Printable full-year PDF, interactive CLS/BMS/RHS calendar, and Apple/Google/Outlook iCal feeds', href: url('families/calendar.html') },
          { title: 'Who Do I Contact? Communication Router', type: 'Families', desc: 'Step-by-step escalation guide and main school & bus phone numbers', href: url('families/contact.html') },
          { title: 'Registration, Transportation & Meals', type: 'Families', desc: 'Online Pre-Registration, Coverage Map, First Student buses, Lunch Menus', href: url('families/registration.html') },
          { title: 'Parent Guides, Summer Mailing & Forms', type: 'Families', desc: '2026–27 Summer Mailing, SchoolMessenger App, Canvas Guide, District Forms', href: url('families/guides.html') },
          { title: 'District Mission & Vision', type: 'District', desc: 'Create. Connect. Contribute. verbatim mission & vision statements', href: url('district/index.html') },
          { title: 'District Departments', type: 'District', desc: 'Curriculum, Special Ed, ENL, Technology, Facilities, HR, Speech, Performing Arts', href: url('district/departments.html') },
          { title: 'Administration & Staff Directory', type: 'District', desc: 'Searchable central & building leadership + CLS/BMS/RHS teacher directories', href: url('district/directory.html') },
          { title: 'Committees & Quarterly Newsletters', type: 'District', desc: 'CDEP (3 teams), Wellness, Arts in Education, Strategic Plan, Newsletter PDFs', href: url('district/committees.html') },
          { title: 'Policies, NY Ed Law § 2-d & ADA Compliance', type: 'District', desc: 'Safety Plan, Code of Conduct, Electronic Devices, Parents Bill of Rights, FERPA, DASA, Title IX', href: url('district/policies.html') },
          { title: 'Board of Education & Meeting Schedule', type: 'Board', desc: '2026–27 Trustees, 2nd & 4th Tuesdays 7 PM, BoardDocs, Livestream', href: url('board/index.html') },
          { title: '2026–2027 District Goals & Board Committees', type: 'Board', desc: 'Attendance, Responsible Tech/AI, Sustainable Excellence, Prospective Board Members', href: url('board/goals.html') },
          { title: '2026 Capital Project Official Results', type: 'Board', desc: 'Oct. 20 vote tallies (Prop 1: 82.34%, Prop 2: 76.19%), scope, FAQs, Tax Calculator', href: url('board/capital-project.html') },
          { title: '2026–2027 School Budget & Archive', type: 'Board', desc: 'May 2026 budget vote (379–85, 81.68%), trustee election, BudgetInfo@', href: url('board/budget.html') },
          { title: 'Community & District Partners', type: 'Community', desc: 'Welcome to Rhinebeck, PTSO, Rhinebeck Science Foundation, Alumni, BOCES, Peachjar', href: url('community/index.html') },
          { title: 'School Taxes (Info-Tax Online) & Water Testing', type: 'Community', desc: 'Pay school taxes online, legal notice, 2024 RHS/BMS & CLS water test PDFs', href: url('community/taxes-water.html') },
          { title: 'NY FOIL Request & Appeal Letter Builder', type: 'Community', desc: 'Records Access Officer Whitney Druker; Appeals Officer Albert Cousins IV', href: url('community/foil.html') },
          { title: 'Staff & Faculty Portals', type: 'Staff', desc: 'ClassLink, SchoolTool, Canvas, Microsoft 365 Email, NWEA, MyLearningPlan, Frontline AESOP', href: url('staff/index.html') }
        ];

        const [news, events, dir, board, res] = await Promise.all([
          loadCollection('news').catch(() => ({ items: [] })),
          loadCollection('events').catch(() => ({ items: [] })),
          loadCollection('directory').catch(() => ({ administration: [] })),
          loadCollection('board').catch(() => ({ members: [] })),
          loadCollection('resources').catch(() => ({ departments: [], policies: [] }))
        ]);

        return [
          ...pages,
          ...(dir.administration || []).map((d) => ({
            title: `${d.name} — ${d.role}`,
            type: 'Directory',
            desc: `${d.department} · ${d.email} · ${d.phone}`,
            href: url('district/directory.html')
          })),
          ...(res.policies || []).map((p) => ({
            title: p.title,
            type: `Policy`,
            desc: p.summary,
            href: url('district/policies.html')
          })),
          ...(board.members || []).map((m) => ({
            title: `${m.name} (${m.title})`,
            type: 'Board',
            desc: `Term ends ${m.termEnds}`,
            href: url('board/index.html#members')
          })),
          ...(news.items || []).map((n) => ({
            title: n.title,
            type: `News · ${n.school}`,
            desc: n.summary,
            href: url('index.html#news')
          })),
          ...(events.items || []).map((e) => ({
            title: `${e.title} (${e.date})`,
            type: `Event · ${e.school}`,
            desc: `${e.displayTime} — ${e.location}`,
            href: url('families/calendar.html')
          }))
        ];
      })();
      return idxPromise;
    }

    async function runSearch(q) {
      const list = document.getElementById('search-results');
      const st = document.getElementById('search-status');
      if (!list || !st) return;
      const items = await getIndex();
      const term = q.trim().toLowerCase();
      const hits = term
        ? items.filter((x) => (x.title + ' ' + x.type + ' ' + x.desc).toLowerCase().includes(term))
        : items.slice(0, 8);
      st.textContent = term ? `${hits.length} result${hits.length === 1 ? '' : 's'} for “${q.trim()}”` : 'Key destinations:';
      list.innerHTML = hits.length
        ? hits.slice(0, 12).map((h) => `<li><a href="${esc(h.href)}"><strong>${esc(h.title)}</strong><span>${esc(h.type)} · ${esc(h.desc)}</span></a></li>`).join('')
        : `<li class="small" style="padding:10px;">No matching pages or records found.</li>`;
    }

    function openSearch() {
      if (!modal) return;
      modal.classList.add('open');
      if (input) { input.value = ''; input.focus(); }
      runSearch('');
    }
    function closeSearch() {
      if (!modal) return;
      modal.classList.remove('open');
      if (openBtn) openBtn.focus();
    }

    if (openBtn) openBtn.addEventListener('click', openSearch);
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeSearch(); });
    if (input) input.addEventListener('input', (e) => runSearch(e.target.value));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeSearch();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    });
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function renderEvents(container, events, opts) {
    if (!container) return;
    if (!events || !events.length) {
      container.innerHTML = `<p class="small">No upcoming events match this filter.</p>`;
      return;
    }
    const showIcs = !opts || opts.showIcs !== false;
    container.innerHTML = events
      .map((ev, i) => {
        const parts = (ev.date || '2026-12-08').split('-');
        const m = MONTHS[Math.max(0, parseInt(parts[1], 10) - 1)] || 'Dec';
        const d = parts[2] || '08';
        return `
          <article class="event-row${showIcs ? '' : ' no-ics'}">
            <div class="event-date"><span class="m">${m}</span><span class="d">${d}</span></div>
            <div class="event-info">
              <h4>${esc(ev.title)}</h4>
              <p>${esc(ev.school)} · ${esc(ev.displayTime)} · ${esc(ev.location)}</p>
            </div>
            ${showIcs ? `<button type="button" class="btn btn-outline btn-sm" data-ics="${i}" aria-label="Download .ics for ${esc(ev.title)}">+ .ics</button>` : ''}
          </article>`;
      })
      .join('');
    if (showIcs) {
      container.querySelectorAll('[data-ics]').forEach((b) =>
        b.addEventListener('click', () => downloadICS(events[parseInt(b.dataset.ics, 10)]))
      );
    }
  }

  function renderNews(container, items, limit) {
    if (!container) return;
    const list = limit ? items.slice(0, limit) : items;
    container.innerHTML = list
      .map(
        (n) => `
        <article class="news-card">
          <img src="${url(n.image)}" alt="${esc(n.imageAlt || n.title)}" loading="lazy" />
          <div class="news-card-body">
            <span class="small" style="margin-bottom:4px;">${esc(n.school)} · ${esc(n.displayDate || n.date)}</span>
            <h3>${esc(n.title)}</h3>
            <p>${esc(n.summary)}</p>
            <details>
              <summary>Read more</summary>
              <p style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:0.88rem;">${esc(n.body || n.summary)}</p>
            </details>
          </div>
        </article>`
      )
      .join('');
  }

  window.RCSD = {
    url, esc, loadCollection, triggerDownload, downloadICS, downloadAllICS, renderEvents, renderNews
  };

  document.addEventListener('DOMContentLoaded', renderShell);
})();
