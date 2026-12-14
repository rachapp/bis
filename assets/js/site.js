/* ==========================================================
   SLRI SPS-BD (Beamline Development at SPS) — shared layout (header, footer, theme, icons)
   Every page sets <body data-page="..." data-root="./ or ../">
   so links work whether the site lives at / or /bis/.
   All links are relative: never start a link with "/".
   ========================================================== */

(function () {
  const body = document.body;
  const ROOT = body.dataset.root || './';
  const PAGE = body.dataset.page || '';

  /* ---------- theme (dark default, remembered per viewer) ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  // light by default, like the SLRI main site; dark only if the viewer chose it
  document.documentElement.dataset.theme = store.get('bis-theme') === 'dark' ? 'dark' : 'light';

  /* ---------- language: English default, Thai on request (remembered per viewer) ----------
     Static text: give an element data-th="…ข้อความไทย…" and it is swapped in when Thai is on.
     Scripts: use L('English', 'ไทย'); a missing Thai string falls back to English.          */
  const LANG = store.get('bis-lang') === 'th' ? 'th' : 'en';
  window.LANG = LANG;
  window.L = (en, th) => (LANG === 'th' && th ? th : en);
  document.documentElement.lang = LANG;
  if (LANG === 'th') document.querySelectorAll('[data-th]').forEach((el) => { el.innerHTML = el.dataset.th; });
  if (LANG === 'th') document.querySelectorAll('[data-th-placeholder]').forEach((el) => { el.placeholder = el.dataset.thPlaceholder; });

  /* ---------- icons (inline SVG, stroke = currentColor) ---------- */
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  window.BIS_ICONS = {
    team: I('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 13.8c2.9.2 5.5 2 5.5 5.2"/>'),
    project: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>'),
    pub: I('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>'),
    lab: I('<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>'),
    km: I('<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/><path d="M9 8h6"/>'),
    sim: I('<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>'),
    dash: I('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'),
    detector: I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M4 14h16M9 4v16M14 4v16"/>'),
    motion: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5 19 19M5 19l2.5-2.5M16.5 7.5 19 5"/>'),
    optics: I('<path d="M2 12h6"/><path d="M8 12l8-6"/><path d="M14 3.5 18 8.5"/><path d="M16 6l6 0"/>'),
    vacuum: I('<circle cx="12" cy="12" r="8"/><path d="M12 12 16 8"/><path d="M8 16h8"/>'),
    daq: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10v4M11 9v6M15 11v2M19 10v4"/>'),
    code: I('<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'),
    game: I('<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>'),
    layers: I('<path d="M12 3 2 8l10 5 10-5z"/><path d="m2 12 10 5 10-5"/><path d="m2 16 10 5 10-5"/>'),
    metrology: I('<path d="M3 17h18"/><path d="M3 17c3-6 6-9 9-9s6 3 9 9"/><path d="M12 3v5"/><path d="M9 5.5 12 8l3-2.5"/>'),
    xrr: I('<path d="M3 18h18"/><path d="m4 10 7 7 7-11"/><path d="M11 17V9"/>'),
    stress: I('<path d="M3 15c3-2 6-2 9 0s6 2 9 0"/><path d="M3 19h18"/><path d="m7 7-3 3 3 3M17 7l3 3-3 3"/>'),
    gallery: I('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 8"/>'),
    service: I('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: I('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    doc: I('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>'),
    video: I('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  };

  // main menu: 5 entries, three with sub-pages (ids match <body data-page>)
  const MENU = [
    { id: 'home', en: 'Home', th: 'หน้าแรก', href: 'index.html' },
    { en: 'About', th: 'เกี่ยวกับเรา', items: [
      ['about', 'About us', 'เกี่ยวกับเรา', 'about.html'],
      ['team', 'Team', 'บุคลากร', 'team.html'],
      ['labs', 'Labs', 'ห้องปฏิบัติการ', 'labs.html'],
      ['join', 'Join us', 'ร่วมงานกับเรา', 'join.html'],
      ['contact', 'Contact', 'ติดต่อเรา', 'about.html#contact'] ] },
    { en: 'Research', th: 'งานวิจัย', items: [
      ['projects', 'Projects', 'โครงการ', 'projects.html'],
      ['publications', 'Publications', 'ผลงานตีพิมพ์', 'publications.html'] ] },
    { en: 'Learn', th: 'เรียนรู้', items: [
      ['km', 'Knowledge base', 'คลังความรู้', 'km.html'],
      ['sims', 'Simulations', 'สื่อจำลอง', 'sims.html'] ] },
    { id: 'news', en: 'News', th: 'ข่าวและกิจกรรม', href: 'news.html' },
    { id: 'dashboard', en: 'Dashboard', th: 'แดชบอร์ด', href: 'dashboard.html' },
  ];
  const navHTML = MENU.map((m, i) => {
    if (!m.items) return `<a class="nav-top${m.id === PAGE ? ' active' : ''}" href="${ROOT}${m.href}"${m.id === PAGE ? ' aria-current="page"' : ''}>${L(m.en, m.th)}</a>`;
    const on = m.items.some(([id]) => id === PAGE);
    return `<div class="nav-group${on ? ' active' : ''}">
      <button class="nav-top" aria-expanded="false" aria-controls="sub${i}">${L(m.en, m.th)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
      <div class="nav-sub" id="sub${i}">${m.items.map(([id, en, th, href]) => `<a href="${ROOT}${href}"${id === PAGE ? ' class="active" aria-current="page"' : ''}>${L(en, th)}</a>`).join('')}</div>
    </div>`;
  }).join('');

  // site mark: a beam stepping through a double-crystal monochromator (fixed exit)
  const mark = `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <defs><linearGradient id="bisLogoGrad" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="27" y2="0"><stop offset="0" stop-color="#afd136"/><stop offset="1" stop-color="#47a2da"/></linearGradient></defs>
      <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#0f2340"/>
      <path d="M5 21 H 12.5 L 19.5 11 H 27" fill="none" stroke="url(#bisLogoGrad)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="9.5" y="22" width="7" height="2.6" rx="1" fill="#fff" transform="rotate(-27 13 23.3)"/>
      <rect x="15.5" y="7.4" width="7" height="2.6" rx="1" fill="#fff" transform="rotate(-27 19 8.7)"/>
    </svg>`;

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container">
      <a class="brand" href="${ROOT}index.html">${mark}
        <span class="brand-text"><b>SLRI · SPS-BD</b><span>${L('Beamline Development at SPS', 'กลุ่มวิจัยและพัฒนาระบบลำเลียงแสง เครื่องกำเนิดแสงสยาม')}</span></span>
      </a>
      <nav class="nav" aria-label="Main">
        ${navHTML}
      </nav>
      <!-- language + theme sit right next to the menu (also on phones, beside the menu button) -->
      <div class="nav-tools">
        <button class="icon-btn lang-btn" aria-label="${L('ภาษาไทย', 'English')}" title="${L('ภาษาไทย', 'English')}">${LANG === 'th' ? 'EN' : 'TH'}</button>
        <button class="icon-btn theme-btn" aria-label="Toggle light/dark mode" title="Toggle light/dark mode"></button>
      </div>
      <button class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false">${BIS_ICONS.menu}</button>
    </div>`;
  body.prepend(header);

  /* utility bar above the header (brand gradient, as on slri.or.th) */
  const util = document.createElement('div');
  util.className = 'util-bar';
  util.innerHTML = `<div class="container"><span>${L('Synchrotron Light Research Institute (Public Organization)', 'สถาบันวิจัยแสงซินโครตรอน (องค์การมหาชน)')}</span>
    <a href="https://www.slri.or.th/en/home/">slri.or.th ↗</a></div>`;
  body.prepend(util);

  const themeBtn = header.querySelector('.theme-btn');
  const paintThemeBtn = () => {
    const light = document.documentElement.dataset.theme === 'light';
    themeBtn.innerHTML = light ? BIS_ICONS.moon : BIS_ICONS.sun;
  };
  paintThemeBtn();
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    store.set('bis-theme', next);
    paintThemeBtn();
    window.dispatchEvent(new CustomEvent('bis-theme'));
  });

  const menuBtn = header.querySelector('.menu-btn');
  const nav = header.querySelector('.nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  // dropdowns: hover on desktop (CSS), click/tap and keyboard everywhere
  const groupsEl = [...header.querySelectorAll('.nav-group')];
  const closeAll = (except) => groupsEl.forEach((g) => { if (g !== except) { g.classList.remove('open'); g.querySelector('.nav-top').setAttribute('aria-expanded', 'false'); } });
  groupsEl.forEach((g) => g.querySelector('.nav-top').addEventListener('click', (e) => {
    e.stopPropagation(); const open = !g.classList.contains('open'); closeAll(g);
    g.classList.toggle('open', open); e.currentTarget.setAttribute('aria-expanded', String(open));
  }));
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  header.querySelector('.lang-btn').addEventListener('click', () => { store.set('bis-lang', LANG === 'th' ? 'en' : 'th'); location.reload(); });

  /* ---------- footer ---------- */
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  const year = new Date().getFullYear();
  footer.innerHTML = `
    <div class="container">
      <div class="cols">
        <div>
          <h4>${L('Beamline Development at SPS', 'กลุ่มวิจัยและพัฒนาระบบลำเลียงแสง เครื่องกำเนิดแสงสยาม')}</h4>
          <p style="margin:0">${L('Beamline Division · Synchrotron Light Research Institute (Public Organization)', 'ฝ่ายระบบลำเลียงแสง · สถาบันวิจัยแสงซินโครตรอน (องค์การมหาชน)')}<br>
          ${L('111 University Avenue, Muang District,<br>Nakhon Ratchasima 30000, Thailand', '111 ถนนมหาวิทยาลัย ตำบลสุรนารี อำเภอเมือง<br>จังหวัดนครราชสีมา 30000')}</p>
          <p style="margin:10px 0 0"><a href="${ROOT}about.html#contact">${L('Contact us →', 'ติดต่อเรา →')}</a></p>
        </div>
        <div>
          <h4>${L('Group', 'กลุ่มวิจัย')}</h4>
          <ul>
            <li><a href="${ROOT}about.html">${L('About us', 'เกี่ยวกับเรา')}</a></li>
            <li><a href="${ROOT}team.html">${L('Team', 'บุคลากร')}</a></li>
            <li><a href="${ROOT}projects.html">${L('Projects', 'โครงการ')}</a></li>
            <li><a href="${ROOT}publications.html">${L('Publications', 'ผลงานตีพิมพ์')}</a></li>
            <li><a href="${ROOT}news.html">${L('News & activities', 'ข่าวและกิจกรรม')}</a></li>
            <li><a href="${ROOT}join.html">${L('Join us', 'ร่วมงานกับเรา')}</a></li>
          </ul>
        </div>
        <div>
          <h4>${L('Learn & links', 'เรียนรู้และลิงก์')}</h4>
          <ul>
            <li><a href="${ROOT}km.html">${L('Knowledge base', 'คลังความรู้')}</a></li>
            <li><a href="${ROOT}sims.html">${L('Simulations', 'สื่อจำลอง')}</a></li>
            <li><a href="https://www.slri.or.th">${L('SLRI main website', 'เว็บไซต์ สซ.')}</a></li>
            <li><a href="https://www.slri.or.th">${L('Beamtime & industry services (SLRI)', 'ขอใช้แสงและบริการอุตสาหกรรม (สซ.)')}</a></li>
          </ul>
        </div>
      </div>
      <div class="bottom">
        <span>© ${year} ${L('Synchrotron Light Research Institute (Public Organization)', 'สถาบันวิจัยแสงซินโครตรอน (องค์การมหาชน)')}</span>
        <span>${(() => { const B = window.BIS, c = B && B.group && B.team.find((p) => p.email && p.email.split('@')[0] === B.group.contact);
          return c ? `${L('Website admin', 'ผู้ดูแลเว็บไซต์')}: <a href="mailto:${c.email}">${c.email}</a> · ` : ''; })()}<span class="mono">v0.2</span></span>
      </div>
    </div>`;
  body.append(footer);
})();

/* small helpers shared by pages */
window.h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
