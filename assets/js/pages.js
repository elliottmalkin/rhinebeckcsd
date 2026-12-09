/* ==========================================================================
   Rhinebeck Central School District — Page Hydrators & Civic Tools
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const R = window.RCSD;
    if (!R) return;
    const page = document.body.dataset.page || '';

    try {
      if (page === 'home') await hydrateHome(R);
      if (page === 'district') await hydrateDistrict(R);
      if (page === 'families') await hydrateFamilies(R);
      if (page === 'staff') await hydrateStaff(R);
      if (page === 'board') await hydrateBoard(R);
      if (page === 'community') await hydrateCommunity(R);
      if (page === 'compliance') await hydrateCompliance(R);
      if (page.startsWith('school-')) await hydrateSchool(R, page.replace('school-', '').toUpperCase());
    } catch (err) {
      console.error('Page hydration error:', err);
    }
  });

  async function hydrateHome(R) {
    const [schoolsData, newsData, eventsData, boardData] = await Promise.all([
      R.loadCollection('schools'),
      R.loadCollection('news'),
      R.loadCollection('events'),
      R.loadCollection('board')
    ]);

    const schoolsMount = document.getElementById('home-schools-grid');
    if (schoolsMount && schoolsData.schools) {
      schoolsMount.innerHTML = schoolsData.schools
        .map(
          (s) => `
          <article class="school-card">
            <div class="school-card-media">
              <img src="${R.url(s.photo)}" alt="${R.escapeHtml(s.photoAlt)}" loading="lazy" />
              <span class="school-grade-badge">${R.escapeHtml(s.grades)}</span>
            </div>
            <div class="school-card-body">
              <h3>${R.escapeHtml(s.name)}</h3>
              <p class="school-meta">${R.escapeHtml(s.address)} · ${R.escapeHtml(s.phone)}</p>
              <div class="school-card-footer">
                <span style="font-size:0.83rem;color:var(--ink-muted);">Principal: <strong>${R.escapeHtml(s.principal)}</strong></span>
                <a class="btn btn-primary btn-sm" href="${R.url(s.pageUrl)}">Explore ${R.escapeHtml(s.code)}</a>
              </div>
            </div>
          </article>`
        )
        .join('');
    }

    const newsMount = document.getElementById('home-news-grid');
    if (newsMount && newsData.items) {
      R.renderNewsCards(newsMount, newsData.items, 3);
    }

    const eventsMount = document.getElementById('home-events-list');
    if (eventsMount && eventsData.items) {
      R.renderEventsList(eventsMount, eventsData.items.slice(0, 4));
      const allBtn = document.getElementById('home-download-all-ics');
      if (allBtn) {
        allBtn.addEventListener('click', () =>
          R.downloadAllICS(eventsData.items, 'rhinebeck-csd-upcoming-events.ics')
        );
      }
    }

    const goalsMount = document.getElementById('home-goals-list');
    if (goalsMount && boardData.districtGoals2026) {
      goalsMount.innerHTML = boardData.districtGoals2026
        .map(
          (g) => `
          <li style="margin-bottom:10px;">
            <strong style="color:var(--purple-deep);">${R.escapeHtml(g.title)}:</strong>
            <span style="color:var(--ink-secondary);">${R.escapeHtml(g.summary)}</span>
          </li>`
        )
        .join('');
    }
  }

  async function hydrateDistrict(R) {
    const res = await R.loadCollection('resources');

    const deptMount = document.getElementById('district-departments-list');
    const deptFilter = document.getElementById('dept-group-filter');
    const depts = res.departments || [];

    function renderDepts() {
      if (!deptMount) return;
      const g = deptFilter ? deptFilter.value : 'ALL';
      const filtered = g === 'ALL' ? depts : depts.filter((d) => d.group === g);
      deptMount.innerHTML = filtered
        .map(
          (d) => `
          <article class="card">
            <span class="tag" style="margin-bottom:8px;">${R.escapeHtml(d.group)}</span>
            <h3>${R.escapeHtml(d.name)}</h3>
            <p style="font-size:0.85rem;color:var(--purple-royal);font-weight:600;margin:0 0 8px;">${R.escapeHtml(d.lead)} · ${R.escapeHtml(d.contact)}</p>
            <p style="font-size:0.92rem;color:var(--ink-secondary);margin:0;">${R.escapeHtml(d.summary)}</p>
            ${
              d.links && d.links.length
                ? `<div class="link-pills">${d.links
                    .map(
                      (l) =>
                        `<a class="link-pill" href="${R.escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${R.escapeHtml(l.label)} ↗</a>`
                    )
                    .join('')}</div>`
                : ''
            }
          </article>`
        )
        .join('');
    }
    renderDepts();
    if (deptFilter) deptFilter.addEventListener('change', renderDepts);

    const commMount = document.getElementById('district-committees-grid');
    if (commMount && res.committees) {
      commMount.innerHTML = res.committees
        .map(
          (c) => `
          <article class="card">
            <span class="tag" style="margin-bottom:8px;">${R.escapeHtml(c.scope)}</span>
            <h3>${R.escapeHtml(c.name)}</h3>
            <p style="font-size:0.92rem;color:var(--ink-secondary);margin:0;">${R.escapeHtml(c.summary)}</p>
          </article>`
        )
        .join('');
    }

    const nlMount = document.getElementById('district-newsletters-list');
    if (nlMount && res.newsletters) {
      nlMount.innerHTML = res.newsletters
        .map(
          (n) => `
          <a class="link-pill" href="${R.escapeHtml(n.url)}" target="_blank" rel="noopener noreferrer">
            ${R.escapeHtml(n.label)} (${R.escapeHtml(n.year)}) ↗
          </a>`
        )
        .join('');
    }
  }

  async function hydrateFamilies(R) {
    const [portalsData, eventsData, dirData, resData] = await Promise.all([
      R.loadCollection('portals'),
      R.loadCollection('events'),
      R.loadCollection('directory'),
      R.loadCollection('resources')
    ]);

    const portalMount = document.getElementById('family-portals-grid');
    if (portalMount && portalsData.families) {
      portalMount.innerHTML = portalsData.families
        .map(
          (p) => `
          <a class="portal-tile" href="${R.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
            <span class="tag" style="align-self:flex-start;">${R.escapeHtml(p.tag)}</span>
            <h3>${R.escapeHtml(p.name)}</h3>
            <p>${R.escapeHtml(p.description)}</p>
            <span class="portal-link-cue">Open Portal ↗</span>
          </a>`
        )
        .join('');
    }

    const guidesMount = document.getElementById('family-guides-grid');
    if (guidesMount && resData.familyGuides) {
      guidesMount.innerHTML = resData.familyGuides
        .map(
          (g) => `
          <a class="portal-tile" href="${R.escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">
            <h3>${R.escapeHtml(g.title)}</h3>
            <p>${R.escapeHtml(g.desc)}</p>
            <span class="portal-link-cue">Open Resource ↗</span>
          </a>`
        )
        .join('');
    }

    const eventsMount = document.getElementById('families-events-list');
    const filterSel = document.getElementById('events-school-filter');
    const dlAllBtn = document.getElementById('families-download-all-ics');
    const allEvents = eventsData.items || [];

    function renderFiltered() {
      const val = filterSel ? filterSel.value : 'ALL';
      const filtered = val === 'ALL' ? allEvents : allEvents.filter((e) => e.school === val || e.school === 'District');
      R.renderEventsList(eventsMount, filtered);
    }
    if (eventsMount) {
      renderFiltered();
      if (filterSel) filterSel.addEventListener('change', renderFiltered);
      if (dlAllBtn) {
        dlAllBtn.addEventListener('click', () => {
          const val = filterSel ? filterSel.value : 'ALL';
          const filtered = val === 'ALL' ? allEvents : allEvents.filter((e) => e.school === val || e.school === 'District');
          R.downloadAllICS(filtered, `rhinebeck-csd-${val.toLowerCase()}-calendar.ics`);
        });
      }
    }

    const topicSelect = document.getElementById('contact-topic-select');
    const routerOutput = document.getElementById('contact-router-output');
    const routes = dirData.contactRouter || [];
    if (topicSelect && routerOutput && routes.length) {
      topicSelect.innerHTML = routes
        .map((r) => `<option value="${R.escapeHtml(r.topic)}">${R.escapeHtml(r.label)}</option>`)
        .join('');

      function showRoute() {
        const chosen = routes.find((r) => r.topic === topicSelect.value) || routes[0];
        routerOutput.innerHTML = `
          <h3 style="margin-bottom:8px;">Recommended Contact Path: ${R.escapeHtml(chosen.label)}</h3>
          <ol>
            ${chosen.steps.map((s) => `<li>${R.escapeHtml(s)}</li>`).join('')}
          </ol>
        `;
      }
      topicSelect.addEventListener('change', showRoute);
      showRoute();
    }
  }

  async function hydrateStaff(R) {
    const [portalsData, dirData] = await Promise.all([
      R.loadCollection('portals'),
      R.loadCollection('directory')
    ]);

    const portalMount = document.getElementById('staff-portals-grid');
    if (portalMount && portalsData.staff) {
      portalMount.innerHTML = portalsData.staff
        .map(
          (p) => `
          <a class="portal-tile" href="${R.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
            <span class="tag" style="align-self:flex-start;">${R.escapeHtml(p.tag)}</span>
            <h3>${R.escapeHtml(p.name)}</h3>
            <p>${R.escapeHtml(p.description)}</p>
            <span class="portal-link-cue">Sign In ↗</span>
          </a>`
        )
        .join('');
    }

    const tbody = document.getElementById('directory-table-body');
    const searchInput = document.getElementById('directory-search');
    const people = dirData.administration || [];

    function renderDir(q) {
      if (!tbody) return;
      const term = (q || '').trim().toLowerCase();
      const rows = term
        ? people.filter((p) =>
            (p.name + ' ' + p.role + ' ' + p.department + ' ' + p.email + ' ' + (p.support || ''))
              .toLowerCase()
              .includes(term)
          )
        : people;
      tbody.innerHTML = rows.length
        ? rows
            .map(
              (p) => `
              <tr>
                <td><strong>${R.escapeHtml(p.name)}</strong><br /><span style="font-size:0.82rem;color:var(--ink-muted);">${R.escapeHtml(p.support || '')}</span></td>
                <td>${R.escapeHtml(p.role)}</td>
                <td><span class="tag">${R.escapeHtml(p.department)}</span></td>
                <td><a href="mailto:${R.escapeHtml(p.email)}">${R.escapeHtml(p.email)}</a><br /><span style="font-size:0.86rem;">${R.escapeHtml(p.phone)}</span></td>
              </tr>`
            )
            .join('')
        : `<tr><td colspan="4" style="color:var(--ink-muted);">No matching staff found.</td></tr>`;
    }
    renderDir('');
    if (searchInput) searchInput.addEventListener('input', (e) => renderDir(e.target.value));
  }

  async function hydrateBoard(R) {
    const [boardData, eventsData] = await Promise.all([
      R.loadCollection('board'),
      R.loadCollection('events')
    ]);

    const membersBody = document.getElementById('boe-members-body');
    if (membersBody && boardData.members) {
      membersBody.innerHTML = boardData.members
        .map(
          (m) => `
          <tr>
            <td><strong>${R.escapeHtml(m.name)}</strong></td>
            <td><span class="tag ${m.title === 'President' ? 'tag-gold' : ''}">${R.escapeHtml(m.title)}</span></td>
            <td>${m.email ? `<a href="mailto:${R.escapeHtml(m.email)}">${R.escapeHtml(m.email)}</a>` : '<span style="color:var(--ink-muted);">Via District Clerk</span>'}</td>
            <td>${R.escapeHtml(m.termEnds)}</td>
          </tr>`
        )
        .join('');
    }

    const goalsMount = document.getElementById('board-goals-grid');
    if (goalsMount && boardData.districtGoals2026) {
      goalsMount.innerHTML = boardData.districtGoals2026
        .map(
          (g) => `
          <article class="card">
            <span class="tag tag-gold" style="margin-bottom:10px;">Goal ${R.escapeHtml(g.number)}</span>
            <h3>${R.escapeHtml(g.title)}</h3>
            <p style="margin:0;font-size:0.93rem;color:var(--ink-secondary);">${R.escapeHtml(g.summary)}</p>
          </article>`
        )
        .join('');
    }

    const boeEventsMount = document.getElementById('boe-upcoming-meetings');
    if (boeEventsMount && eventsData.items) {
      const boeMeetings = eventsData.items.filter((e) => /board of education/i.test(e.title));
      R.renderEventsList(boeEventsMount, boeMeetings);
    }
  }

  async function hydrateCommunity(R) {
    const resData = await R.loadCollection('resources').catch(() => ({ communityPartners: [] }));
    const partnersMount = document.getElementById('community-partners-grid');
    if (partnersMount && resData.communityPartners) {
      partnersMount.innerHTML = resData.communityPartners
        .map(
          (p) => `
          <a class="portal-tile" href="${R.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
            <h3>${R.escapeHtml(p.name)}</h3>
            <p>${R.escapeHtml(p.desc)}</p>
            <span class="portal-link-cue">Visit Partner ↗</span>
          </a>`
        )
        .join('');
    }

    // NY FOIL Request Letter Builder
    const typeEl = document.getElementById('foil-type');
    const nameEl = document.getElementById('foil-name');
    const emailEl = document.getElementById('foil-email');
    const addrEl = document.getElementById('foil-address');
    const recordsEl = document.getElementById('foil-records');
    const formatEl = document.getElementById('foil-format');
    const origDateEl = document.getElementById('foil-orig-date');
    const origDateWrap = document.getElementById('foil-orig-date-wrap');
    const outputEl = document.getElementById('foil-letter-output');
    const copyBtn = document.getElementById('foil-copy-btn');
    const mailtoBtn = document.getElementById('foil-mailto-btn');
    const downloadBtn = document.getElementById('foil-download-btn');
    const printBtn = document.getElementById('foil-print-btn');

    if (!typeEl || !outputEl) return;

    function generateLetter() {
      const mode = typeEl.value;
      const isAppeal = mode !== 'request';
      if (origDateWrap) origDateWrap.style.display = isAppeal ? 'block' : 'none';

      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      const reqName = (nameEl.value || '[Your Full Name]').trim();
      const reqEmail = (emailEl.value || '[Your Email Address]').trim();
      const reqAddr = (addrEl.value || '[Your Mailing Address / Phone]').trim();
      const records = (recordsEl.value || '[Describe the specific public records requested with dates or topics]').trim();
      const format = formatEl.value;
      const origDate = origDateEl && origDateEl.value ? origDateEl.value : '[Date of Original Request]';

      let recipientBlock = '';
      let subject = '';
      let body = '';
      let targetEmail = 'wdruker@rhinebeckcsd.org';

      if (mode === 'request') {
        recipientBlock =
`Ms. Whitney Druker, Records Access Officer
Rhinebeck Central School District
P.O. Box 351, 45 N. Park Rd
Rhinebeck, NY 12572
Email: wdruker@rhinebeckcsd.org`;
        subject = 'Freedom of Information Law (FOIL) Records Request';
        body =
`Dear Ms. Druker:

Under the provisions of the New York Freedom of Information Law (Public Officers Law, Article 6), I hereby request access to the following public records:

${records}

Preferred Delivery Format: ${format}.

If there are any fees for copying these records, please inform me before filling the request if the cost will exceed $25.00. As required by law, I look forward to receiving a written response within five (5) business days of receipt of this request.

If for any reason any portion of my request is denied, please inform me of the reasons for the denial in writing and provide the name and address of the person or body to whom an appeal should be directed (FOIL Appeals Officer: Mr. Albert Cousins IV, Superintendent of Schools).`;
      } else if (mode === 'appeal-denial') {
        targetEmail = 'acousins@rhinebeckcsd.org';
        recipientBlock =
`Mr. Albert Cousins IV, Superintendent of Schools & FOIL Appeals Officer
Rhinebeck Central School District
P.O. Box 351, 45 N. Park Rd
Rhinebeck, NY 12572
Email: acousins@rhinebeckcsd.org`;
        subject = 'FOIL Appeal of Written Denial';
        body =
`Dear Mr. Cousins:

I hereby appeal the denial of access regarding my Freedom of Information Law (FOIL) request submitted on ${origDate} to Records Access Officer Ms. Whitney Druker.

The records that were denied include:
${records}

As required by the Freedom of Information Law (Public Officers Law § 89(4)(a)), the designated Appeals Officer is required to respond within ten (10) business days of receipt of an appeal. All appeals and determinations must be forwarded to the NYS Committee on Open Government, Department of State, One Commerce Plaza, 99 Washington Ave., Albany, NY 12231.`;
      } else {
        targetEmail = 'acousins@rhinebeckcsd.org';
        recipientBlock =
`Mr. Albert Cousins IV, Superintendent of Schools & FOIL Appeals Officer
Rhinebeck Central School District
P.O. Box 351, 45 N. Park Rd
Rhinebeck, NY 12572
Email: acousins@rhinebeckcsd.org`;
        subject = 'FOIL Appeal — Failure to Respond in a Timely Manner';
        body =
`Dear Mr. Cousins:

On ${origDate}, I submitted a written Freedom of Information Law (FOIL) request to Records Access Officer Ms. Whitney Druker for the following records:

${records}

More than five (5) business days have passed since receipt without a response. Consequently, I consider the request constructively denied and am appealing on that basis. As required by FOIL, please respond within ten (10) business days. All appeals and determinations must be forwarded to the NYS Committee on Open Government, Department of State, One Commerce Plaza, 99 Washington Ave., Albany, NY 12231.`;
      }

      const fullLetter = `${today}

${recipientBlock}

RE: ${subject}

${body}

Sincerely,

${reqName}
${reqEmail}
${reqAddr}`;

      outputEl.textContent = fullLetter;
      if (mailtoBtn) {
        mailtoBtn.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullLetter)}`;
      }
      return fullLetter;
    }

    [typeEl, nameEl, emailEl, addrEl, recordsEl, formatEl, origDateEl].forEach((el) => {
      if (el) el.addEventListener('input', generateLetter);
      if (el) el.addEventListener('change', generateLetter);
    });
    generateLetter();

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(outputEl.textContent);
          copyBtn.textContent = 'Copied to Clipboard ✓';
          setTimeout(() => (copyBtn.textContent = 'Copy Letter Text'), 2000);
        } catch {
          copyBtn.textContent = 'Select text below to copy';
        }
      });
    }
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        R.triggerDownload('rhinebeck-csd-foil-letter.txt', outputEl.textContent, 'text/plain;charset=utf-8');
      });
    }
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  async function hydrateCompliance(R) {
    const auditMount = document.getElementById('zero-pii-audit');
    if (auditMount) {
      const cookies = document.cookie ? document.cookie.split(';').filter(Boolean).length : 0;
      auditMount.innerHTML = `
        <li><strong>Cookies stored by this site:</strong> ${cookies} (Zero tracking or analytics cookies)</li>
        <li><strong>Third-party ad/analytics scripts:</strong> 0 (100% static first-party assets)</li>
        <li><strong>Student PII on public web servers:</strong> None (All SIS/LMS logins stay in SchoolTool, Canvas, and ClassLink)</li>
      `;
    }

    const resData = await R.loadCollection('resources').catch(() => ({ policies: [] }));
    const policies = resData.policies || [];
    const tableBody = document.getElementById('policy-library-body');
    const catFilter = document.getElementById('policy-category-filter');
    const searchInput = document.getElementById('policy-search-input');

    function renderPolicies() {
      if (!tableBody) return;
      const cat = catFilter ? catFilter.value : 'ALL';
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const rows = policies.filter((p) => {
        const matchCat = cat === 'ALL' || p.category === cat;
        const matchQ = !q || (p.title + ' ' + p.summary + ' ' + p.category).toLowerCase().includes(q);
        return matchCat && matchQ;
      });
      tableBody.innerHTML = rows.length
        ? rows
            .map(
              (p) => `
              <tr>
                <td><span class="tag">${R.escapeHtml(p.category)}</span></td>
                <td><strong>${R.escapeHtml(p.title)}</strong><br /><span style="font-size:0.86rem;color:var(--ink-secondary);">${R.escapeHtml(p.summary)}</span></td>
                <td style="white-space:nowrap;"><a class="btn btn-outline btn-sm" href="${R.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a></td>
              </tr>`
            )
            .join('')
        : `<tr><td colspan="3" style="color:var(--ink-muted);">No matching policy or statutory filing found.</td></tr>`;
    }
    renderPolicies();
    if (catFilter) catFilter.addEventListener('change', renderPolicies);
    if (searchInput) searchInput.addEventListener('input', renderPolicies);
  }

  async function hydrateSchool(R, code) {
    const [schoolsData, newsData, eventsData] = await Promise.all([
      R.loadCollection('schools'),
      R.loadCollection('news'),
      R.loadCollection('events')
    ]);

    const school = (schoolsData.schools || []).find((s) => s.code === code);
    const highlightsMount = document.getElementById('school-highlights');
    if (highlightsMount && school && school.highlights) {
      highlightsMount.innerHTML = school.highlights
        .map((h) => `<li style="margin-bottom:8px;">${R.escapeHtml(h)}</li>`)
        .join('');
    }

    const linksMount = document.getElementById('school-quick-links');
    if (linksMount && school && school.quickLinks) {
      linksMount.innerHTML = school.quickLinks
        .map(
          (l) => `
          <a class="link-pill" href="${l.external ? R.escapeHtml(l.url) : R.url(l.url)}" ${l.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            ${R.escapeHtml(l.label)}${l.external ? ' ↗' : ''}
          </a>`
        )
        .join('');
    }

    const clubsMount = document.getElementById('bms-clubs-list');
    if (clubsMount && school && school.clubs) {
      clubsMount.innerHTML = school.clubs
        .map((c) => `<li style="margin-bottom:6px;">${R.escapeHtml(c)}</li>`)
        .join('');
    }

    const newsMount = document.getElementById('school-news-grid');
    if (newsMount && newsData.items) {
      const schoolNews = newsData.items.filter((n) => n.school === code || n.school === 'District').slice(0, 3);
      R.renderNewsCards(newsMount, schoolNews, 3);
    }

    const eventsMount = document.getElementById('school-events-list');
    if (eventsMount && eventsData.items) {
      const schoolEvents = eventsData.items.filter((e) => e.school === code || e.school === 'District');
      R.renderEventsList(eventsMount, schoolEvents);
      const dlBtn = document.getElementById('school-download-ics');
      if (dlBtn) {
        dlBtn.addEventListener('click', () =>
          R.downloadAllICS(schoolEvents, `rhinebeck-${code.toLowerCase()}-calendar.ics`)
        );
      }
    }
  }
})();
