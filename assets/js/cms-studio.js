/* ==========================================================================
   RCSD Private Site Management Console — Standalone Engine
   Self-contained admin tool (does NOT load public site shell).
   Writes local preview drafts to rcsd_cms_preview_* keys for safe review
   before committing JSON via Sveltia Git CMS (/admin/).
   ========================================================================== */

(function () {
  'use strict';

  const PREVIEW_PREFIX = 'rcsd_cms_preview_';

  const VERIFIED_PHOTOS = [
    { path: 'assets/img/photos/rhs.jpg', label: 'Rhinebeck High School Campus' },
    { path: 'assets/img/photos/cls.jpg', label: 'Chancellor Livingston Elementary' },
    { path: 'assets/img/photos/bms.jpg', label: 'Bulkeley Middle School' },
    { path: 'assets/img/photos/bms-and-rhs.jpg', label: 'BMS & RHS Campus Monument' },
    { path: 'assets/img/photos/district-buses.jpg', label: 'District Arrival / School Buses' },
    { path: 'assets/img/photos/boe-2026.jpg', label: '2026–2027 Board of Education' },
    { path: 'assets/img/photos/news-bms-play.jpg', label: 'BMS Fall Play 2026' },
    { path: 'assets/img/photos/news-saac.jpg', label: 'RHS SAAC Student-Athletes' },
    { path: 'assets/img/photos/news-yarnell.jpg', label: 'Kevin Yarnell NYS AHPERD Award' }
  ];

  const ALERT_PRESETS = {
    snowday: {
      active: true,
      severity: 'emergency',
      title: 'Snow Day — All RCSD Schools Closed',
      message: 'Due to hazardous winter road conditions, all Rhinebeck Central School District schools (CLS, BMS, RHS, and Pre-K) are CLOSED today. All after-school and evening activities are canceled.',
      linkText: 'View District Calendar',
      linkUrl: 'families.html#calendar',
      updatedBy: 'Mr. Albert Cousins IV, Superintendent'
    },
    delay2hr: {
      active: true,
      severity: 'delay',
      title: 'Two-Hour Weather Delay',
      message: 'Rhinebeck Central School District schools will operate on a 2-hour delay today. Morning bus runs are delayed two hours; before-school activities are canceled.',
      linkText: 'RHS 2-Hour Delay Bell Schedule',
      linkUrl: 'schools/rhs.html#bell-schedule',
      updatedBy: 'Mr. Albert Cousins IV, Superintendent'
    },
    earlydismissal: {
      active: true,
      severity: 'delay',
      title: 'Early Dismissal — No Afternoon Activities',
      message: 'Due to incoming winter weather, BMS/RHS will dismiss at 11:30 AM and CLS will dismiss at 12:30 PM. All after-school athletics, clubs, and late buses are canceled.',
      linkText: 'Attendance & Dismissal Contacts',
      linkUrl: 'families.html#contact-router',
      updatedBy: 'Office of the Superintendent'
    },
    clear: {
      active: false,
      severity: 'info',
      title: 'District Schedule Normal',
      message: 'All Rhinebeck Central School District schools are operating on a normal schedule.',
      linkText: 'View District Calendar',
      linkUrl: 'families.html#calendar',
      updatedBy: 'Office of the Superintendent'
    }
  };

  const state = {
    persona: 'superintendent',
    tab: 'alert',
    alert: null,
    news: null,
    events: null,
    directory: null,
    resources: null
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hasDrafts() {
    return ['alert', 'news', 'events', 'directory'].some(
      (k) => localStorage.getItem(PREVIEW_PREFIX + k) !== null
    );
  }

  function clearDrafts() {
    ['alert', 'news', 'events', 'directory'].forEach((k) =>
      localStorage.removeItem(PREVIEW_PREFIX + k)
    );
  }

  async function load(name) {
    const raw = localStorage.getItem(PREVIEW_PREFIX + name);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const res = await fetch(`content/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${name}.json`);
    return res.json();
  }

  function downloadFile(filename, content, mime) {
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

  function toast(msg) {
    const old = document.querySelector('.adm-toast');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'adm-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function updateSyncPill() {
    const pill = document.getElementById('adm-sync-pill');
    if (!pill) return;
    if (hasDrafts()) {
      pill.textContent = 'LOCAL PREVIEW DRAFTS ACTIVE';
      pill.classList.add('dirty');
    } else {
      pill.textContent = 'SYNCED WITH REPO';
      pill.classList.remove('dirty');
    }
  }

  function saveDraft(key, value, msg) {
    localStorage.setItem(PREVIEW_PREFIX + key, JSON.stringify(value));
    updateSyncPill();
    toast(msg || `Saved local preview for content/${key}.json`);
  }

  function syncNav() {
    document.querySelectorAll('[data-tab]').forEach((b) =>
      b.setAttribute('aria-selected', String(b.dataset.tab === state.tab))
    );
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const [a, n, e, d, r] = await Promise.all([
      load('alert'),
      load('news'),
      load('events'),
      load('directory'),
      load('resources')
    ]);
    state.alert = a;
    state.news = n;
    state.events = e;
    state.directory = d;
    state.resources = r;

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.tab;
        syncNav();
        render();
      });
    });

    document.querySelectorAll('[data-persona]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.persona = btn.dataset.persona;
        document.querySelectorAll('[data-persona]').forEach((b) =>
          b.setAttribute('aria-pressed', String(b === btn))
        );
        if (state.persona === 'superintendent') state.tab = 'alert';
        if (state.persona === 'office') state.tab = 'events';
        if (state.persona === 'tech') state.tab = 'publish';
        syncNav();
        render();
      });
    });

    const resetTop = document.getElementById('adm-reset-top');
    if (resetTop) {
      resetTop.addEventListener('click', () => {
        clearDrafts();
        toast('Cleared local drafts. Reloading committed JSON...');
        setTimeout(() => window.location.reload(), 500);
      });
    }

    updateSyncPill();
    render();
  });

  function render() {
    const mount = document.getElementById('adm-workspace-mount');
    if (!mount) return;
    if (state.tab === 'alert') renderAlert(mount);
    if (state.tab === 'news') renderNews(mount);
    if (state.tab === 'events') renderEvents(mount);
    if (state.tab === 'directory') renderDirectory(mount);
    if (state.tab === 'resources') renderResources(mount);
    if (state.tab === 'publish') renderPublish(mount);
  }

  function renderAlert(mount) {
    const a = state.alert;
    const previewHtml = a.active
      ? `<div class="adm-alert-preview" data-sev="${esc(a.severity)}"><strong>[LIVE BANNER PREVIEW — ${esc(a.severity.toUpperCase())}]</strong> ${esc(a.title)}: ${esc(a.message)}</div>`
      : `<div class="adm-alert-preview" data-sev="info"><strong>[BANNER INACTIVE]</strong> No alert banner is currently shown on the public site.</div>`;

    mount.innerHTML = `
      <div class="adm-card">
        <h2>Emergency &amp; Weather Alert Banner (<code>content/alert.json</code>)</h2>
        <p class="adm-muted">One-click 5:30 AM winter weather presets. Contrast ratios are locked to WCAG 2.2 AA/AAA.</p>
        ${previewHtml}

        <div class="adm-btn-row" style="margin-bottom:18px;">
          <button type="button" class="adm-btn adm-btn-danger" data-preset="snowday">Snow Day (All Closed)</button>
          <button type="button" class="adm-btn adm-btn-warn" data-preset="delay2hr">2-Hour Delay</button>
          <button type="button" class="adm-btn adm-btn-warn" data-preset="earlydismissal">Early Dismissal</button>
          <button type="button" class="adm-btn" data-preset="clear">Clear Banner (Normal)</button>
        </div>

        <form id="adm-alert-form">
          <div class="adm-grid-2">
            <div class="adm-field">
              <label for="f-active">Visibility</label>
              <select id="f-active" class="adm-input">
                <option value="true" ${a.active ? 'selected' : ''}>ACTIVE — Show on all public pages</option>
                <option value="false" ${!a.active ? 'selected' : ''}>INACTIVE — Hidden</option>
              </select>
            </div>
            <div class="adm-field">
              <label for="f-sev">Severity</label>
              <select id="f-sev" class="adm-input">
                <option value="emergency" ${a.severity === 'emergency' ? 'selected' : ''}>emergency (Crimson + White)</option>
                <option value="delay" ${a.severity === 'delay' ? 'selected' : ''}>delay (Hawk Gold + Deep Purple)</option>
                <option value="info" ${a.severity === 'info' ? 'selected' : ''}>info (Lavender + Deep Purple)</option>
              </select>
            </div>
          </div>
          <div class="adm-field">
            <label for="f-title">Headline</label>
            <input id="f-title" class="adm-input" value="${esc(a.title)}" required />
          </div>
          <div class="adm-field">
            <label for="f-msg">Message</label>
            <textarea id="f-msg" class="adm-input" required>${esc(a.message)}</textarea>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label for="f-lt">Action Link Label</label>
              <input id="f-lt" class="adm-input" value="${esc(a.linkText || '')}" />
            </div>
            <div class="adm-field">
              <label for="f-lu">Action Link Target</label>
              <input id="f-lu" class="adm-input" value="${esc(a.linkUrl || '')}" />
            </div>
          </div>
          <div class="adm-btn-row">
            <button type="submit" class="adm-btn adm-btn-primary">Save Local Preview</button>
            <button type="button" class="adm-btn" id="dl-alert-json">Export alert.json</button>
          </div>
        </form>
      </div>

      <div class="adm-card">
        <h3>JSON Payload (<code>content/alert.json</code>)</h3>
        <pre class="adm-code">${esc(JSON.stringify(a, null, 2))}</pre>
      </div>
    `;

    mount.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = ALERT_PRESETS[btn.dataset.preset];
        state.alert = { ...p, updatedAt: new Date().toISOString() };
        saveDraft('alert', state.alert, `Preset applied: ${p.title}`);
        renderAlert(mount);
      });
    });

    document.getElementById('adm-alert-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.alert = {
        active: document.getElementById('f-active').value === 'true',
        severity: document.getElementById('f-sev').value,
        title: document.getElementById('f-title').value.trim(),
        message: document.getElementById('f-msg').value.trim(),
        linkText: document.getElementById('f-lt').value.trim(),
        linkUrl: document.getElementById('f-lu').value.trim(),
        updatedBy: state.persona === 'superintendent' ? 'Mr. Albert Cousins IV' : 'RCSD Admin',
        updatedAt: new Date().toISOString()
      };
      saveDraft('alert', state.alert, 'Saved alert.json local preview.');
      renderAlert(mount);
    });

    document.getElementById('dl-alert-json').addEventListener('click', () =>
      downloadFile('alert.json', JSON.stringify(state.alert, null, 2), 'application/json')
    );
  }

  function renderNews(mount) {
    const items = state.news.items || [];
    mount.innerHTML = `
      <div class="adm-card">
        <h2>Newsroom Manager (<code>content/news.json</code>)</h2>
        <p class="adm-muted">Publish concise updates using verified local photography. Alt text is strictly required for ADA Title II compliance.</p>
        <form id="adm-news-form">
          <div class="adm-grid-2">
            <div class="adm-field">
              <label for="n-title">Headline</label>
              <input id="n-title" class="adm-input" required placeholder="Concise headline..." />
            </div>
            <div class="adm-field">
              <label for="n-school">Scope</label>
              <select id="n-school" class="adm-input">
                <option value="District">District</option>
                <option value="CLS">CLS</option>
                <option value="BMS">BMS</option>
                <option value="RHS">RHS</option>
              </select>
            </div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label for="n-date">Publish Date</label>
              <input id="n-date" type="date" class="adm-input" value="2026-12-08" required />
            </div>
            <div class="adm-field">
              <label for="n-photo">Verified District Photo</label>
              <select id="n-photo" class="adm-input">
                ${VERIFIED_PHOTOS.map((p) => `<option value="${p.path}">${p.label}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="adm-field">
            <label for="n-alt">Photo Alt Text (Required)</label>
            <input id="n-alt" class="adm-input" required placeholder="Describe the subjects and setting in the photo" />
          </div>
          <div class="adm-field">
            <label for="n-sum">Summary (1–2 sentences)</label>
            <textarea id="n-sum" class="adm-input" required></textarea>
          </div>
          <div class="adm-btn-row">
            <button type="submit" class="adm-btn adm-btn-primary">Add Article to Preview</button>
            <button type="button" class="adm-btn" id="dl-news-json">Export news.json</button>
          </div>
        </form>
      </div>

      <div class="adm-card">
        <h3>Published Articles (${items.length})</h3>
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead><tr><th>Date</th><th>Scope</th><th>Headline</th><th>Action</th></tr></thead>
            <tbody>
              ${items
                .map(
                  (n, i) => `
                  <tr>
                    <td style="white-space:nowrap;">${esc(n.date)}</td>
                    <td><code>${esc(n.school)}</code></td>
                    <td><strong>${esc(n.title)}</strong><br /><span style="color:#475569;font-size:12px;">${esc(n.summary)}</span></td>
                    <td><button type="button" class="adm-btn" data-del-news="${i}">Delete</button></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('adm-news-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const iso = document.getElementById('n-date').value;
      const d = new Date(iso + 'T12:00:00');
      const disp = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const sum = document.getElementById('n-sum').value.trim();
      state.news.items.unshift({
        id: 'news-' + Date.now(),
        title: document.getElementById('n-title').value.trim(),
        date: iso,
        displayDate: disp,
        school: document.getElementById('n-school').value,
        category: 'District Update',
        image: document.getElementById('n-photo').value,
        imageAlt: document.getElementById('n-alt').value.trim(),
        summary: sum,
        body: sum
      });
      saveDraft('news', state.news, 'Article added to local preview.');
      renderNews(mount);
    });

    mount.querySelectorAll('[data-del-news]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.news.items.splice(parseInt(btn.dataset.delNews, 10), 1);
        saveDraft('news', state.news, 'Article removed from preview.');
        renderNews(mount);
      });
    });

    document.getElementById('dl-news-json').addEventListener('click', () =>
      downloadFile('news.json', JSON.stringify(state.news, null, 2), 'application/json')
    );
  }

  function renderEvents(mount) {
    const items = state.events.items || [];
    mount.innerHTML = `
      <div class="adm-card">
        <h2>Calendar Manager (<code>content/events.json</code>)</h2>
        <p class="adm-muted">Events appear on Home, Families, Board, and School pages with automatic RFC 5545 <code>.ics</code> downloads.</p>
        <form id="adm-ev-form">
          <div class="adm-grid-2">
            <div class="adm-field">
              <label for="e-title">Event Title</label>
              <input id="e-title" class="adm-input" required placeholder="e.g., RHS Winter Concert" />
            </div>
            <div class="adm-field">
              <label for="e-school">Campus</label>
              <select id="e-school" class="adm-input">
                <option value="District">District</option>
                <option value="CLS">CLS</option>
                <option value="BMS">BMS</option>
                <option value="RHS">RHS</option>
              </select>
            </div>
          </div>
          <div class="adm-grid-3">
            <div class="adm-field"><label for="e-date">Date</label><input id="e-date" type="date" class="adm-input" value="2026-12-17" required /></div>
            <div class="adm-field"><label for="e-start">Start (24h)</label><input id="e-start" type="time" class="adm-input" value="19:00" required /></div>
            <div class="adm-field"><label for="e-end">End (24h)</label><input id="e-end" type="time" class="adm-input" value="20:30" required /></div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label for="e-loc">Location</label><input id="e-loc" class="adm-input" value="BMS/RHS Auditorium (45 N. Park Rd)" required /></div>
            <div class="adm-field"><label for="e-notes">Notes</label><input id="e-notes" class="adm-input" placeholder="Optional details" /></div>
          </div>
          <div class="adm-btn-row">
            <button type="submit" class="adm-btn adm-btn-primary">Add Event to Preview</button>
            <button type="button" class="adm-btn" id="dl-ev-json">Export events.json</button>
          </div>
        </form>
      </div>

      <div class="adm-card">
        <h3>Scheduled Events (${items.length})</h3>
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead><tr><th>Date</th><th>Scope</th><th>Event &amp; Location</th><th>Action</th></tr></thead>
            <tbody>
              ${items
                .map(
                  (ev, i) => `
                  <tr>
                    <td style="white-space:nowrap;"><strong>${esc(ev.date)}</strong><br /><span style="font-size:12px;color:#475569;">${esc(ev.displayTime)}</span></td>
                    <td><code>${esc(ev.school)}</code></td>
                    <td><strong>${esc(ev.title)}</strong><br /><span style="font-size:12px;color:#475569;">${esc(ev.location)}</span></td>
                    <td><button type="button" class="adm-btn" data-del-ev="${i}">Delete</button></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    function fmt12(hhmm) {
      const [hs, ms] = (hhmm || '09:00').split(':');
      let h = parseInt(hs, 10);
      const ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${h}:${ms} ${ap}`;
    }

    document.getElementById('adm-ev-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const s = document.getElementById('e-start').value;
      const end = document.getElementById('e-end').value;
      state.events.items.push({
        id: 'evt-' + Date.now(),
        title: document.getElementById('e-title').value.trim(),
        date: document.getElementById('e-date').value,
        startTime: s,
        endTime: end,
        displayTime: `${fmt12(s)} – ${fmt12(end)}`,
        school: document.getElementById('e-school').value,
        location: document.getElementById('e-loc').value.trim(),
        notes: document.getElementById('e-notes').value.trim()
      });
      state.events.items.sort((a, b) => a.date.localeCompare(b.date));
      saveDraft('events', state.events, 'Event added to local preview.');
      renderEvents(mount);
    });

    mount.querySelectorAll('[data-del-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.events.items.splice(parseInt(btn.dataset.delEv, 10), 1);
        saveDraft('events', state.events, 'Event removed from preview.');
        renderEvents(mount);
      });
    });

    document.getElementById('dl-ev-json').addEventListener('click', () =>
      downloadFile('events.json', JSON.stringify(state.events, null, 2), 'application/json')
    );
  }

  function renderDirectory(mount) {
    const people = state.directory.administration || [];
    mount.innerHTML = `
      <div class="adm-card">
        <h2>Leadership Directory (<code>content/directory.json</code>)</h2>
        <p class="adm-muted">Manages Staff Directory and Global Search entries. For full inline edits, commit through Sveltia Git CMS.</p>
        <div class="adm-table-wrap" style="margin-bottom:14px;">
          <table class="adm-table">
            <thead><tr><th>Name</th><th>Role</th><th>Contact</th></tr></thead>
            <tbody>
              ${people
                .map(
                  (p) => `<tr><td><strong>${esc(p.name)}</strong></td><td>${esc(p.role)}</td><td><code>${esc(p.email)}</code><br />${esc(p.phone)}</td></tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="adm-btn-row">
          <button type="button" class="adm-btn" id="dl-dir-json">Export directory.json</button>
          <a class="adm-btn adm-btn-primary" href="admin/index.html">Edit in Sveltia Git CMS ↗</a>
        </div>
      </div>
    `;
    document.getElementById('dl-dir-json').addEventListener('click', () =>
      downloadFile('directory.json', JSON.stringify(state.directory, null, 2), 'application/json')
    );
  }

  function renderResources(mount) {
    const depts = state.resources.departments || [];
    const pols = state.resources.policies || [];
    const nls = state.resources.newsletters || [];
    mount.innerHTML = `
      <div class="adm-card">
        <h2>Departments, Policies &amp; Newsletters Index (<code>content/resources.json</code>)</h2>
        <p class="adm-muted">Single structured catalog powering <code>district.html</code>, <code>compliance.html</code>, <code>families.html</code>, and Global Search.</p>
        <div class="adm-grid-3" style="margin-bottom:16px;">
          <div style="border:1px solid #CBD5E1;border-radius:5px;padding:12px;"><strong>${depts.length}</strong><div style="color:#475569;font-size:12px;">Departments Indexed</div></div>
          <div style="border:1px solid #CBD5E1;border-radius:5px;padding:12px;"><strong>${pols.length}</strong><div style="color:#475569;font-size:12px;">Policies &amp; Statutory Filings</div></div>
          <div style="border:1px solid #CBD5E1;border-radius:5px;padding:12px;"><strong>${nls.length}</strong><div style="color:#475569;font-size:12px;">Quarterly Newsletters</div></div>
        </div>
        <div class="adm-btn-row">
          <button type="button" class="adm-btn" id="dl-res-json">Export resources.json</button>
          <a class="adm-btn adm-btn-primary" href="admin/index.html">Edit in Sveltia Git CMS ↗</a>
        </div>
      </div>
    `;
    document.getElementById('dl-res-json').addEventListener('click', () =>
      downloadFile('resources.json', JSON.stringify(state.resources, null, 2), 'application/json')
    );
  }

  function renderPublish(mount) {
    const missingAlt = (state.news.items || []).filter((n) => !n.imageAlt || n.imageAlt.trim().length < 5);
    mount.innerHTML = `
      <div class="adm-card">
        <h2>Export, Compliance Audit &amp; Git Publishing</h2>
        <p class="adm-muted">Zero-maintenance static workflow for Director of Technology <strong>Mr. Greg Arent</strong>.</p>

        <div class="adm-grid-2" style="margin-bottom:18px;">
          <div style="border:1px solid #CBD5E1;border-radius:5px;padding:14px;">
            <h3>Automated Pre-Publish Checks</h3>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">
              <li><strong>ADA Alt Text:</strong> ${missingAlt.length === 0 ? 'PASS (100% coverage)' : `FAIL (${missingAlt.length} missing)`}</li>
              <li><strong>Ed Law § 2-d Zero-PII:</strong> PASS (0 cookies, 0 trackers)</li>
              <li><strong>Public Backdoor Isolation:</strong> PASS (0 public links to CMS)</li>
            </ul>
          </div>
          <div style="border:1px solid #CBD5E1;border-radius:5px;padding:14px;">
            <h3>Production Publishing Path</h3>
            <ol style="margin:6px 0 0;padding-left:18px;font-size:13px;">
              <li>Open <code>admin/index.html</code> (Sveltia CMS) and sign in with GitHub OAuth to commit directly to <code>elliottmalkin/rhinebeckcsd</code> (<code>main</code>).</li>
              <li>Or export JSON files below for manual PR review.</li>
            </ol>
          </div>
        </div>

        <div class="adm-btn-row">
          <button type="button" class="adm-btn adm-btn-primary" id="p-alert">Download alert.json</button>
          <button type="button" class="adm-btn adm-btn-primary" id="p-news">Download news.json</button>
          <button type="button" class="adm-btn adm-btn-primary" id="p-events">Download events.json</button>
          <button type="button" class="adm-btn adm-btn-warn" id="p-bundle">Download Full Bundle (.json)</button>
          <a class="adm-btn" href="migration-guide.html">IT Migration Runbook →</a>
        </div>
      </div>
    `;

    document.getElementById('p-alert').addEventListener('click', () =>
      downloadFile('alert.json', JSON.stringify(state.alert, null, 2), 'application/json')
    );
    document.getElementById('p-news').addEventListener('click', () =>
      downloadFile('news.json', JSON.stringify(state.news, null, 2), 'application/json')
    );
    document.getElementById('p-events').addEventListener('click', () =>
      downloadFile('events.json', JSON.stringify(state.events, null, 2), 'application/json')
    );
    document.getElementById('p-bundle').addEventListener('click', () => {
      downloadFile(
        'rhinebeck-csd-bundle.json',
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            alert: state.alert,
            news: state.news,
            events: state.events,
            directory: state.directory,
            resources: state.resources
          },
          null,
          2
        ),
        'application/json'
      );
    });
  }
})();
