/* Pour Over Studios — scroll motion and interactions */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = t => 1 - (1 - t) ** 3;
  const back = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const HEAD = 68;

  const bar = $('#pourBar');
  const hero = $('.hero'), reel = $('.hero .reel'), hv = $('.hero h1 .heavy'), hl = $('.hero h1 .light');
  const pin = $('#pin'), reels = $('#reels');
  const svcList = $('.services ul'), svcRows = $$('.services li');
  const procPin = $('#procPin'), brew = $$('#brew > li'), bars = $$('.brewbar i');
  const art = $('.about .art'), mark = $('#buildMark');
  const bm = mark ? { body: $('.bm-body', mark), drip: $('.bm-drip', mark), rim: $('.bm-rim', mark), lens: $('.bm-lens', mark) } : null;
  const contactH = $('.contact h2');

  if (!reduce) {
    document.documentElement.classList.add('js-motion');

    // headings: wrap each line so it can rise out of its own mask
    $$('main h1, main h2').forEach(h => {
      h.classList.add('rv');
      [...h.children].forEach(line => {
        const inner = document.createElement('span');
        while (line.firstChild) inner.appendChild(line.firstChild);
        line.appendChild(inner);
      });
    });
    $$('.work .note, .films .tile, .bts .strip, .about .grid p, .about .more, .contact p, .lines > *').forEach(el => el.classList.add('up'));

    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    $$('.rv, .up').filter(el => !el.closest('.hero')).forEach(el => io.observe(el));
    // hero headline arrives as the logo finishes building
    const showH = () => $('.hero h1').classList.add('in');
    const intro = $('#intro');
    if (intro.classList.contains('gone')) showH(); else new MutationObserver((_, o) => { if (intro.classList.contains('gone')) { o.disconnect(); showH(); } }).observe(intro, { attributes: true });
  }

  // ---------- pinned sideways reels (wide screens) ----------
  let travel = 0, pinOn = false;
  const setupPin = () => {
    pinOn = !reduce && innerWidth > 860 && innerHeight > 560;
    pin.classList.toggle('on', pinOn);
    reels.style.transform = '';
    if (!pinOn) { pin.style.height = ''; return; }
    const last = reels.lastElementChild;
    travel = Math.max(0, last.offsetLeft + last.offsetWidth - reels.clientWidth);
    pin.style.height = (innerHeight - HEAD + travel * 1.2) + 'px';
  };
  $$('.arrows button').forEach(b => b.addEventListener('click', e => {
    if (!pinOn) return;
    e.stopImmediatePropagation();
    scrollBy({ top: +b.dataset.dir * travel * 1.2 / 3, behavior: 'smooth' });
  }, true));

  // ---------- process steps ----------
  let procOn = false, cur = 0;
  const setStep = i => {
    if (i === cur && brew[i].classList.contains('on')) return;
    cur = i;
    brew.forEach((li, j) => { li.classList.toggle('on', j === i); li.setAttribute('aria-pressed', j === i); });
    bars.forEach((b, j) => b.parentElement.classList.toggle('on', j === i));
  };
  const setupProc = () => {
    procOn = !reduce && innerWidth > 860 && innerHeight > 600;
    procPin.classList.toggle('on', procOn);
    procPin.style.height = procOn ? (innerHeight - HEAD + innerHeight * 1.8) + 'px' : '';
  };
  const pick = i => {
    if (procOn) {
      const range = procPin.offsetHeight - (innerHeight - HEAD);
      const top = procPin.getBoundingClientRect().top + scrollY - HEAD + range * (i + .5) / 4;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    } else setStep(i);
  };
  brew.forEach((li, i) => {
    li.addEventListener('click', () => pick(i));
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
  });
  if (innerWidth <= 860) brew.forEach(li => li.classList.add('on')); // stacked: every step open

  // ---------- one scroll frame ----------
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    const doc = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${doc > 0 ? clamp(y / doc) : 0})`;
    if (reduce) return;

    // hero: logo sinks back, headline lines drift apart
    const hp = clamp(y / hero.offsetHeight);
    if (hp < 1) {
      reel.style.transform = `translateY(${hp * 35}%)`;
      reel.style.opacity = 1 - hp * .6;
      const drift = Math.min(60, innerWidth * .05);
      hv.style.transform = `translateX(${-hp * drift}px)`;
      hl.style.transform = `translateX(${hp * drift}px)`;
    }

    // reels slide sideways while pinned
    if (pinOn) {
      const r = pin.getBoundingClientRect();
      const range = pin.offsetHeight - (vh - HEAD);
      const t = range > 0 ? clamp((HEAD - r.top) / range) : 0;
      reels.style.transform = `translateX(${-t * travel}px)`;
      const mid = innerWidth / 2;
      [...reels.children].forEach(tile => {
        const b = tile.getBoundingClientRect();
        const d = clamp(Math.abs(b.left + b.width / 2 - mid) / innerWidth * 1.6);
        tile.style.transform = `scale(${1 - d * .1})`;
      });
    }

    // services spotlight: the row at the middle of the screen
    const sr = svcList.getBoundingClientRect();
    const inSvc = sr.top < vh * .55 && sr.bottom > vh * .45;
    svcList.classList.toggle('lit', inSvc);
    svcRows.forEach(li => {
      const b = li.getBoundingClientRect();
      li.classList.toggle('on', inSvc && b.top <= vh * .5 && b.bottom > vh * .5);
    });

    // process: scrolling brews through the four steps
    if (procOn) {
      const r = procPin.getBoundingClientRect();
      const range = procPin.offsetHeight - (vh - HEAD);
      const t = range > 0 ? clamp((HEAD - r.top) / range) : 0;
      setStep(Math.min(3, Math.floor(t * 4)));
      bars.forEach((b, i) => b.style.setProperty('--f', clamp(t * 4 - i).toFixed(3)));
    }

    // about: the mark is assembled by the scroll
    if (bm) {
      const r = art.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * .45 + r.height / 2));
      const b = back(seg(p, 0, .3)), d = easeOut(seg(p, .28, .6)), m = easeOut(seg(p, .55, .75)), l = back(seg(p, .75, .92));
      bm.body.style.transform = `scale(${Math.max(.001, b)})`;
      bm.drip.style.transform = `translateY(${(1 - d) * -130}%)`; bm.drip.style.opacity = d;
      bm.rim.style.transform = `translateY(${(1 - m) * -600}%)`; bm.rim.style.opacity = m;
      bm.lens.style.transform = `scale(${Math.max(.001, l)})`;
    }

    // contact headline grows in
    const cr = contactH.getBoundingClientRect();
    const cp = easeOut(clamp((vh - cr.top) / (vh * .6)));
    contactH.style.transform = `scale(${.86 + cp * .14})`;
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', request, { passive: true });
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    // phones and iPads resize slightly as the address bar hides; ignore those so pinned sections don't jump
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 140) { request(); return; }
    lastW = innerWidth; lastH = innerHeight;
    setupPin(); setupProc(); request();
  });
  setupPin(); setupProc(); frame();
  addEventListener('load', () => { setupPin(); setupProc(); frame(); });

  // ---------- mouse-only extras ----------
  if (fine && !reduce) {
    // play cursor over the work
    const cur = $('#cursor'), label = $('span', cur);
    // icons instead of words in the floating cursor
    const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const ICONS = {
      Play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
      Pause: svg('<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>'),
      Sound: svg('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.8a4.5 4.5 0 0 1 0 6.4M19.2 6.2a8.2 8.2 0 0 1 0 11.6"/>'),
      View: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
      Drag: svg('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>'),
      Soon: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>')
    };
    let shown = '';
    const setIcon = k => { if (k !== shown) { shown = k; label.innerHTML = ICONS[k]; cur.dataset.state = k; } };
    document.documentElement.classList.add('has-cursor');
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    const loop = () => {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
      if (Math.abs(tx - cx) > .3 || Math.abs(ty - cy) > .3 || cur.classList.contains('show')) requestAnimationFrame(loop); else running = false;
    };
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      let f = e.target.closest && e.target.closest('.frame');
      if (f && e.target.closest('.fs')) { f = null; }  // the full-screen button keeps the normal pointer
      else if (f) { const v = f.querySelector('video'); setIcon(f.classList.contains('empty') ? 'Soon' : !v ? 'View' : v.paused ? 'Play' : v.muted ? 'Sound' : 'Pause'); }
      else if ((f = e.target.closest && e.target.closest('.shot'))) setIcon(f.classList.contains('empty') ? 'Soon' : (document.getElementById('btsStrip').classList.contains('drag') ? 'Drag' : 'View'));
      cur.classList.toggle('show', !!f);
      if (!running) { running = true; cx = cx || tx; cy = cy || ty; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('show'));
    // hide the label while the page scrolls under a still mouse; the next mouse move brings it back
    addEventListener('scroll', () => cur.classList.remove('show'), { passive: true });

    // magnetic buttons
    $$('.btn, .nav a.cta').forEach(b => {
      b.style.transition = (getComputedStyle(b).transition ? getComputedStyle(b).transition + ', ' : '') + 'transform .35s cubic-bezier(.2,.8,.2,1)';
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * .22}px, ${y * .35}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }
}
