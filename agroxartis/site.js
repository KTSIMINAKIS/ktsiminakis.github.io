/* ΑγροΧάρτης — site.js (2026-11-28) */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- «χελώνα» (Logo): REPEAT N [FORWARD :n RIGHT 121; :n ← :n + k]
   Η υπογραφή μας. Ζωγραφίζεται ΜΙΑ φορά (~2,4 s) και σταματά· με «λιγότερη κίνηση» εμφανίζεται έτοιμη. */
function turtle(c, o) {
  if (!c) return;
  const r = c.getBoundingClientRect(); if (!r.width) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = r.width * dpr; c.height = r.height * dpr;
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = 'round';
  const N = o.n || 230, size = Math.min(r.width, r.height) * (o.scale || .5), k = size / N;
  const cols = o.cols; // χρώματα κατά μήκος της γραμμής
  const segs = []; let x = r.width * o.cx, y = r.height * o.cy, a = o.a0 || 0, n = 3;
  for (let i = 0; i < N; i++) {
    const nx = x + Math.cos(a) * n, ny = y + Math.sin(a) * n; segs.push([x, y, nx, ny]);
    x = nx; y = ny; a += 121 * Math.PI / 180; n += k;
  }
  const col = t => { t = Math.min(1, Math.max(0, t || 0)); const s = t * (cols.length - 1), i = Math.max(0, Math.min(cols.length - 2, Math.floor(s))), u = s - i, A = cols[i], B = cols[i + 1];
    return A.map((v, j) => Math.round(v + (B[j] - v) * u)); };
  const draw = (from, to) => { for (let i = from; i < to; i++) { const t = i / N, s = segs[i];
    g.strokeStyle = `rgba(${col(t)},${o.alpha * (1 - t * .5)})`; g.lineWidth = o.w || 1.2;
    g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); } };
  if (reduce || o.instant) { draw(0, N); return; }
  let done = 0; const t0 = performance.now(), D = o.dur || 2400;
  const step = now => { const p = Math.min(1, Math.max(0, (now - t0) / D)), e = 1 - Math.pow(1 - p, 3), upto = Math.min(N, Math.max(done, Math.floor(e * N)));
    draw(done, upto); done = upto; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const GOLD = [[255, 231, 163], [226, 169, 59], [46, 154, 96], [243, 227, 181]];
const T1 = { cx: .5, cy: .5, scale: .9, alpha: .6, cols: GOLD, w: 1.25, n: 240, dur: 2600 };
const T2 = { cx: .55, cy: .45, scale: .85, alpha: .34, cols: [[46, 154, 96], [226, 169, 59], [255, 231, 163]], w: 1.1, n: 220, dur: 3000 };
const t1 = document.getElementById('turtle'), t2 = document.getElementById('turtle2');
turtle(t1, T1);
// η δεύτερη χελώνα ζωγραφίζεται όταν φανεί η ενότητα
if (t2) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { turtle(t2, T2); ob.disconnect(); } }, { threshold: .25 }).observe(t2);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { turtle(t1, { ...T1, instant: 1 }); if (t2 && t2.width) turtle(t2, { ...T2, instant: 1 }); }, 250); });

/* ---------- κεφαλίδα: σκούρο φόντο μόλις φύγει το hero ---------- */
const hdr = document.querySelector('.top');
addEventListener('scroll', () => hdr.classList.toggle('solid', scrollY > 40), { passive: true });

/* ---------- ιστορία: κάθε βήμα που φτάνει στη μέση της οθόνης αλλάζει τη σκηνή ---------- */
const stage = document.querySelector('.story-stage'), steps = [...document.querySelectorAll('.step')];
if (stage && steps.length) {
  const ob = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) {
    const i = +e.target.dataset.i; stage.dataset.step = i; steps.forEach(s => s.classList.toggle('on', s === e.target)); } },
    { rootMargin: '-58% 0px -32% 0px' });
  steps.forEach(s => ob.observe(s));
}
