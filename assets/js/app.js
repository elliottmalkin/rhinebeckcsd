/* ==========================================================================
   Rhinebeck Central School District — Public Application Shell
   Zero-PII Static Architecture | Relative Paths for GitHub Pages (/rhinebeckcsd/)
   NOTE: Strictly ZERO public links to private CMS/admin backdoor routes.
   ========================================================================== */

(function () {
  'use strict';

  const PREVIEW_PREFIX = 'rcsd_cms_preview_';
  const A11Y_FONT_KEY = 'rcsd_a11y_font';
  const A11Y_CONTRAST_KEY = 'rcsd_a11y_contrast';

  const base = document.body.dataset.base || '.';
  const pageId = document.body.dataset.page || 'home';

  function url(relPath) {
    if (!relPath) return '#';
    if (/^(https?:|mailto:|tel:|#)/i.test(relPath)) return relPath;
    const clean = relPath.replace(/^\.?\//, '');
    return base === '.' ? clean : `${base}/${clean}`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hasPreviewOverrides() {
    return ['alert', 'news', 'events', 'directory'].some(
      (k) => localStorage.getItem(PREVIEW_PREFIX + k) !== null
    );
  }

  function clearPreviewOverrides() {
    ['alert', 'news', 'events', 'directory'].forEach((k) =>
      localStorage.removeItem(PREVIEW_PREFIX + k)
    );
  }

  async function loadCollection(name) {
    const override = localStorage.getItem(PREVIEW_PREFIX + name);
    if (override) {
      try {
        return JSON.parse(override);
      } catch (e) {
        console.warn('Invalid CMS preview override for', name, e);
      }
    }
    const res = await fetch(url(`content/${name}.json`), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load content/${name}.json (${res.status})`);
    return res.json();
  }

  /* ------------------------------------------------------------------------
     Accessibility Preferences (Text Size & High Contrast — localStorage only)
     ------------------------------------------------------------------------ */
  function applyA11yPrefs() {
    const font = localStorage.getItem(A11Y_FONT_KEY) || 'normal';
    const contrast = localStorage.getItem(A11Y_CONTRAST_KEY) || 'standard';
    document.documentElement.setAttribute('data-font-size', font);
    document.documentElement.setAttribute('data-contrast', contrast);

    document.querySelectorAll('[data-a11y-font]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.a11yFont === font));
    });
    document.querySelectorAll('[data-a11y-contrast]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(contrast === 'high'));
    });
  }

  function setFontSize(size) {
    localStorage.setItem(A11Y_FONT_KEY, size);
    applyA11yPrefs();
  }

  function toggleHighContrast() {
    const cur = localStorage.getItem(A11Y_CONTRAST_KEY) || 'standard';
    localStorage.setItem(A11Y_CONTRAST_KEY, cur === 'high' ? 'standard' : 'high');
    applyA11yPrefs();
  }

  /* ------------------------------------------------------------------------
     RFC 5545 .ics Calendar Export
     ------------------------------------------------------------------------ */
  function toICSDate(dateStr, timeStr) {
    const d = (dateStr || '2026-12-08').replace(/-/g, '');
    const t = (timeStr || '09:00').replace(/:/g, '').padEnd(4, '0') + '00';
    return `${d}T${t}`;
  }

  function escapeICS(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function buildICS(events) {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rhinebeck Central School District//District Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Rhinebeck CSD Calendar',
      'X-WR-TIMEZONE:America/New_York'
    ];
    events.forEach((ev) => {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${escapeICS(ev.id || 'rcsd-' + ev.date)}@rhinebeckcsd.org`);
      lines.push(`DTSTART;TZID=America/New_York:${toICSDate(ev.date, ev.startTime)}`);
      lines.push(`DTEND;TZID=America/New_York:${toICSDate(ev.date, ev.endTime)}`);
      lines.push(`SUMMARY:${escapeICS(ev.title)}`);
      if (ev.location) lines.push(`LOCATION:${escapeICS(ev.location)}`);
      if (ev.notes) lines.push(`DESCRIPTION:${escapeICS(ev.notes + ' (' + (ev.school || 'District') + ')')}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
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

  function downloadICS(ev) {
    const safeName = (ev.id || 'rcsd-event').replace(/[^a-z0-9-_]/gi, '_') + '.ics';
    triggerDownload(safeName, buildICS([ev]), 'text/calendar;charset=utf-8');
  }

  function downloadAllICS(events, filename) {
    triggerDownload(filename || 'rhinebeck-csd-calendar.ics', buildICS(events), 'text/calendar;charset=utf-8');
  }

  /* ------------------------------------------------------------------------
     Accessible Progressive-Disclosure Tabs Helper
     ------------------------------------------------------------------------ */
  function wireTabs(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-tab-group]').forEach((group) => {
      const buttons = Array.from(group.querySelectorAll('[role="tab"]'));
      const panels = Array.from(group.querySelectorAll('[role="tabpanel"]'));

      function activate(targetId) {
        buttons.forEach((b) => {
          const active = b.dataset.tabTarget === targetId;
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => activate(btn.dataset.tabTarget));
      });

      // Allow URL hash to activate a matching tab (e.g. #prek, #bell-schedule)
      const hash = window.location.hash.replace('#', '');
      if (hash && panels.some((p) => p.id === hash)) {
        activate(hash);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Render Public Header, Utility Bar, Alert Banner & Footer (ZERO CMS LINKS)
     ------------------------------------------------------------------------ */
  function renderShell() {
    const isSchoolPage = pageId.startsWith('school-');

    const headerMount = document.getElementById('site-header-mount');
    if (headerMount) {
      headerMount.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>

        <div id="preview-bar-mount"></div>
        <div id="alert-banner-mount" role="region" aria-label="District announcements"></div>

        <div class="utility-bar">
          <div class="container utility-inner">
            <div class="utility-schools" aria-label="District schools quick links">
              <span class="utility-label">Schools:</span>
              <a href="${url('schools/cls.html')}">CLS (Pre-K–5)</a>
              <a href="${url('schools/bms.html')}">BMS (6–8)</a>
              <a href="${url('schools/rhs.html')}">RHS (9–12)</a>
            </div>
            <div class="utility-controls" role="group" aria-label="Accessibility display controls">
              <span class="sr-only">Text Size</span>
              <button type="button" class="a11y-btn" data-a11y-font="normal" aria-label="Standard text size">A</button>
              <button type="button" class="a11y-btn" data-a11y-font="large" aria-label="Large text size">A+</button>
              <button type="button" class="a11y-btn" data-a11y-font="xlarge" aria-label="Extra large text size">A++</button>
              <button type="button" class="a11y-btn" data-a11y-contrast="toggle" aria-pressed="false">High Contrast</button>
            </div>
          </div>
        </div>

        <header class="site-header">
          <div class="container header-inner">
            <a class="brand-link" href="${url('index.html')}" aria-label="Rhinebeck Central School District Home">
              <img class="brand-seal" src="${url('assets/img/hawk-seal.svg')}" alt="Rhinebeck Central School District Hawk Emblem" width="54" height="54" />
              <span class="brand-text">
                <span class="brand-name">Rhinebeck Central School District</span>
                <span class="brand-sub">Create · Connect · Contribute</span>
              </span>
            </a>

            <nav id="primary-nav" class="main-nav" aria-label="Primary navigation">
              <a class="nav-link" href="${url('district.html')}" ${pageId === 'district' ? 'aria-current="page"' : ''}>District</a>

              <div class="nav-dropdown" id="schools-dropdown">
                <button type="button" class="nav-link nav-dropdown-btn" aria-expanded="false" aria-controls="schools-menu" ${isSchoolPage ? 'aria-current="page"' : ''}>
                  Schools <span aria-hidden="true">▾</span>
                </button>
                <div class="nav-dropdown-menu" id="schools-menu">
                  <a href="${url('schools/cls.html')}">
                    <strong>Chancellor Livingston Elementary</strong>
                    <span>Pre-K – Grade 5 · 48 Knollwood Rd</span>
                  </a>
                  <a href="${url('schools/bms.html')}">
                    <strong>Bulkeley Middle School</strong>
                    <span>Grades 6 – 8 · 45 N. Park Rd</span>
                  </a>
                  <a href="${url('schools/rhs.html')}">
                    <strong>Rhinebeck High School</strong>
                    <span>Grades 9 – 12 · 45 N. Park Rd</span>
                  </a>
                </div>
              </div>

              <a class="nav-link" href="${url('families.html')}" ${pageId === 'families' ? 'aria-current="page"' : ''}>Families</a>
              <a class="nav-link" href="${url('board.html')}" ${pageId === 'board' ? 'aria-current="page"' : ''}>Board</a>
              <a class="nav-link" href="${url('community.html')}" ${pageId === 'community' ? 'aria-current="page"' : ''}>Community</a>
              <a class="nav-link" href="${url('staff.html')}" ${pageId === 'staff' ? 'aria-current="page"' : ''}>Staff</a>
            </nav>

            <div class="header-actions">
              <button type="button" class="search-trigger" id="open-search-btn" aria-label="Open site search">
                <span aria-hidden="true">⌕</span> Search
              </button>
              <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-expanded="false" aria-controls="primary-nav">
                Menu
              </button>
            </div>
          </div>
        </header>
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
                  <img src="${url('assets/img/hawk-seal.svg')}" alt="Rhinebeck Central School District Hawk Emblem" width="54" height="54" />
                  <div>
                    <div class="footer-brand-title">Rhinebeck Central School District</div>
                    <div style="font-size:0.84rem;color:var(--gold-hawk);font-weight:700;">Create. Connect. Contribute.</div>
                  </div>
                </div>
                <p style="font-size:0.9rem;margin:0 0 10px;">
                  45 N. Park Rd · P.O. Box 351<br />
                  Rhinebeck, NY 12572
                </p>
                <p style="font-size:0.9rem;margin:0;">
                  District Office: <a href="tel:+18458715520" style="color:var(--gold-hawk);font-weight:700;">(845) 871-5520</a><br />
                  CLS: <a href="tel:+18458715570" style="color:#fff;">(845) 871-5570</a> · BMS/RHS: <a href="tel:+18458715500" style="color:#fff;">(845) 871-5500</a>
                </p>
              </div>

              <div>
                <h3>Our Schools</h3>
                <ul class="footer-links">
                  <li><a href="${url('schools/cls.html')}">Chancellor Livingston Elementary (Pre-K–5)</a></li>
                  <li><a href="${url('schools/cls.html#cls-academics')}">Universal Pre-K &amp; Health Office</a></li>
                  <li><a href="${url('schools/bms.html')}">Bulkeley Middle School (6–8)</a></li>
                  <li><a href="${url('schools/rhs.html')}">Rhinebeck High School (9–12)</a></li>
                  <li><a href="https://rhinebeckathletics.com/" target="_blank" rel="noopener noreferrer">Rhinebeck Hawks Athletics ↗</a></li>
                </ul>
              </div>

              <div>
                <h3>District &amp; Governance</h3>
                <ul class="footer-links">
                  <li><a href="${url('district.html')}">Departments, Registration &amp; Buses</a></li>
                  <li><a href="${url('board.html')}">Board of Education &amp; Schedule</a></li>
                  <li><a href="${url('board.html#capital-project')}">2026 Capital Project Results</a></li>
                  <li><a href="${url('board.html#budget')}">2026–2027 Budget &amp; Archive</a></li>
                  <li><a href="${url('district.html#newsletters')}">Quarterly Newsletters</a></li>
                </ul>
              </div>

              <div>
                <h3>Families, Civic &amp; Policies</h3>
                <ul class="footer-links">
                  <li><a href="${url('families.html')}">Family Portals &amp; Calendar</a></li>
                  <li><a href="${url('families.html#contact-router')}">Who Do I Contact?</a></li>
                  <li><a href="${url('community.html#foil-builder')}">NY FOIL Request Builder</a></li>
                  <li><a href="${url('community.html#civic-services')}">School Taxes &amp; Water Testing</a></li>
                  <li><a href="${url('compliance.html')}">Policies, Ed Law § 2-d &amp; ADA</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <div>
                © 2026 Rhinebeck Central School District · Zero Tracking Cookies · NY Education Law § 2-d &amp; WCAG 2.2 AA Compliant
              </div>
              <div>
                <a href="${url('compliance.html')}">Policies &amp; Accessibility</a> ·
                <a href="${url('staff.html')}">Staff &amp; Directory</a>
              </div>
            </div>
          </div>
        </footer>

        <div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-title">
          <div class="modal-dialog">
            <div class="modal-header">
              <h2 id="search-modal-title">Search Rhinebeck CSD</h2>
              <button type="button" class="modal-close" id="close-search-btn" aria-label="Close search">Close (Esc)</button>
            </div>
            <div class="modal-body">
              <label for="global-search-input" class="sr-only">Search pages, departments, policies, schools, news, events, and directory</label>
              <input type="search" id="global-search-input" class="form-control" placeholder="Try: Pre-K, Transportation, Bell Schedule, FOIL, Water Test, Safety Plan, Greg Arent..." autocomplete="off" />
              <div id="global-search-status" style="font-size:0.82rem;color:var(--ink-muted);margin-top:8px;">Search across every district department, policy, school resource, calendar event, portal, and directory contact.</div>
              <ul class="search-result-list" id="global-search-results"></ul>
            </div>
          </div>
        </div>
      `;
    }

    wireHeaderControls();
    wireTabs(document);
    renderPreviewBar();
    renderAlertBanner();
    applyA11yPrefs();
  }

  // Only appears if an authorized editor explicitly activated a local browser preview in the private admin console
  function renderPreviewBar() {
    const mount = document.getElementById('preview-bar-mount');
    if (!mount) return;
    if (!hasPreviewOverrides()) {
      mount.innerHTML = '';
      return;
    }
    mount.innerHTML = `
      <div class="preview-mode-bar" role="status">
        <div class="container">
          <span>Local Draft Preview Active — showing unsaved browser edits.</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="reset-preview-global">Exit Preview</button>
          </div>
        </div>
      </div>
    `;
    const resetBtn = document.getElementById('reset-preview-global');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        clearPreviewOverrides();
        window.location.reload();
      });
    }
  }

  async function renderAlertBanner() {
    const mount = document.getElementById('alert-banner-mount');
    if (!mount) return;
    try {
      const alertData = await loadCollection('alert');
      if (!alertData || !alertData.active) {
        mount.innerHTML = '';
        return;
      }
      const sev = alertData.severity || 'info';
      const badgeLabel =
        sev === 'emergency' ? 'District Alert' : sev === 'delay' ? 'Schedule Update' : 'Notice';
      const linkHtml =
        alertData.linkText && alertData.linkUrl
          ? `<a href="${url(alertData.linkUrl)}">${escapeHtml(alertData.linkText)}</a>`
          : '';
      mount.innerHTML = `
        <div class="district-alert" data-severity="${escapeHtml(sev)}" role="alert">
          <div class="container district-alert-inner">
            <div class="district-alert-body">
              <span class="district-alert-tag">${badgeLabel}</span>
              <strong>${escapeHtml(alertData.title)}:</strong>
              <span>${escapeHtml(alertData.message)}</span>
            </div>
            ${linkHtml}
          </div>
        </div>
      `;
    } catch (e) {
      console.warn('Alert banner skipped:', e);
    }
  }

  function wireHeaderControls() {
    document.querySelectorAll('[data-a11y-font]').forEach((btn) => {
      btn.addEventListener('click', () => setFontSize(btn.dataset.a11yFont));
    });
    document.querySelectorAll('[data-a11y-contrast]').forEach((btn) => {
      btn.addEventListener('click', toggleHighContrast);
    });

    const dd = document.getElementById('schools-dropdown');
    if (dd) {
      const btn = dd.querySelector('.nav-dropdown-btn');
      btn.addEventListener('click', () => {
        const open = dd.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', (e) => {
        if (!dd.contains(e.target)) {
          dd.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const mobileBtn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('primary-nav');
    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', String(open));
        mobileBtn.textContent = open ? 'Close' : 'Menu';
      });
    }

    // Global Search Modal (Public content only — ZERO CMS/admin entries)
    const modal = document.getElementById('search-modal');
    const openBtn = document.getElementById('open-search-btn');
    const closeBtn = document.getElementById('close-search-btn');
    const input = document.getElementById('global-search-input');

    let searchIndexPromise = null;
    function buildSearchIndex() {
      if (searchIndexPromise) return searchIndexPromise;
      searchIndexPromise = (async () => {
        const staticPages = [
          { title: 'District Home', type: 'Page', desc: 'Schools, What’s New, Upcoming Calendar, 2026–27 Goals', href: url('index.html') },
          { title: 'District & Departments', type: 'Page', desc: 'Mission, Vision, Registration, Transportation, Food Services, Technology, Special Ed, ENL, HR, CDEP, Quarterly Newsletters', href: url('district.html') },
          { title: 'Chancellor Livingston Elementary School (Pre-K – 5)', type: 'School', desc: '48 Knollwood Rd, Principal Brett King, Universal Pre-K Lottery, Health Office, Library, Curriculum Guides', href: url('schools/cls.html') },
          { title: 'Bulkeley Middle School (Grades 6 – 8)', type: 'School', desc: '45 N. Park Rd, Principal John Kemnitzer, Bridges Newsletter, Supply Lists, Clubs, Attendance Note', href: url('schools/bms.html') },
          { title: 'Rhinebeck High School (Grades 9 – 12)', type: 'School', desc: '45 N. Park Rd, Principal Dr. Edwin Davenport, Bell Schedules, Course Catalog, Guidance, Athletics, SAAC, Rhinebeck Reality', href: url('schools/rhs.html') },
          { title: 'Families Hub & Who Do I Contact? Router', type: 'Page', desc: 'SchoolTool, Canvas, MySchoolBucks, Calendar .ics, Summer Mailing, Lunch Menus, SchoolMessenger App, Contact Router', href: url('families.html') },
          { title: 'Board of Education, 2026 Capital Project & Budget', type: 'Page', desc: 'BOE Members, 2nd & 4th Tuesday meetings, Oct 2026 Capital Project results, May 2026 Budget, Committees, Prospective Members', href: url('board.html') },
          { title: 'Community Hub & NY FOIL Request Builder', type: 'Page', desc: 'Welcome to Rhinebeck, FOIL Officer Whitney Druker, Info-Tax Online School Taxes, Water Test Results, PTSO, RSF, Alumni', href: url('community.html') },
          { title: 'Staff & Faculty Hub', type: 'Page', desc: 'ClassLink, SchoolTool, Microsoft 365 Email, NWEA, MyLearningPlan, Frontline AESOP, MySchoolBuilding, Administration Directory', href: url('staff.html') },
          { title: 'Policies, Ed Law § 2-d & ADA Compliance', type: 'Page', desc: 'Code of Conduct, Safety Plan, Electronic Device Policy, Parents Bill of Rights, FERPA, DASA, Title IX, ESSA, Annual Notifications', href: url('compliance.html') }
        ];

        const [news, events, dir, portals, board, res] = await Promise.all([
          loadCollection('news').catch(() => ({ items: [] })),
          loadCollection('events').catch(() => ({ items: [] })),
          loadCollection('directory').catch(() => ({ administration: [] })),
          loadCollection('portals').catch(() => ({ families: [], staff: [] })),
          loadCollection('board').catch(() => ({ members: [] })),
          loadCollection('resources').catch(() => ({ departments: [], policies: [], newsletters: [], familyGuides: [] }))
        ]);

        return [
          ...staticPages,
          ...(res.departments || []).map((dept) => ({
            title: dept.name,
            type: `Department`,
            desc: `${dept.lead} — ${dept.summary}`,
            href: url('district.html#departments')
          })),
          ...(res.policies || []).map((pol) => ({
            title: pol.title,
            type: `Policy · ${pol.category}`,
            desc: pol.summary,
            href: url('compliance.html#policy-library')
          })),
          ...(dir.administration || []).map((d) => ({
            title: `${d.name} — ${d.role}`,
            type: 'Directory',
            desc: `${d.department} · ${d.email} · ${d.phone}`,
            href: url('staff.html#directory')
          })),
          ...(board.members || []).map((m) => ({
            title: `${m.name} (${m.title})`,
            type: 'Board of Education',
            desc: `${m.email ? m.email + ' · ' : ''}Term ends ${m.termEnds}`,
            href: url('board.html#members')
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
            href: url('families.html#calendar')
          })),
          ...(portals.families || []).map((p) => ({
            title: p.name,
            type: 'Family Portal',
            desc: p.description,
            href: p.url,
            external: true
          })),
          ...(portals.staff || []).map((p) => ({
            title: p.name,
            type: 'Staff Portal',
            desc: p.description,
            href: p.url,
            external: true
          }))
        ];
      })();
      return searchIndexPromise;
    }

    function openSearch() {
      if (!modal) return;
      modal.classList.add('open');
      if (input) {
        input.value = '';
        input.focus();
      }
      renderSearchResults('');
    }

    function closeSearch() {
      if (!modal) return;
      modal.classList.remove('open');
      if (openBtn) openBtn.focus();
    }

    async function renderSearchResults(query) {
      const list = document.getElementById('global-search-results');
      const status = document.getElementById('global-search-status');
      if (!list || !status) return;
      const idx = await buildSearchIndex();
      const q = query.trim().toLowerCase();
      const matches = q
        ? idx.filter((item) =>
            (item.title + ' ' + item.type + ' ' + item.desc).toLowerCase().includes(q)
          )
        : idx.slice(0, 7);

      status.textContent = q
        ? `${matches.length} result${matches.length === 1 ? '' : 's'} for “${query.trim()}”`
        : 'Popular district destinations:';

      if (!matches.length) {
        list.innerHTML = `<li style="padding:14px;color:var(--ink-muted);">No matching district records found. Try “Pre-K”, “Transportation”, “FOIL”, “Water Test”, “Bell Schedule”, or “Safety Plan”.</li>`;
        return;
      }

      list.innerHTML = matches
        .slice(0, 12)
        .map(
          (m) => `
          <li class="search-result-item">
            <a href="${escapeHtml(m.href)}" ${m.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
              <strong>${escapeHtml(m.title)} ${m.external ? '↗' : ''}</strong>
              <span>[${escapeHtml(m.type)}] ${escapeHtml(m.desc)}</span>
            </a>
          </li>`
        )
        .join('');
    }

    if (openBtn) openBtn.addEventListener('click', openSearch);
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeSearch();
      });
    }
    if (input) {
      input.addEventListener('input', (e) => renderSearchResults(e.target.value));
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeSearch();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Shared Event Row & News Card Renderers
     ------------------------------------------------------------------------ */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function renderEventsList(container, events) {
    if (!container) return;
    if (!events || !events.length) {
      container.innerHTML = `<div class="card card-muted"><p style="margin:0;">No upcoming events match this filter.</p></div>`;
      return;
    }
    container.innerHTML = events
      .map((ev, idx) => {
        const parts = (ev.date || '2026-12-08').split('-');
        const month = MONTHS[Math.max(0, parseInt(parts[1], 10) - 1)] || 'Dec';
        const day = parts[2] || '08';
        return `
          <article class="event-row">
            <div class="event-date-box" aria-label="${month} ${day}">
              <span class="event-date-month">${month}</span>
              <span class="event-date-day">${day}</span>
            </div>
            <div class="event-info">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                <span class="tag">${escapeHtml(ev.school || 'District')}</span>
                <span style="font-size:0.82rem;font-weight:700;color:var(--purple-royal);">${escapeHtml(ev.displayTime || '')}</span>
              </div>
              <h4>${escapeHtml(ev.title)}</h4>
              <p>${escapeHtml(ev.location || '')}${ev.notes ? ' · ' + escapeHtml(ev.notes) : ''}</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-ics-idx="${idx}" aria-label="Download calendar file for ${escapeHtml(ev.title)}">
              + .ics
            </button>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('[data-ics-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = events[parseInt(btn.dataset.icsIdx, 10)];
        if (ev) downloadICS(ev);
      });
    });
  }

  function renderNewsCards(container, items, limit) {
    if (!container) return;
    const slice = limit ? items.slice(0, limit) : items;
    if (!slice.length) {
      container.innerHTML = `<div class="card card-muted"><p style="margin:0;">No articles available for this school filter yet.</p></div>`;
      return;
    }
    container.innerHTML = slice
      .map(
        (n) => `
        <article class="news-card">
          <div class="news-card-media">
            <img src="${url(n.image)}" alt="${escapeHtml(n.imageAlt || n.title)}" loading="lazy" />
          </div>
          <div class="news-card-body">
            <div class="news-meta">
              <span class="tag">${escapeHtml(n.school)}</span>
              <span>${escapeHtml(n.displayDate || n.date)}</span>
              <span>· ${escapeHtml(n.category || 'District News')}</span>
            </div>
            <h3>${escapeHtml(n.title)}</h3>
            <p>${escapeHtml(n.summary)}</p>
            <div class="news-card-actions">
              <details style="width:100%;">
                <summary style="cursor:pointer;font-weight:700;color:var(--purple-royal);font-size:0.88rem;">Read full update</summary>
                <p style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);font-size:0.9rem;">${escapeHtml(n.body || n.summary)}</p>
                ${
                  n.sourceUrl
                    ? `<a href="${escapeHtml(n.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem;font-weight:700;">View original posting on rhinebeckcsd.org ↗</a>`
                    : ''
                }
              </details>
            </div>
          </div>
        </article>`
      )
      .join('');
  }

  window.RCSD = {
    url,
    escapeHtml,
    loadCollection,
    hasPreviewOverrides,
    clearPreviewOverrides,
    PREVIEW_PREFIX,
    setFontSize,
    toggleHighContrast,
    applyA11yPrefs,
    downloadICS,
    downloadAllICS,
    triggerDownload,
    wireTabs,
    renderEventsList,
    renderNewsCards,
    renderAlertBanner,
    renderPreviewBar
  };

  document.addEventListener('DOMContentLoaded', renderShell);
})();
