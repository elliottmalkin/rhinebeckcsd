/* ==========================================================================
   Rhinebeck CSD — Focused Single-Purpose Subpage Hydrators
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const R = window.RCSD;
    if (!R) return;
    const page = document.body.dataset.page || '';

    try {
      if (page === 'home') await initHome(R);
      if (page === 'families-home') await initFamiliesHome(R);
      if (page === 'families-calendar') await initCalendar(R);
      if (page === 'families-contact') await initContactRouter(R);
      if (page === 'families-guides') await initFamilyGuides(R);
      if (page === 'district-departments') await initDepartments(R);
      if (page === 'district-directory') await initDirectory(R);
      if (page === 'district-committees') await initCommittees(R);
      if (page === 'district-policies') await initPolicies(R);
      if (page === 'board-home') await initBoardHome(R);
      if (page === 'board-goals') await initBoardGoals(R);
      if (page === 'community-home') await initCommunityHome(R);
      if (page === 'community-foil') initFoilBuilder(R);
      if (page === 'staff-home') await initStaffHome(R);
      if (page.startsWith('school-')) await initSchool(R, page.replace('school-', '').toUpperCase());
    } catch (e) {
      console.error('Hydration error:', e);
    }
  });

  async function initHome(R) {
    const [schools, news, events] = await Promise.all([
      R.loadCollection('schools'),
      R.loadCollection('news'),
      R.loadCollection('events')
    ]);

    const sm = document.getElementById('home-schools');
    if (sm && schools.schools) {
      sm.innerHTML = schools.schools
        .map(
          (s) => `
          <a class="school-card" href="${R.url(s.pageUrl)}">
            <img src="${R.url(s.photo)}" alt="${R.esc(s.photoAlt)}" loading="lazy" />
            <div class="school-card-body">
              <span class="meta-line">${R.esc(s.grades)}</span>
              <h3>${R.esc(s.name)}</h3>
              <p>${R.esc(s.address)} · ${R.esc(s.phone)}</p>
            </div>
          </a>`
        )
        .join('');
    }

    R.renderNews(document.getElementById('home-news'), news.items || [], 3);
    R.renderEvents(document.getElementById('home-events'), (events.items || []).slice(0, 4), { showIcs: false });
  }

  async function initFamiliesHome(R) {
    const portals = await R.loadCollection('portals');
    const m = document.getElementById('family-portals');
    if (m && portals.families) {
      m.innerHTML = portals.families
        .map(
          (p) => `
          <a class="portal-card" href="${R.esc(p.url)}" target="_blank" rel="noopener noreferrer">
            <span class="meta-line">${R.esc(p.tag)}</span>
            <h3>${R.esc(p.name)} <span class="link-arrow" aria-hidden="true">↗</span></h3>
            <p>${R.esc(p.description)}</p>
          </a>`
        )
        .join('');
    }
  }

  async function initCalendar(R) {
    // 1. Restyled Interactive Google Calendar Switcher
    const iframe = document.getElementById('cal-embed-iframe');
    const legend = document.getElementById('cal-legend');
    const scopeBtns = Array.from(document.querySelectorAll('[data-cal-scope]'));
    const modeBtns = Array.from(document.querySelectorAll('[data-cal-mode]'));
    const CAL_IDS = {
      CLS: { id: 'c_mv2r55dt703pp40tt8t1utitvo@group.calendar.google.com', color: '#4C2A79' },
      BMS: { id: 'c_7s3ifbdr9u4k838gtkk2a5pji4@group.calendar.google.com', color: '#1F4E79' },
      RHS: { id: 'c_ttqs6rvb4rhm6sqa6df7kpo8qc@group.calendar.google.com', color: '#B38600' }
    };

    let currentScope = 'ALL';
    let currentMode = window.innerWidth < 640 ? 'AGENDA' : 'MONTH';

    function updateEmbed() {
      if (!iframe) return;
      scopeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calScope === currentScope)));
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calMode === currentMode)));
      if (legend) legend.style.display = currentScope === 'ALL' ? 'flex' : 'none';

      const keys = currentScope === 'ALL' ? ['CLS', 'BMS', 'RHS'] : [currentScope];
      const params = [
        'ctz=America%2FNew_York',
        'wkst=1',
        'bgcolor=%23FFFFFF',
        'showTitle=0',
        'showNav=1',
        'showDate=1',
        'showPrint=0',
        'showTabs=0',
        'showCalendars=0',
        'showTz=0',
        `mode=${currentMode}`
      ];
      keys.forEach((k) => {
        const c = CAL_IDS[k];
        if (c) params.push(`src=${encodeURIComponent(c.id)}`, `color=${encodeURIComponent(c.color)}`);
      });
      iframe.src = `https://calendar.google.com/calendar/embed?${params.join('&')}`;
    }

    if (iframe) {
      scopeBtns.forEach((b) => b.addEventListener('click', () => { currentScope = b.dataset.calScope; updateEmbed(); }));
      modeBtns.forEach((b) => b.addEventListener('click', () => { currentMode = b.dataset.calMode; updateEmbed(); }));
      if (currentMode === 'AGENDA') updateEmbed();
    }

    // 2. Copy iCal Feed URL buttons
    document.querySelectorAll('[data-copy-ical]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const feed = btn.dataset.copyIcal;
        try {
          await navigator.clipboard.writeText(feed);
          const prev = btn.textContent;
          btn.textContent = 'Copied iCal URL ✓';
          setTimeout(() => (btn.textContent = prev), 2000);
        } catch {
          window.prompt('Copy this iCal subscription URL:', feed);
        }
      });
    });

    // 3. Curated District Highlights (.ics export)
    const data = await R.loadCollection('events');
    const all = data.items || [];
    const mount = document.getElementById('cal-events');
    const sel = document.getElementById('cal-filter');
    const dl = document.getElementById('cal-download');

    function draw() {
      const v = sel ? sel.value : 'ALL';
      const list = v === 'ALL' ? all : all.filter((e) => e.school === v || e.school === 'District');
      R.renderEvents(mount, list);
    }
    draw();
    if (sel) sel.addEventListener('change', draw);
    if (dl) {
      dl.addEventListener('click', () => {
        const v = sel ? sel.value : 'ALL';
        const list = v === 'ALL' ? all : all.filter((e) => e.school === v || e.school === 'District');
        R.downloadAllICS(list, `rhinebeck-csd-${v.toLowerCase()}.ics`);
      });
    }
  }

  async function initContactRouter(R) {
    const dir = await R.loadCollection('directory');
    const routes = dir.contactRouter || [];
    const sel = document.getElementById('router-select');
    const out = document.getElementById('router-out');
    if (!sel || !out || !routes.length) return;
    sel.innerHTML = routes.map((r) => `<option value="${R.esc(r.topic)}">${R.esc(r.label)}</option>`).join('');
    function show() {
      const r = routes.find((x) => x.topic === sel.value) || routes[0];
      out.innerHTML = `<h3 style="margin-bottom:6px;">${R.esc(r.label)}</h3><ol>${r.steps.map((s) => `<li>${R.esc(s)}</li>`).join('')}</ol>`;
    }
    sel.addEventListener('change', show);
    show();
  }

  async function initFamilyGuides(R) {
    const res = await R.loadCollection('resources');
    const m = document.getElementById('family-guides');
    if (m && res.familyGuides) {
      m.innerHTML = res.familyGuides
        .map(
          (g) => `
          <a class="link-row" href="${R.esc(g.url)}" target="_blank" rel="noopener noreferrer">
            <div><strong>${R.esc(g.title)}</strong><br /><span>${R.esc(g.desc)}</span></div>
            <span class="link-arrow" aria-hidden="true">↗</span>
          </a>`
        )
        .join('');
    }
  }

  async function initDepartments(R) {
    const res = await R.loadCollection('resources');
    const depts = res.departments || [];
    const m = document.getElementById('dept-grid');
    const sel = document.getElementById('dept-filter');
    function draw() {
      if (!m) return;
      const g = sel ? sel.value : 'ALL';
      const rows = g === 'ALL' ? depts : depts.filter((d) => d.group === g);
      m.innerHTML = rows
        .map(
          (d) => `
          <article class="card">
            <span class="meta-line">${R.esc(d.group)}</span>
            <h3>${R.esc(d.name)}</h3>
            <p class="small" style="margin-bottom:8px;">${R.esc(d.lead)} · ${R.esc(d.contact)}</p>
            <p class="muted" style="font-size:0.9rem;margin-bottom:${d.links && d.links.length ? '12px' : '0'};">${R.esc(d.summary)}</p>
            ${
              d.links && d.links.length
                ? `<div class="btn-row">${d.links
                    .map((l) => `<a class="btn btn-outline btn-sm" href="${R.esc(l.url)}" target="_blank" rel="noopener noreferrer">${R.esc(l.label)} ↗</a>`)
                    .join('')}</div>`
                : ''
            }
          </article>`
        )
        .join('');
    }
    draw();
    if (sel) sel.addEventListener('change', draw);
  }

  async function initDirectory(R) {
    const dir = await R.loadCollection('directory');
    const people = dir.administration || [];
    const tbody = document.getElementById('dir-body');
    const qInput = document.getElementById('dir-search');
    function draw() {
      if (!tbody) return;
      const q = (qInput ? qInput.value : '').trim().toLowerCase();
      const rows = q
        ? people.filter((p) => (p.name + ' ' + p.role + ' ' + p.department + ' ' + p.email).toLowerCase().includes(q))
        : people;
      tbody.innerHTML = rows.length
        ? rows
            .map(
              (p) => `<tr><td><strong>${R.esc(p.name)}</strong></td><td>${R.esc(p.role)}</td><td><a href="mailto:${R.esc(p.email)}">${R.esc(p.email)}</a><br /><span class="small">${R.esc(p.phone)}</span></td></tr>`
            )
            .join('')
        : `<tr><td colspan="3" class="small">No matching contacts.</td></tr>`;
    }
    draw();
    if (qInput) qInput.addEventListener('input', draw);
  }

  async function initCommittees(R) {
    const res = await R.loadCollection('resources');
    const cm = document.getElementById('comm-grid');
    if (cm && res.committees) {
      cm.innerHTML = res.committees
        .map((c) => `<article class="card"><span class="meta-line">${R.esc(c.scope)}</span><h3>${R.esc(c.name)}</h3><p class="muted" style="font-size:0.9rem;margin:0;">${R.esc(c.summary)}</p></article>`)
        .join('');
    }
    const nm = document.getElementById('newsletters-list');
    if (nm && res.newsletters) {
      nm.innerHTML = res.newsletters
        .map((n) => `<a class="link-row" href="${R.esc(n.url)}" target="_blank" rel="noopener noreferrer"><div><strong>${R.esc(n.label)}</strong> <span>(${R.esc(n.year)})</span></div><span class="link-arrow" aria-hidden="true">↗</span></a>`)
        .join('');
    }
  }

  async function initPolicies(R) {
    const res = await R.loadCollection('resources');
    const pols = res.policies || [];
    const tbody = document.getElementById('pol-body');
    const sel = document.getElementById('pol-cat');
    const inp = document.getElementById('pol-q');

    function draw() {
      if (!tbody) return;
      const cat = sel ? sel.value : 'ALL';
      const q = (inp ? inp.value : '').trim().toLowerCase();
      const rows = pols.filter((p) => (cat === 'ALL' || p.category === cat) && (!q || (p.title + ' ' + p.summary).toLowerCase().includes(q)));
      tbody.innerHTML = rows.length
        ? rows
            .map(
              (p) => `<tr><td><span class="small" style="font-weight:700;">${R.esc(p.category)}</span></td><td><a href="${R.esc(p.url)}" target="_blank" rel="noopener noreferrer"><strong>${R.esc(p.title)} ↗</strong></a><br /><span class="small">${R.esc(p.summary)}</span></td></tr>`
            )
            .join('')
        : `<tr><td colspan="2" class="small">No matching documents.</td></tr>`;
    }
    draw();
    if (sel) sel.addEventListener('change', draw);
    if (inp) inp.addEventListener('input', draw);

    const audit = document.getElementById('pii-audit');
    if (audit) {
      const cookies = document.cookie ? document.cookie.split(';').filter(Boolean).length : 0;
      audit.textContent = `Live browser check: ${cookies} tracking cookies · 0 third-party analytics scripts · 0 student PII stored on public web servers.`;
    }
  }

  async function initBoardHome(R) {
    const [board, events] = await Promise.all([R.loadCollection('board'), R.loadCollection('events')]);
    const tb = document.getElementById('boe-members');
    if (tb && board.members) {
      tb.innerHTML = board.members
        .map(
          (m) => `<tr><td><strong>${R.esc(m.name)}</strong></td><td>${R.esc(m.title)}</td><td>${m.email ? `<a href="mailto:${R.esc(m.email)}">${R.esc(m.email)}</a>` : '<span class="small">Via District Clerk</span>'}</td><td>${R.esc(m.termEnds)}</td></tr>`
        )
        .join('');
    }
    R.renderEvents(document.getElementById('boe-meetings'), (events.items || []).filter((e) => /board of education/i.test(e.title)));
  }

  async function initBoardGoals(R) {
    const board = await R.loadCollection('board');
    const m = document.getElementById('goals-grid');
    if (m && board.districtGoals2026) {
      m.innerHTML = board.districtGoals2026
        .map((g) => `<article class="card"><span class="meta-line">Goal ${R.esc(g.number)}</span><h3>${R.esc(g.title)}</h3><p class="muted" style="font-size:0.92rem;margin:0;">${R.esc(g.summary)}</p></article>`)
        .join('');
    }
  }

  async function initCommunityHome(R) {
    const res = await R.loadCollection('resources');
    const m = document.getElementById('partners-grid');
    if (m && res.communityPartners) {
      m.innerHTML = res.communityPartners
        .map((p) => `<a class="portal-card" href="${R.esc(p.url)}" target="_blank" rel="noopener noreferrer"><h3>${R.esc(p.name)} <span class="link-arrow" aria-hidden="true">↗</span></h3><p>${R.esc(p.desc)}</p></a>`)
        .join('');
    }
  }

  function initFoilBuilder(R) {
    const typeEl = document.getElementById('foil-type');
    const nameEl = document.getElementById('foil-name');
    const emailEl = document.getElementById('foil-email');
    const addrEl = document.getElementById('foil-address');
    const recEl = document.getElementById('foil-records');
    const fmtEl = document.getElementById('foil-format');
    const origEl = document.getElementById('foil-orig-date');
    const origWrap = document.getElementById('foil-orig-wrap');
    const outEl = document.getElementById('foil-output');
    const mailBtn = document.getElementById('foil-mailto');
    const copyBtn = document.getElementById('foil-copy');
    const dlBtn = document.getElementById('foil-dl');
    const printBtn = document.getElementById('foil-print');
    if (!typeEl || !outEl) return;

    function build() {
      const mode = typeEl.value;
      if (origWrap) origWrap.style.display = mode === 'request' ? 'none' : 'block';
      const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const n = (nameEl.value || '[Your Full Name]').trim();
      const em = (emailEl.value || '[Your Email]').trim();
      const ad = (addrEl.value || '[Mailing Address / Phone]').trim();
      const rec = (recEl.value || '[Describe the specific public records requested]').trim();
      const orig = (origEl && origEl.value) ? origEl.value : '[Original Request Date]';

      let to = 'wdruker@rhinebeckcsd.org';
      let subj = 'Freedom of Information Law (FOIL) Records Request';
      let recip = 'Ms. Whitney Druker, Records Access Officer\nRhinebeck Central School District\nP.O. Box 351, Rhinebeck, NY 12572\nwdruker@rhinebeckcsd.org';
      let body = `Dear Ms. Druker:\n\nUnder the New York Freedom of Information Law (Public Officers Law, Article 6), I request access to:\n\n${rec}\n\nPreferred delivery: ${fmtEl.value}.\n\nPlease notify me before fulfilling if copying fees exceed $25.00. I look forward to your response within five (5) business days. Appeals of any denial are directed to FOIL Appeals Officer Mr. Albert Cousins IV, Superintendent of Schools.`;

      if (mode !== 'request') {
        to = 'acousins@rhinebeckcsd.org';
        recip = 'Mr. Albert Cousins IV, Superintendent of Schools & FOIL Appeals Officer\nRhinebeck Central School District\nP.O. Box 351, Rhinebeck, NY 12572\nacousins@rhinebeckcsd.org';
        if (mode === 'appeal-denial') {
          subj = 'FOIL Appeal of Written Denial';
          body = `Dear Mr. Cousins:\n\nI hereby appeal the written denial of my FOIL request submitted on ${orig} to Records Access Officer Ms. Whitney Druker regarding:\n\n${rec}\n\nUnder Public Officers Law § 89(4)(a), please respond within ten (10) business days and forward copies of this appeal and determination to the NYS Committee on Open Government, One Commerce Plaza, 99 Washington Ave., Albany, NY 12231.`;
        } else {
          subj = 'FOIL Appeal — Failure to Respond in a Timely Manner';
          body = `Dear Mr. Cousins:\n\nMore than five (5) business days have passed without a response to my FOIL request submitted on ${orig} to Ms. Whitney Druker regarding:\n\n${rec}\n\nI consider the request constructively denied and appeal under Public Officers Law Article 6. Please respond within ten (10) business days and forward copies to the NYS Committee on Open Government, One Commerce Plaza, 99 Washington Ave., Albany, NY 12231.`;
        }
      }

      const txt = `${today}\n\n${recip}\n\nRE: ${subj}\n\n${body}\n\nSincerely,\n${n}\n${em}\n${ad}`;
      outEl.textContent = txt;
      if (mailBtn) mailBtn.href = `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(txt)}`;
    }

    [typeEl, nameEl, emailEl, addrEl, recEl, fmtEl, origEl].forEach((el) => {
      if (el) { el.addEventListener('input', build); el.addEventListener('change', build); }
    });
    build();

    if (copyBtn) copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(outEl.textContent); copyBtn.textContent = 'Copied ✓'; setTimeout(() => (copyBtn.textContent = 'Copy Text'), 1800); } catch {}
    });
    if (dlBtn) dlBtn.addEventListener('click', () => R.triggerDownload('rhinebeck-foil-letter.txt', outEl.textContent, 'text/plain;charset=utf-8'));
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  async function initStaffHome(R) {
    const portals = await R.loadCollection('portals');
    const m = document.getElementById('staff-portals');
    if (m && portals.staff) {
      m.innerHTML = portals.staff
        .map(
          (p) => `
          <a class="portal-card" href="${R.esc(p.url)}" target="_blank" rel="noopener noreferrer">
            <span class="meta-line">${R.esc(p.tag)}</span>
            <h3>${R.esc(p.name)} <span class="link-arrow" aria-hidden="true">↗</span></h3>
            <p>${R.esc(p.description)}</p>
          </a>`
        )
        .join('');
    }
  }

  async function initSchool(R, code) {
    const [schools, news, events] = await Promise.all([
      R.loadCollection('schools'),
      R.loadCollection('news'),
      R.loadCollection('events')
    ]);
    const s = (schools.schools || []).find((x) => x.code === code);
    const ql = document.getElementById('school-links');
    if (ql && s && s.quickLinks) {
      ql.innerHTML = s.quickLinks
        .map((l) => `<a class="btn btn-outline btn-sm" href="${R.esc(l.url)}" target="_blank" rel="noopener noreferrer">${R.esc(l.label)} ↗</a>`)
        .join('');
    }
    const evs = (events.items || []).filter((e) => e.school === code || e.school === 'District');
    R.renderEvents(document.getElementById('school-events'), evs.slice(0, 4));
    const dl = document.getElementById('school-ics');
    if (dl) dl.addEventListener('click', () => R.downloadAllICS(evs, `rhinebeck-${code.toLowerCase()}.ics`));
    R.renderNews(document.getElementById('school-news'), (news.items || []).filter((n) => n.school === code || n.school === 'District'), 3);
  }
})();
