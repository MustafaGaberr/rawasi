/* eslint-disable */
/* =========================================================================
   RAWASI · Interactive Spatial Journey
   1. Landing: Photorealistic Villa Exterior (أبيان نورث، جدة)
   2. Scroll : Zooms into arched doorway → swings 3D leaves open → walks
               through the transparent arch cutout LIVE into the Grand Hall
               containing 3+ Project Doors (أجدال جدة، صناعية الشمال، بالم هيلز)
   3. Action : Click ANY project door → same 3D door-opening zoom into that
               project's full detail page (and reverse back to the hall)
               OR keep scrolling smoothly past the hall to the Main Homepage!
   ========================================================================= */
(() => {
  'use strict';

  const BASE_PROJECTS = window.RAWASI_PROJECTS || [];
  const EXTRA_PROJECTS = window.RAWASI_EXTRA_PROJECTS || [];
  let expanded = false;
  let PROJECTS = [...BASE_PROJECTS];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeIn = t => t * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pad = n => String(n).padStart(2, '0');
  const ICON = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const statusClass = s => (/قريب/.test(s) ? 'status--soon' : /قيد/.test(s) ? 'status--building' : '');
  const BASE_TITLE = document.title;

  const el = {
    hdr: $('#hdr'), nav: $('#nav'), burger: $('#burger'), drop: $('#navDrop'),
    rail: $('#rail'), railNum: $('#railNum'), railFill: $('#railFill'), railTotal: $('#railTotal'),
    hero: $('#home'), heroStage: $('#heroStage'), heroExterior: $('#heroExterior'),
    heroCamera: $('#heroCamera'), villa: $('#villa'), heroPortal: $('#heroPortal'),
    heroCopy: $('#heroCopy'), heroVeil: $('#heroVeil'), heroHint: $('#heroHint'), heroChips: $('#heroChips'),
    hall: $('#hall'), hallCamera: $('#hallCamera'), hallRow: $('#hallRow'), hallTitle: $('#hallTitle'),
    hallTop: $('#hallTop'), hallDock: $('#hallDock'), hallArrows: $('#hallArrows'),
    hallCounter: $('#hallCounter'), scaleToggle: $('#scaleToggle'), scaleLabel: $('#scaleLabel'),
    fx: $('#doorfx'), fxImg: $('#doorfxImg'), pv: $('#pv'), pvInner: $('#pvInner'), toast: $('#toast'),
  };

  /* =======================================================================
     BUILDERS (Hall Project Doors + Nav Dropdown + Homepage Project Cards)
     ======================================================================= */
  function portalHTML(p) {
    const shape = p.door === 'najdi' ? 'arch' : 'rect';
    const leaf = (side, dir) =>
      `<span class="leaf leaf--${side}" data-dir="${dir}"><span class="leaf__face"><span class="leaf__band"></span></span></span>`;
    return `
      <div class="frame frame--${shape}">
        <button class="portal portal--${p.door} portal--${shape}" type="button" aria-label="ادخل إلى ${p.name}">
          <span class="portal__in"><img src="${p.images.interior}" alt="" decoding="async"></span>
          <span class="portal__shade"></span>
          <span class="portal__glow"></span>
          ${leaf('r', -1)}${p.door !== 'pivot' ? leaf('l', 1) : ''}
          <span class="portal__seam"></span>
        </button>
      </div>`;
  }

  function buildHall() {
    el.hallRow.innerHTML = PROJECTS.map((p, i) => `
      <article class="bay" data-slug="${p.slug}" style="--i:${i}">
        <div class="pav pav--${p.door}">
          <img class="pav__bg" src="${p.images.exterior}" alt="${p.name}">
          <div class="pav__shade"></div>
          <div class="pav__arch-rim"></div>
          <div class="pav__top">
            <span class="pav__num">${pad(i + 1)}</span>
            <span class="status ${statusClass(p.status)}">${p.status}</span>
          </div>
          <span class="sconce sconce--r"></span>
          <span class="sconce sconce--l"></span>
          ${portalHTML(p)}
        </div>
        <span class="spill bay__spill"></span>
        <div class="bay__cap">
          <span class="bay__name">${p.name}</span>
          <span class="bay__meta">${ICON('pin')} ${p.location} · ${p.type}</span>
          <span class="bay__enter">ادخل البوابة ${ICON('arrow-ul')}</span>
        </div>
      </article>`).join('');

    const countText = `${pad(PROJECTS.length)} بوابات`;
    $('#projCount').textContent = countText;
    el.hallCounter.textContent = `${countText} · اضغط للدخول`;
    const wordMap = { 3: 'ثلاث', 4: 'أربع', 5: 'خمس', 6: 'ست' };
    const w = wordMap[PROJECTS.length] || PROJECTS.length;
    if (el.hallTitle) el.hallTitle.innerHTML = `${w} بوابات… <span class="glow">لعالمٍ</span> أوسع`;
    updateHallMode();
  }

  function buildLists() {
    el.drop.innerHTML = PROJECTS.map(p => `
      <button class="drop__item" type="button" data-go="${p.slug}" role="menuitem">
        <img src="${p.images.exterior}" alt="">
        <span><b>${p.name}</b><small>${p.type} · ${p.location}</small></span>
        ${ICON('arrow-ul')}
      </button>`).join('');

    $('#footProjects').innerHTML = PROJECTS.map(p =>
      `<li><button type="button" data-go="${p.slug}">${p.name}</button></li>`).join('');

    $('#pgrid').innerHTML = PROJECTS.map((p, i) => `
      <article class="pcard reveal" data-go="${p.slug}" tabindex="0" role="link" aria-label="${p.name}">
        <div class="pcard__media"><img src="${p.images.exterior}" alt="${p.name}" loading="lazy"></div>
        <span class="pcard__badge">ادخل<br>البوابة</span>
        <div class="pcard__body">
          <span class="pcard__num">${pad(i + 1)}</span>
          <h3>${p.name}</h3>
          <p>${ICON('pin')} ${p.location}</p>
          <div class="pcard__row"><span>${p.type}</span><span class="status ${statusClass(p.status)}">${p.status}</span></div>
        </div>
      </article>`).join('');

    observeReveals($('#pgrid'));
  }

  /* =======================================================================
     SHARED 3D DOOR SCENE ENGINE
     Used for BOTH:
       A) Outer Villa Door (scroll-driven, transparent cutout reveals LIVE Hall!)
       B) Inner Hall Project Doors (click-driven tween → opens Project Page!)
     ======================================================================= */
  class DoorScene {
    constructor({ viewport, camera, host, portal, full = null, fade = [], through = false }) {
      Object.assign(this, { viewport, camera, host, portal, full, fade, through });
      this.leaves = $$('.leaf', portal);
      this.maxAngle = portal.classList.contains('portal--pivot') ? 88 : 104;
      this.measure();
    }
    measure() {
      const cam = this.camera, prev = cam.style.transform;
      cam.style.transform = 'none';
      const cr = cam.getBoundingClientRect();
      const pr = this.portal.getBoundingClientRect();
      const vr = this.viewport.getBoundingClientRect();
      cam.style.transform = prev;
      this.m = {
        cx: pr.left - cr.left + pr.width / 2,
        cy: pr.top - cr.top + pr.height / 2,
        dw: pr.width,
        dh: pr.height,
        vx: vr.left - cr.left + vr.width / 2,
        vy: vr.top - cr.top + vr.height / 2,
        vw: vr.width,
        vh: vr.height,
      };
      this.portal.style.setProperty('--persp', `${Math.round(Math.max(220, pr.width * 3.4))}px`);
    }
    render(p) {
      const m = this.m;
      const S1 = Math.max(1, Math.min((m.vh * .78) / m.dh, (m.vw * .82) / m.dw));
      const S2 = this.through
        ? Math.max(S1 * 2.8, (m.vw * 1.45) / m.dw)
        : Math.max(S1 * 1.45, (m.vh * 1.35) / m.dh);
      const a = easeInOut(seg(p, 0, .44));
      const c = easeIn(seg(p, .58, 1));
      const s = Math.pow(S1, a) * Math.pow(S2 / S1, c);
      const px = m.cx + (m.vx - m.cx) * a;
      const py = m.cy + (m.vy - m.cy) * a;
      this.camera.style.transform = p <= 0 ? '' :
        `translate(${(px - s * m.cx).toFixed(2)}px, ${(py - s * m.cy).toFixed(2)}px) scale(${s.toFixed(4)})`;

      const o = easeInOut(seg(p, .28, .72));
      this.leaves.forEach(l => {
        l.style.transform = p <= 0 ? '' : `rotateY(${(+l.dataset.dir * o * this.maxAngle).toFixed(2)}deg)`;
      });
      this.host.style.setProperty('--o', o.toFixed(3));

      if (this.full) {
        const f = seg(p, .8, 1);
        this.full.style.opacity = f;
        this.full.style.setProperty('--f', f.toFixed(3));
      }
      const fo = 1 - seg(p, 0, .18);
      this.fade.forEach(e => {
        if (!e) return;
        e.style.opacity = fo;
        e.style.visibility = fo <= 0 ? 'hidden' : '';
      });
    }
  }

  function tween(from, to, dur, fn, ease = t => t) {
    return new Promise(res => {
      if (dur <= 1) { fn(to); res(); return; }
      const t0 = performance.now();
      const step = now => {
        const k = clamp((now - t0) / dur);
        fn(from + (to - from) * ease(k));
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  }

  /* =======================================================================
     SMOOTH SCROLL
     ======================================================================= */
  let scrollToken = 0;
  function smoothScrollTo(y, maxDur = 1300) {
    const token = ++scrollToken;
    const start = scrollY, dist = y - start;
    if (Math.abs(dist) < 2) return Promise.resolve();
    const dur = reduced ? 1 : Math.min(maxDur, 420 + Math.abs(dist) * .2);
    return tween(0, 1, dur, k => { if (token === scrollToken) scrollTo(0, start + dist * k); }, easeInOut);
  }
  ['wheel', 'touchstart', 'keydown'].forEach(ev =>
    addEventListener(ev, () => { if (!busy) scrollToken++; }, { passive: true })
  );

  function scrollTarget(sel) {
    if (sel === 'top') return 0;
    const t = $(sel);
    return t ? t.getBoundingClientRect().top + scrollY : null;
  }

  /* Key scroll positions inside #home (height: 420vh):
     0.00 -> Villa exterior
     0.00..0.64 -> Zoom into arch, swing doors open, glide through into Hall
     0.64..1.00 -> Interactive Grand Hall Dwell Zone (clicking doors or keep scrolling!)
  */
  function heroScrollY(mode) {
    const top = el.hero.offsetTop;
    const total = el.hero.offsetHeight - innerHeight;
    return mode === 'hall' ? top + total * .76 : top;
  }

  /* =======================================================================
     MAIN HERO (SCROLL-DRIVEN VILLA DOOR → LIVE GRAND HALL)
     ======================================================================= */
  let heroScene;
  let heroBlueprint = false;
  let heroProgress = 0;

  function setHeroThumb(mode) {
    $$('[data-hero-mode]').forEach(t => {
      if (t.classList.contains('thumb')) t.classList.toggle('is-active', t.dataset.heroMode === mode);
    });
  }

  function initHero() {
    heroScene = new DoorScene({
      viewport: el.heroStage, camera: el.heroCamera, host: el.villa, portal: el.heroPortal,
      fade: [el.heroCopy, el.heroVeil, el.heroHint, el.heroChips], through: true,
    });
  }

  function updateHero() {
    const r = el.hero.getBoundingClientRect();
    const total = Math.max(1, r.height - innerHeight);
    const p = clamp(-r.top / total);
    heroProgress = p;
    if (r.bottom < 0 || r.top > innerHeight) return;

    if (p > .06 && heroBlueprint) {
      heroBlueprint = false;
      el.heroStage.classList.remove('is-blueprint');
    }

    // Drive villa zoom & arched door opening over p = 0 .. 0.64
    const doorP = clamp(p / .64);
    heroScene.render(doorP);

    // Dissolve the outer stone arch cleanly as you pass completely through it (doorP 0.80 -> 0.98)
    const extAlpha = 1 - seg(doorP, .8, .98);
    el.heroExterior.style.opacity = extAlpha.toFixed(3);
    el.heroExterior.style.visibility = extAlpha <= .01 ? 'hidden' : '';

    // Gently bring the Grand Hall behind the door into full focus & scale as you step inside
    const hallIn = easeOut(seg(doorP, .26, .95));
    if (!el.hall.classList.contains('is-entering')) {
      const hScale = .88 + .12 * hallIn;
      const hBright = .64 + .36 * hallIn;
      el.hall.style.transform = hallIn >= .999 ? '' : `scale(${hScale.toFixed(4)})`;
      el.hall.style.filter = hallIn >= .999 ? '' : `brightness(${hBright.toFixed(3)})`;
    }

    const inHall = doorP >= .9;
    el.heroStage.classList.toggle('is-hall', inHall);
    updateRailVisibility();

    if (inHall) setHeroThumb('hall');
    else setHeroThumb(heroBlueprint ? 'blueprint' : 'exterior');
  }

  /* =======================================================================
     HALL — layout mode, live 3↔5 expand toggle, arrows
     ======================================================================= */
  function updateHallMode() {
    const scroll = innerWidth < 900 || PROJECTS.length > 3;
    el.hall.classList.toggle('is-scroll', scroll);
    el.hallArrows.hidden = !(scroll && innerWidth >= 820);
    updateRailVisibility();
  }

  function updateRailVisibility() {
    const hideForGallery = el.hall.classList.contains('is-scroll') && el.heroStage.classList.contains('is-hall') && !current;
    el.rail.classList.toggle('is-hidden', Boolean(current) || hideForGallery);
  }

  el.scaleToggle?.addEventListener('click', () => {
    if (busy || current) return;
    expanded = !expanded;
    PROJECTS = expanded ? [...BASE_PROJECTS, ...EXTRA_PROJECTS] : [...BASE_PROJECTS];
    buildHall();
    buildLists();
    el.hallRow.scrollTo({ left: 0, behavior: 'auto' });
    el.scaleLabel.textContent = expanded ? 'العودة لـ 3 أبواب رئيسية' : 'معاينة التوسّع (5 أبواب)';
    $('use', el.scaleToggle).setAttribute('href', expanded ? '#i-minus' : '#i-plus');
    toast(expanded ? 'تمت إضافة بوابتين جديدتين داخل البهو — مرّر أفقياً أو استخدم الأسهم' : 'تمت العودة للبوابات الثلاث الرئيسية');
  });

  el.hallArrows.addEventListener('click', e => {
    const b = e.target.closest('[data-row]');
    if (!b) return;
    const bay = $('.bay', el.hallRow);
    const step = (bay ? bay.offsetWidth : 300) * 1.15;
    el.hallRow.scrollBy({ left: b.dataset.row === 'next' ? -step : step, behavior: 'smooth' });
  });

  /* =======================================================================
     PROJECT OPEN / CLOSE (SAME 3D DOOR-ZOOM EFFECT FROM INSIDE THE HALL!)
     ======================================================================= */
  let busy = false;
  let current = null;

  function lockScroll(lock) {
    document.documentElement.classList.toggle('is-locked', lock);
    document.body.classList.toggle('is-locked', lock);
  }

  async function openProject(slug, { push = true, instant = false } = {}) {
    if (!PROJECTS.find(x => x.slug === slug) && EXTRA_PROJECTS.find(x => x.slug === slug)) {
      expanded = true;
      PROJECTS = [...BASE_PROJECTS, ...EXTRA_PROJECTS];
      buildHall();
      buildLists();
      el.scaleLabel.textContent = 'العودة لـ 3 أبواب رئيسية';
      $('use', el.scaleToggle).setAttribute('href', '#i-minus');
    }
    const p = PROJECTS.find(x => x.slug === slug);
    if (!p || busy) return;
    if (current) {
      if (current.slug === slug) return;
      await closeProject({ push: false, quick: true });
    }
    busy = true;
    closeMenus();

    // Ensure the user is cleanly standing inside the Grand Hall dwell zone
    const hallY = heroScrollY('hall');
    const inHallNow = el.heroStage.classList.contains('is-hall') &&
      el.hero.getBoundingClientRect().top <= 0 &&
      el.hero.getBoundingClientRect().bottom >= innerHeight;

    if (!inHallNow) {
      if (instant) {
        scrollTo(0, hallY);
        updateHero();
      } else {
        await smoothScrollTo(hallY, 1100);
        updateHero();
        await wait(60);
      }
    }

    // Reset any lingering hall scale/filter so DoorScene measures exact screen coords
    el.hall.style.transform = '';
    el.hall.style.filter = '';
    lockScroll(true);

    const bay = $(`.bay[data-slug="${slug}"]`, el.hallRow);
    const portal = $('.portal', bay);
    if (el.hall.classList.contains('is-scroll')) {
      const rowR = el.hallRow.getBoundingClientRect(), bayR = bay.getBoundingClientRect();
      const delta = bayR.left + bayR.width / 2 - (rowR.left + rowR.width / 2);
      if (Math.abs(delta) > 4) {
        el.hallRow.scrollBy({ left: delta, behavior: instant ? 'auto' : 'smooth' });
        await wait(instant ? 30 : 420);
      }
    }

    el.fxImg.src = p.images.interior;
    el.fx.classList.add('is-active');
    renderProjectView(p);
    try { await el.fxImg.decode(); } catch (_) { /* ignore */ }

    const sc = new DoorScene({
      viewport: el.hall, camera: el.hallCamera, host: bay, portal,
      full: el.fx, fade: [el.hallTop, el.hallDock],
    });
    el.hall.classList.add('is-entering');
    bay.classList.add('is-target');
    el.hdr.classList.add('is-solid');

    await tween(0, 1, instant || reduced ? 1 : 2300, v => sc.render(v));

    el.pv.scrollTop = 0;
    el.pv.classList.add('is-open');
    el.pv.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-pv-open');
    el.rail.classList.add('is-hidden');
    current = { slug, sc };
    if (push) history.pushState({ slug }, '', `#/p/${slug}`);
    document.title = `${p.name} — رواسي العقارية`;
    observeReveals(el.pv);
    updateHeader();
    setTimeout(() => $('.pvh__back', el.pv)?.focus({ preventScroll: true }), 450);
    busy = false;
  }

  async function closeProject({ push = true, quick = false } = {}) {
    if (!current || busy) return;
    busy = true;
    const { sc, slug } = current;
    document.body.classList.remove('is-pv-open');
    el.pv.classList.remove('is-open');
    el.pv.setAttribute('aria-hidden', 'true');
    await wait(reduced ? 0 : 380);
    sc.measure();
    await tween(1, 0, reduced ? 1 : quick ? 1100 : 1850, v => sc.render(v));
    sc.render(0);
    el.fx.style.opacity = 0;
    el.fx.classList.remove('is-active');
    el.hall.classList.remove('is-entering');
    sc.host.classList.remove('is-target');
    lockScroll(false);
    current = null;
    document.title = BASE_TITLE;
    if (push) history.pushState({}, '', location.pathname + location.search);
    updateHero();
    updateHeader();
    updateRail();
    updateRailVisibility();
    $(`.bay[data-slug="${slug}"] .portal`)?.focus({ preventScroll: true });
    busy = false;
  }

  /* =======================================================================
     PROJECT VIEW TEMPLATE
     ======================================================================= */
  const PLANS = [
    '<rect x="4" y="4" width="192" height="112"/><rect class="fill" x="4" y="4" width="80" height="60"/><path d="M84 4v112M4 64h80M84 70h112M140 70v46M84 38h44M128 4v34"/>',
    '<rect x="4" y="4" width="192" height="112"/><rect class="fill" x="110" y="4" width="86" height="70"/><path d="M110 4v112M4 50h106M60 50v66M110 74h86M150 74v42M30 4v46"/>',
    '<rect x="4" y="4" width="192" height="112"/><rect class="fill" x="4" y="60" width="96" height="56"/><path d="M100 4v112M4 60h96M50 4v56M100 40h96M150 40v76M100 80h50"/>',
  ];

  function renderProjectView(p) {
    const others = PROJECTS.filter(x => x.slug !== p.slug);
    el.pv.style.setProperty('--accent', p.accent || '#f0b45c');
    const milestoneLabel = v => (v >= 1 ? 'مكتمل' : v > 0 ? `جارٍ · ${Math.round(v * 100)}%` : 'قادم');
    const roomUnit = (p.facade === 'industrial' || p.facade === 'business') ? 'أقسام' : 'غرف';

    el.pvInner.innerHTML = `
      <section class="pvh">
        <img class="pvh__bg" src="${p.images.interior}" alt="${p.name} — تصور داخلي">
        <div class="pvh__veil"></div>
        <div class="wrap pvh__inner">
          <button class="link-line pvh__back" type="button" data-action="close">${ICON('arrow-up')} العودة للبهو</button>
          <div class="pvh__copy">
            <p class="eyebrow"><span>${p.type}</span><i></i><span>${p.location}</span></p>
            <h1 class="pvh__title"><span>${p.tagline[0]}</span><span>${p.tagline[1]}</span></h1>
            <div class="pvh__chips">
              <span class="chip"><span class="status ${statusClass(p.status)}" style="padding:0;border:0;background:none">${p.status}</span></span>
              <span class="chip">${ICON('calendar')} ${p.facts[3].label}: ${p.facts[3].value} ${p.facts[3].unit}</span>
            </div>
            <div class="pvh__ctas">
              <button class="btn-solid" type="button" data-pv-scroll=".pv-contact">احجز زيارتك ${ICON('arrow-ul')}</button>
              <button class="link-line" type="button" data-toast="سيتم تحميل البروشور قريباً">${ICON('download')} تحميل البروشور</button>
            </div>
          </div>
        </div>
        <span class="pvh__en">${p.nameEn}</span>
        <div class="pvh__bar">
          <span class="caption">تصوّر داخلي توضيحي</span>
          <button class="scroll-cue" type="button" data-pv-scroll=".facts"><span>تابع للمشروع</span>${ICON('arrow-down', 'ic--sm bob')}</button>
          <span style="width:120px" aria-hidden="true"></span>
        </div>
      </section>

      <div class="wrap">
        <div class="facts">
          ${p.facts.map(f => `<div class="fact"><span>${f.label}</span><b>${f.value}<small>${f.unit}</small></b></div>`).join('')}
        </div>
      </div>

      <section class="pv-sec pv-about">
        <div class="wrap pv-about__grid">
          <div class="reveal">
            <p class="eyebrow eyebrow--dark"><span>عن المشروع</span><i></i><span>${p.name}</span></p>
            <h2 class="section-title">${p.summary}</h2>
            <p class="lead">${p.description}</p>
            <button class="link-line link-line--dark" type="button" data-pv-scroll=".pv-units">استعرض النماذج ${ICON('arrow-ul')}</button>
          </div>
          <div class="pv-about__media reveal">
            <div class="arch-img"><img src="${p.images.exterior}" alt="${p.name} — الواجهة" loading="lazy"></div>
            <div class="pv-about__stamp"><b>${p.progress}%</b><span>نسبة الإنجاز</span></div>
          </div>
        </div>
      </section>

      <section class="pv-sec" style="padding-top:0">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow eyebrow--dark"><span>المزايا</span><i></i><span>ما يميز ${p.name}</span></p>
            <h2 class="section-title">تفاصيل صُممت لتعيشها</h2>
          </div>
          <div class="fgrid reveal">
            ${p.features.map(([ic, t, d]) => `<div class="feat">${ICON(ic)}<h4>${t}</h4><p>${d}</p></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="pv-sec pv-units">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow"><span>النماذج</span><i></i><span>${pad(p.units.length)} نماذج</span></p>
            <h2 class="section-title">اختر المساحة التي تناسبك</h2>
          </div>
          <div class="ugrid">
            ${p.units.map((u, i) => `
              <article class="unit reveal">
                <svg class="plan" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid meet">${PLANS[i % PLANS.length]}</svg>
                <h4>${u.name}</h4>
                <div class="unit__specs">
                  <span>${ICON('area')} ${u.area} م²</span>
                  <span>${ICON('bed')} ${u.rooms} ${roomUnit}</span>
                  <span>${ICON('bath')} ${u.baths} مرافق</span>
                </div>
                <div class="unit__foot">
                  <div><small>يبدأ من</small><b>${u.price} <small style="display:inline">ر.س</small></b></div>
                  <button class="link-line" type="button" data-pv-scroll=".pv-contact" data-unit="${u.name}">استفسر ${ICON('arrow-ul')}</button>
                </div>
              </article>`).join('')}
          </div>
        </div>
      </section>

      <section class="pv-sec">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow eyebrow--dark"><span>المعرض</span><i></i><span>الواجهة والداخل</span></p>
            <h2 class="section-title">نظرة أقرب</h2>
          </div>
          <div class="gallery reveal">
            <figure><img src="${p.images.exterior}" alt="" loading="lazy"><figcaption>الواجهة الرئيسية</figcaption></figure>
            <figure><img src="${p.images.interior}" alt="" loading="lazy"><figcaption>المساحات الداخلية</figcaption></figure>
            <figure><img src="assets/hall-bg.jpg" alt="" loading="lazy"><figcaption>بهو المشروع</figcaption></figure>
          </div>

          <div class="progress reveal" style="--p:${p.progress}%">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px">
              <h3 style="font-weight:600;font-size:1.3rem">مراحل الإنجاز</h3><b style="font-family:var(--f-display);font-size:1.6rem;color:var(--navy-800)">${p.progress}%</b>
            </div>
            <div class="progress__bar"><i></i></div>
            <div class="miles">
              ${p.milestones.map(([t, v]) => `<div class="mile ${v >= 1 ? 'is-done' : ''}"><b>${t}</b><span>${milestoneLabel(v)}</span></div>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="pv-sec" style="padding-top:0">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow eyebrow--dark"><span>الموقع</span><i></i><span>${p.location}</span></p>
            <h2 class="section-title">قريبٌ من كل ما يهمك</h2>
          </div>
          <div class="loc__grid">
            <ul class="loc__list reveal">${p.nearby.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>
            <div class="map reveal"><i class="sea"></i><i class="road-a"></i><i class="road-b"></i><i class="road-c"></i>
              <div class="map__pin"><b>${p.name}</b><span></span></div>
            </div>
          </div>
        </div>
      </section>

      ${others.length ? `
      <section class="pv-sec pv-others">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow"><span>أبواب أخرى في البهو</span><i></i><span>واصل الجولة</span></p>
            <h2 class="section-title">ادخل مشروعاً آخر</h2>
          </div>
          <div class="odoors">
            ${others.map(o => `
              <button class="odoor reveal" type="button" data-go="${o.slug}">
                <span class="odoor__arch"><img src="${o.images.interior}" alt=""></span>
                <span><b>${o.name}</b><small>${o.type} · ${o.location}</small></span>
                ${ICON('arrow-ul')}
              </button>`).join('')}
          </div>
        </div>
      </section>` : ''}

      <section class="pv-sec pv-contact">
        <div class="wrap reveal">
          <p class="eyebrow"><span>احجز زيارتك</span><i></i><span>${p.name}</span></p>
          <h2 class="section-title">دعنا نفتح لك الباب على أرض الواقع</h2>
          <form class="form" data-form>
            <input required name="name" placeholder="الاسم الكامل" autocomplete="name">
            <input required name="phone" placeholder="رقم الجوال" inputmode="tel" autocomplete="tel">
            <select name="unit">${p.units.map(u => `<option>${u.name}</option>`).join('')}</select>
            <button class="btn-solid" type="submit">أرسل الطلب ${ICON('arrow-ul')}</button>
          </form>
        </div>
      </section>
      <footer class="pv-foot"><div class="wrap"><span>© 2026 رواسي العقارية</span><span>${p.nameEn}</span></div></footer>`;
  }

  /* =======================================================================
     UI: header, dynamic 01..06 rail, reveals, counters, toast, menus
     ======================================================================= */
  function updateHeader() {
    const y = current ? el.pv.scrollTop : scrollY;
    el.hdr.classList.toggle('is-solid', y > 30 || (!current && el.hall.classList.contains('is-entering')));
  }

  const lowerSections = $$('[data-rail]');
  const navLinks = $$('.nav > a[data-scroll]');
  el.railTotal.textContent = pad(lowerSections.length + 2);

  function updateRail() {
    // 01 = Villa Exterior, 02 = Grand Hall inside Villa, 03..06 = Homepage sections
    let step = heroProgress >= .52 ? 1 : 0;
    let isLight = false;
    let activeTarget = 'top';

    lowerSections.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= innerHeight * .5) {
        step = i + 2;
        isLight = s.classList.contains('light');
        activeTarget = '#' + s.id;
      }
    });

    const total = lowerSections.length + 2;
    el.railNum.textContent = pad(step + 1);
    el.railFill.style.setProperty('--fill', `${((step + 1) / total) * 100}%`);
    el.rail.classList.toggle('is-dark', isLight);
    navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.scroll === activeTarget));
  }

  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  function observeReveals(root = document) { $$('.reveal:not(.is-in)', root).forEach(n => revealIO.observe(n)); }

  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      $$('[data-count]', e.target).forEach(n => {
        const to = +n.dataset.count;
        tween(0, to, reduced ? 1 : 1800, v => { n.textContent = Math.round(v).toLocaleString('en-US'); }, easeOut);
      });
    });
  }, { threshold: .4 });

  let toastT;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.toast.classList.remove('is-show'), 2800);
  }

  function closeMenus() {
    el.nav.classList.remove('is-open');
    $$('.nav__drop').forEach(d => {
      d.classList.remove('is-open');
      $('.nav__drop-btn', d).setAttribute('aria-expanded', 'false');
    });
  }

  /* =======================================================================
     EVENTS
     ======================================================================= */
  el.hallRow.addEventListener('click', e => {
    const bay = e.target.closest('.bay');
    if (bay) { e.preventDefault(); openProject(bay.dataset.slug); }
  });

  document.addEventListener('click', async e => {
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); openProject(go.dataset.go); return; }

    const hm = e.target.closest('[data-hero-mode]');
    if (hm) {
      e.preventDefault();
      closeMenus();
      if (current) await closeProject();
      const m = hm.dataset.heroMode;
      if (m === 'hall') {
        heroBlueprint = false;
        el.heroStage.classList.remove('is-blueprint');
        setHeroThumb('hall');
        smoothScrollTo(heroScrollY('hall'), 1600);
      } else {
        heroBlueprint = (m === 'blueprint');
        el.heroStage.classList.toggle('is-blueprint', heroBlueprint);
        setHeroThumb(m);
        smoothScrollTo(heroScrollY('exterior'), 1400);
      }
      return;
    }

    const sc = e.target.closest('[data-scroll]');
    if (sc) {
      e.preventDefault();
      closeMenus();
      if (current) await closeProject();
      const y = scrollTarget(sc.dataset.scroll);
      if (y != null) smoothScrollTo(y, 1400);
      return;
    }

    if (e.target.closest('[data-action="close"]')) { closeProject(); return; }

    const pvs = e.target.closest('[data-pv-scroll]');
    if (pvs) {
      const t = $(pvs.dataset.pvScroll, el.pv);
      if (pvs.dataset.unit) { const s = $('select[name="unit"]', el.pv); if (s) s.value = pvs.dataset.unit; }
      if (t) el.pv.scrollTo({ top: t.offsetTop - 70, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }

    const tst = e.target.closest('[data-toast]');
    if (tst) { toast(tst.dataset.toast); return; }

    const dropBtn = e.target.closest('.nav__drop-btn');
    if (dropBtn) {
      const d = dropBtn.parentElement, open = !d.classList.contains('is-open');
      d.classList.toggle('is-open', open);
      dropBtn.setAttribute('aria-expanded', String(open));
      return;
    }
    if (!e.target.closest('.nav')) $$('.nav__drop.is-open').forEach(d => d.classList.remove('is-open'));
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (current) closeProject(); closeMenus(); }
    if (e.key === 'Enter' && e.target.matches('.pcard')) openProject(e.target.dataset.go);
  });

  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-form]')) return;
    e.preventDefault();
    e.target.reset();
    toast('تم استلام طلبك — سيتواصل معك فريق المبيعات قريباً');
  });

  el.burger.addEventListener('click', () => el.nav.classList.toggle('is-open'));
  el.pv.addEventListener('scroll', updateHeader, { passive: true });

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateHero(); updateHeader(); updateRail(); });
  }, { passive: true });

  let rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      updateHallMode();
      heroScene.measure(); updateHero();
      if (current) { current.sc.measure(); current.sc.render(1); }
    }, 120);
  });

  const slugFromHash = () => (location.hash.match(/^#\/p\/([\w-]+)/) || [])[1];
  addEventListener('popstate', () => {
    const slug = slugFromHash();
    if (slug) openProject(slug, { push: false });
    else if (current) closeProject({ push: false });
  });

  /* =======================================================================
     INIT
     ======================================================================= */
  buildHall();
  buildLists();
  initHero();
  updateHero();
  updateRail();
  updateHeader();
  observeReveals();
  $$('.stats').forEach(s => countIO.observe(s));

  const start = () => {
    heroScene.measure(); updateHero();
    const slug = slugFromHash();
    if (slug) openProject(slug, { push: false, instant: true });
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  document.fonts?.ready.then(() => heroScene.measure());
})();
