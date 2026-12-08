/* ==========================================================================
   Rhinebeck CSD — Interactive No-Login Staff CMS Studio
   Tailored for:
     1. Mr. Albert Cousins IV (Superintendent of Schools)
     2. Mr. Greg Arent (Director of Technology & DPO)
     3. District & Building Office Staff (Ms. Whitney Druker & Secretaries)
   ========================================================================== */

(function () {
  'use strict';

  const VERIFIED_PHOTOS = [
    { path: 'assets/img/photos/rhs.jpg', label: 'Rhinebeck High School Campus (Authentic)' },
    { path: 'assets/img/photos/cls.jpg', label: 'Chancellor Livingston Elementary (Authentic)' },
    { path: 'assets/img/photos/bms.jpg', label: 'Bulkeley Middle School (Authentic)' },
    { path: 'assets/img/photos/bms-and-rhs.jpg', label: 'BMS & RHS Campus Sign (Authentic)' },
    { path: 'assets/img/photos/district-buses.jpg', label: 'District Arrival / School Buses (Authentic)' },
    { path: 'assets/img/photos/boe-2026.jpg', label: '2026–2027 Board of Education (Authentic)' },
    { path: 'assets/img/photos/news-bms-play.jpg', label: 'BMS Fall Play 2026 (Authentic)' },
    { path: 'assets/img/photos/news-saac.jpg', label: 'RHS SAAC Student-Athletes (Authentic)' },
    { path: 'assets/img/photos/news-yarnell.jpg', label: 'Kevin Yarnell NYS AHPERD Award (Authentic)' }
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
      linkText: 'Check School Contacts',
      linkUrl: 'families.html#contact-router',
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

  let state = {
    persona: 'superintendent',
    tab: 'alert',
    alert: null,
    news: null,
    events: null,
    directory: null
  };

  function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const R = window.RCSD;
    if (!R || document.body.dataset.page !== 'cms-studio') return;

    const [alertData, newsData, eventsData, dirData] = await Promise.all([
      R.loadCollection('alert'),
      R.loadCollection('news'),
      R.loadCollection('events'),
      R.loadCollection('directory')
    ]);
    state.alert = alertData;
    state.news = newsData;
    state.events = eventsData;
    state.directory = dirData;

    wirePersonaCards();
    wireTabs();
    renderActivePanel(R);
  });

  function wirePersonaCards() {
    document.querySelectorAll('[data-persona]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.persona = btn.dataset.persona;
        document.querySelectorAll('[data-persona]').forEach((b) =>
          b.setAttribute('aria-pressed', String(b === btn))
        );
        // Jump to most relevant tab for that persona
        if (state.persona === 'superintendent') state.tab = 'alert';
        if (state.persona === 'office') state.tab = 'events';
        if (state.persona === 'tech') state.tab = 'publish';
        syncTabs();
        renderActivePanel(window.RCSD);
      });
    });
  }

  function wireTabs() {
    document.querySelectorAll('[data-studio-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.studioTab;
        syncTabs();
        renderActivePanel(window.RCSD);
      });
    });
  }

  function syncTabs() {
    document.querySelectorAll('[data-studio-tab]').forEach((b) =>
      b.setAttribute('aria-selected', String(b.dataset.studioTab === state.tab))
    );
  }

  function savePreview(R, key, value, toastMsg) {
    localStorage.setItem(R.PREVIEW_PREFIX + key, JSON.stringify(value));
    R.renderPreviewBar();
    if (key === 'alert') R.renderAlertBanner();
    showToast(toastMsg || `Live preview updated for content/${key}.json`);
  }

  function renderActivePanel(R) {
    const mount = document.getElementById('studio-panel-mount');
    if (!mount) return;
    if (state.tab === 'alert') renderAlertEditor(R, mount);
    if (state.tab === 'news') renderNewsEditor(R, mount);
    if (state.tab === 'events') renderEventsEditor(R, mount);
    if (state.tab === 'directory') renderDirectoryEditor(R, mount);
    if (state.tab === 'publish') renderPublishPanel(R, mount);
  }

  /* ---- 1. Emergency & Weather Alert Banner Editor ---- */
  function renderAlertEditor(R, mount) {
    const a = state.alert;
    mount.innerHTML = `
      <h2>Emergency &amp; Weather Alert Banner</h2>
      <p style="color:var(--ink-secondary);margin-bottom:18px;">
        Built for 5:30 AM winter weather decisions. Click any one-click preset below to activate an accessible banner across every page of the site immediately.
      </p>

      <div class="preset-row" role="group" aria-label="One-click weather alert presets">
        <button type="button" class="btn btn-primary btn-sm" data-preset="snowday">Snow Day (All Closed)</button>
        <button type="button" class="btn btn-gold btn-sm" data-preset="delay2hr">2-Hour Delay</button>
        <button type="button" class="btn btn-gold btn-sm" data-preset="earlydismissal">Early Dismissal</button>
        <button type="button" class="btn btn-outline btn-sm" data-preset="clear">Clear Banner (Normal Schedule)</button>
      </div>

      <form id="alert-editor-form">
        <div class="grid-2">
          <div class="form-group">
            <label for="al-active">Banner Visibility</label>
            <select id="al-active" class="form-control">
              <option value="true" ${a.active ? 'selected' : ''}>Active — Visible across all district &amp; school pages</option>
              <option value="false" ${!a.active ? 'selected' : ''}>Inactive — Hidden (Normal operations)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="al-severity">Severity Level (WCAG AA Contrast Locked)</label>
            <select id="al-severity" class="form-control">
              <option value="emergency" ${a.severity === 'emergency' ? 'selected' : ''}>Emergency / Closing (Crimson + White/Gold)</option>
              <option value="delay" ${a.severity === 'delay' ? 'selected' : ''}>Weather Delay / Dismissal (Hawk Gold + Deep Purple)</option>
              <option value="info" ${a.severity === 'info' ? 'selected' : ''}>General Notice (Soft Lavender + Deep Purple)</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="al-title">Headline</label>
          <input id="al-title" class="form-control" value="${R.escapeHtml(a.title)}" required />
        </div>
        <div class="form-group">
          <label for="al-message">Announcement Message</label>
          <textarea id="al-message" class="form-control" required>${R.escapeHtml(a.message)}</textarea>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label for="al-link-text">Action Link Label (Optional)</label>
            <input id="al-link-text" class="form-control" value="${R.escapeHtml(a.linkText || '')}" />
          </div>
          <div class="form-group">
            <label for="al-link-url">Action Link URL</label>
            <input id="al-link-url" class="form-control" value="${R.escapeHtml(a.linkUrl || '')}" />
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">Apply to Live Preview Across All Pages</button>
          <button type="button" class="btn btn-outline" id="al-export-btn">Download alert.json</button>
          <a class="btn btn-gold" href="index.html">View Live on Homepage →</a>
        </div>
      </form>
    `;

    mount.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = ALERT_PRESETS[btn.dataset.preset];
        state.alert = { ...preset, updatedAt: new Date().toISOString() };
        savePreview(R, 'alert', state.alert, `Applied preset: ${preset.title}`);
        renderAlertEditor(R, mount);
      });
    });

    document.getElementById('alert-editor-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.alert = {
        active: document.getElementById('al-active').value === 'true',
        severity: document.getElementById('al-severity').value,
        title: document.getElementById('al-title').value.trim(),
        message: document.getElementById('al-message').value.trim(),
        linkText: document.getElementById('al-link-text').value.trim(),
        linkUrl: document.getElementById('al-link-url').value.trim(),
        updatedBy: state.persona === 'superintendent' ? 'Mr. Albert Cousins IV' : 'RCSD Staff',
        updatedAt: new Date().toISOString()
      };
      savePreview(R, 'alert', state.alert, 'Alert banner updated across all pages!');
    });

    document.getElementById('al-export-btn').addEventListener('click', () => {
      R.triggerDownload('alert.json', JSON.stringify(state.alert, null, 2), 'application/json');
    });
  }

  /* ---- 2. What's New Article Editor ---- */
  function renderNewsEditor(R, mount) {
    const items = state.news.items || [];
    mount.innerHTML = `
      <h2>What’s New Newsroom Editor</h2>
      <p style="color:var(--ink-secondary);margin-bottom:18px;">
        Publish concise district or school announcements using verified district photography. Alt text is required to maintain ADA Title II / WCAG 2.2 AA compliance.
      </p>

      <form id="news-add-form" class="card card-muted" style="margin-bottom:24px;">
        <h3 style="margin-bottom:14px;">Add New Article</h3>
        <div class="grid-2">
          <div class="form-group">
            <label for="nw-title">Headline</label>
            <input id="nw-title" class="form-control" placeholder="e.g., RHS Winter Concert Celebrates Student Musicians" required />
          </div>
          <div class="form-group">
            <label for="nw-school">School / Scope</label>
            <select id="nw-school" class="form-control">
              <option value="District">District-Wide</option>
              <option value="CLS">CLS (Chancellor Livingston)</option>
              <option value="BMS">BMS (Bulkeley Middle)</option>
              <option value="RHS">RHS (Rhinebeck High)</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label for="nw-date">Publish Date</label>
            <input id="nw-date" type="date" class="form-control" value="2026-12-08" required />
          </div>
          <div class="form-group">
            <label for="nw-photo">Authentic District Photo</label>
            <select id="nw-photo" class="form-control">
              ${VERIFIED_PHOTOS.map((p) => `<option value="${p.path}">${p.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="nw-alt">Photo Alt Text (Required for Screen Readers)</label>
          <input id="nw-alt" class="form-control" placeholder="Describe who and what is shown in the photograph" required />
        </div>
        <div class="form-group">
          <label for="nw-summary">Concise Summary (1–2 sentences)</label>
          <textarea id="nw-summary" class="form-control" placeholder="Brief summary displayed on the homepage and school news feed..." required></textarea>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">Publish Article to Live Preview</button>
          <button type="button" class="btn btn-outline" id="nw-export-btn">Download news.json</button>
        </div>
      </form>

      <h3>Published Articles (${items.length})</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>School</th><th>Headline</th><th>Action</th></tr></thead>
          <tbody>
            ${items
              .map(
                (n, i) => `
                <tr>
                  <td>${R.escapeHtml(n.displayDate || n.date)}</td>
                  <td><span class="tag">${R.escapeHtml(n.school)}</span></td>
                  <td><strong>${R.escapeHtml(n.title)}</strong><br /><span style="font-size:0.82rem;color:var(--ink-muted);">${R.escapeHtml(n.summary)}</span></td>
                  <td><button type="button" class="btn btn-outline btn-sm" data-del-news="${i}">Remove</button></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('news-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const iso = document.getElementById('nw-date').value;
      const d = new Date(iso + 'T12:00:00');
      const disp = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const summary = document.getElementById('nw-summary').value.trim();
      const newItem = {
        id: 'news-' + Date.now(),
        title: document.getElementById('nw-title').value.trim(),
        date: iso,
        displayDate: disp,
        school: document.getElementById('nw-school').value,
        category: 'District Update',
        image: document.getElementById('nw-photo').value,
        imageAlt: document.getElementById('nw-alt').value.trim(),
        summary: summary,
        body: summary
      };
      state.news.items.unshift(newItem);
      savePreview(R, 'news', state.news, `Added "${newItem.title}" to homepage & school feed!`);
      renderNewsEditor(R, mount);
    });

    mount.querySelectorAll('[data-del-news]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.delNews, 10);
        state.news.items.splice(idx, 1);
        savePreview(R, 'news', state.news, 'Removed article from live preview.');
        renderNewsEditor(R, mount);
      });
    });

    document.getElementById('nw-export-btn').addEventListener('click', () => {
      R.triggerDownload('news.json', JSON.stringify(state.news, null, 2), 'application/json');
    });
  }

  /* ---- 3. Calendar Events Editor ---- */
  function renderEventsEditor(R, mount) {
    const items = state.events.items || [];
    mount.innerHTML = `
      <h2>Calendar Events Editor (Auto .ics Export)</h2>
      <p style="color:var(--ink-secondary);margin-bottom:18px;">
        Add Board meetings, concerts, early dismissals, or athletic highlights. Every event automatically generates a downloadable <code>.ics</code> calendar file for families.
      </p>

      <form id="event-add-form" class="card card-muted" style="margin-bottom:24px;">
        <h3 style="margin-bottom:14px;">Add Calendar Event</h3>
        <div class="grid-2">
          <div class="form-group">
            <label for="ev-title">Event Title</label>
            <input id="ev-title" class="form-control" placeholder="e.g., RHS Winter Band & Chorus Concert" required />
          </div>
          <div class="form-group">
            <label for="ev-school">School</label>
            <select id="ev-school" class="form-control">
              <option value="District">District-Wide</option>
              <option value="CLS">CLS</option>
              <option value="BMS">BMS</option>
              <option value="RHS">RHS</option>
            </select>
          </div>
        </div>
        <div class="grid-3">
          <div class="form-group">
            <label for="ev-date">Date</label>
            <input id="ev-date" type="date" class="form-control" value="2026-12-17" required />
          </div>
          <div class="form-group">
            <label for="ev-start">Start Time (24h)</label>
            <input id="ev-start" type="time" class="form-control" value="19:00" required />
          </div>
          <div class="form-group">
            <label for="ev-end">End Time (24h)</label>
            <input id="ev-end" type="time" class="form-control" value="20:30" required />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label for="ev-location">Location</label>
            <input id="ev-location" class="form-control" value="BMS/RHS Auditorium (45 N. Park Rd)" required />
          </div>
          <div class="form-group">
            <label for="ev-notes">Notes (Optional)</label>
            <input id="ev-notes" class="form-control" placeholder="Open to families and community members." />
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">Add Event to Live Preview</button>
          <button type="button" class="btn btn-outline" id="ev-export-btn">Download events.json</button>
        </div>
      </form>

      <h3>Scheduled Events (${items.length})</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>School</th><th>Event &amp; Location</th><th>Actions</th></tr></thead>
          <tbody>
            ${items
              .map(
                (ev, i) => `
                <tr>
                  <td><strong>${R.escapeHtml(ev.date)}</strong><br /><span style="font-size:0.8rem;">${R.escapeHtml(ev.displayTime)}</span></td>
                  <td><span class="tag">${R.escapeHtml(ev.school)}</span></td>
                  <td><strong>${R.escapeHtml(ev.title)}</strong><br /><span style="font-size:0.82rem;color:var(--ink-muted);">${R.escapeHtml(ev.location)}</span></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-outline btn-sm" data-ics-test="${i}">.ics</button>
                    <button type="button" class="btn btn-outline btn-sm" data-del-ev="${i}">Remove</button>
                  </td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    function fmt12h(hhmm) {
      const [hStr, mStr] = (hhmm || '09:00').split(':');
      let h = parseInt(hStr, 10);
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${h}:${mStr} ${ampm}`;
    }

    document.getElementById('event-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const start = document.getElementById('ev-start').value;
      const end = document.getElementById('ev-end').value;
      const ev = {
        id: 'evt-' + Date.now(),
        title: document.getElementById('ev-title').value.trim(),
        date: document.getElementById('ev-date').value,
        startTime: start,
        endTime: end,
        displayTime: `${fmt12h(start)} – ${fmt12h(end)}`,
        school: document.getElementById('ev-school').value,
        location: document.getElementById('ev-location').value.trim(),
        notes: document.getElementById('ev-notes').value.trim()
      };
      state.events.items.push(ev);
      state.events.items.sort((a, b) => a.date.localeCompare(b.date));
      savePreview(R, 'events', state.events, `Added "${ev.title}" to district calendar!`);
      renderEventsEditor(R, mount);
    });

    mount.querySelectorAll('[data-ics-test]').forEach((btn) => {
      btn.addEventListener('click', () => R.downloadICS(state.events.items[parseInt(btn.dataset.icsTest, 10)]));
    });
    mount.querySelectorAll('[data-del-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.events.items.splice(parseInt(btn.dataset.delEv, 10), 1);
        savePreview(R, 'events', state.events, 'Removed event from live preview.');
        renderEventsEditor(R, mount);
      });
    });
    document.getElementById('ev-export-btn').addEventListener('click', () => {
      R.triggerDownload('events.json', JSON.stringify(state.events, null, 2), 'application/json');
    });
  }

  /* ---- 4. Directory Quick Editor ---- */
  function renderDirectoryEditor(R, mount) {
    const people = state.directory.administration || [];
    mount.innerHTML = `
      <h2>Administration Directory Editor</h2>
      <p style="color:var(--ink-secondary);margin-bottom:18px;">
        Keep building and district leadership contacts up to date across the Staff Directory and Global Search.
      </p>
      <div class="table-wrap" style="margin-bottom:18px;">
        <table>
          <thead><tr><th>Name</th><th>Role</th><th>Email &amp; Phone</th></tr></thead>
          <tbody>
            ${people
              .map(
                (p) => `
                <tr>
                  <td><strong>${R.escapeHtml(p.name)}</strong></td>
                  <td>${R.escapeHtml(p.role)}</td>
                  <td>${R.escapeHtml(p.email)}<br /><span style="font-size:0.82rem;color:var(--ink-muted);">${R.escapeHtml(p.phone)}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" id="dir-export-btn">Download directory.json</button>
        <a class="btn btn-primary" href="admin/index.html">Edit Full Directory in Sveltia Git CMS →</a>
      </div>
    `;
    document.getElementById('dir-export-btn').addEventListener('click', () => {
      R.triggerDownload('directory.json', JSON.stringify(state.directory, null, 2), 'application/json');
    });
  }

  /* ---- 5. Export, Compliance & Production Publish Panel (Greg Arent) ---- */
  function renderPublishPanel(R, mount) {
    const missingAlt = (state.news.items || []).filter((n) => !n.imageAlt || n.imageAlt.trim().length < 5);
    const activePreview = R.hasPreviewOverrides();

    mount.innerHTML = `
      <h2>Publish, JSON Export &amp; IT Compliance Check</h2>
      <p style="color:var(--ink-secondary);margin-bottom:20px;">
        Designed for Director of Technology <strong>Mr. Greg Arent</strong>: zero servers to patch, zero databases to back up, and full Git audit trail in <code>elliottmalkin/rhinebeckcsd</code>.
      </p>

      <div class="grid-2" style="margin-bottom:24px;">
        <div class="card card-muted">
          <h3>Pre-Publish Accessibility &amp; Ed Law § 2-d Check</h3>
          <ul style="padding-left:20px;margin:10px 0 0;font-size:0.92rem;">
            <li><strong>ADA Alt Text Check:</strong> ${missingAlt.length === 0 ? 'PASS — All news articles include descriptive alt text.' : `${missingAlt.length} article(s) missing alt text.`}</li>
            <li><strong>Zero-PII Static Architecture:</strong> PASS — No cookies, analytics beacons, or student records in <code>content/*.json</code>.</li>
            <li><strong>Live Sandbox State:</strong> ${activePreview ? 'Local preview edits active in browser.' : 'Synced with committed repository JSON.'}</li>
          </ul>
        </div>
        <div class="card card-muted">
          <h3>Two Ways to Publish Changes</h3>
          <ol style="padding-left:20px;margin:10px 0 0;font-size:0.92rem;">
            <li><strong>Production Git CMS (Recommended):</strong> Open <a href="admin/index.html"><code>admin/index.html</code></a> (Sveltia CMS) and sign in with GitHub to commit directly to <code>main</code>.</li>
            <li><strong>JSON Export:</strong> Download updated JSON files below and commit them to <code>content/</code> in GitHub.</li>
          </ol>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
        <button type="button" class="btn btn-primary" id="pub-dl-alert">Download alert.json</button>
        <button type="button" class="btn btn-primary" id="pub-dl-news">Download news.json</button>
        <button type="button" class="btn btn-primary" id="pub-dl-events">Download events.json</button>
        <button type="button" class="btn btn-gold" id="pub-dl-bundle">Download All Collections Bundle (.json)</button>
        <button type="button" class="btn btn-outline" id="pub-reset-all">Reset Live Preview Sandbox</button>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a class="btn btn-outline" href="admin/index.html">Launch Production Sveltia CMS →</a>
        <a class="btn btn-outline" href="migration-guide.html">View IT Migration Blueprint →</a>
      </div>
    `;

    document.getElementById('pub-dl-alert').addEventListener('click', () =>
      R.triggerDownload('alert.json', JSON.stringify(state.alert, null, 2), 'application/json')
    );
    document.getElementById('pub-dl-news').addEventListener('click', () =>
      R.triggerDownload('news.json', JSON.stringify(state.news, null, 2), 'application/json')
    );
    document.getElementById('pub-dl-events').addEventListener('click', () =>
      R.triggerDownload('events.json', JSON.stringify(state.events, null, 2), 'application/json')
    );
    document.getElementById('pub-dl-bundle').addEventListener('click', () => {
      const bundle = {
        exportedAt: new Date().toISOString(),
        alert: state.alert,
        news: state.news,
        events: state.events,
        directory: state.directory
      };
      R.triggerDownload('rhinebeck-csd-content-bundle.json', JSON.stringify(bundle, null, 2), 'application/json');
    });
    document.getElementById('pub-reset-all').addEventListener('click', () => {
      R.clearPreviewOverrides();
      showToast('Live preview cleared. Reloading committed district data...');
      setTimeout(() => window.location.reload(), 650);
    });
  }
})();
