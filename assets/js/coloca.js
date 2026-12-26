/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
/* Las herramientas de precios y barberos llegan a su sitio con el scroll. Tijera y navaja, tumbadas, giran al deslizarse; máquina y brocha, de pie, solo se deslizan.
   Si dejas de bajar a medias, terminan de colocarse solas. Usa `translate` y `rotate`; `transform` queda libre para el ratón. */
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const GIRO = { tijera: -170, navaja: 115, maquina: -9, brocha: -11 }, L = [...document.querySelectorAll('.precios__i img,.barbero img')].map(im => {
    const n = im.getAttribute('src').match(/(\w+)\.webp/)[1], b = !!im.closest('.barbero'); im.style.transformOrigin = '50% ' + (n === 'maquina' || n === 'brocha' ? '94%' : '50%');
    return { im, caja: b ? im.closest('.barbero') : im.parentElement, g: GIRO[n] ?? 0, x: b ? -70 : -165, cur: 0, meta: 0, v: null };
  });
  if (!L.length) return; let quieto = 0, ant = 0, vivo = false;
  const mide = () => { const h = innerHeight; for (const o of L) { const r = o.caja.getBoundingClientRect(), m = (h - (r.bottom - o.im.offsetHeight * .75)) / (h * .42); o.meta = m <= 0 ? 0 : Math.max(Math.min(1, m), Math.min(o.meta, 1)); } };
  function pinta(o) {
    if (o.v === o.cur) return; o.v = o.cur; const s = o.im.style; if (o.cur === 1) { s.translate = s.rotate = s.opacity = s.willChange = ''; return; }
    const q = o.cur - 1, f = 1 + 2.1 * q * q * q + 1.1 * q * q; s.willChange = 'translate,rotate,opacity'; s.translate = ((1 - f) * o.x).toFixed(2) + '% 0'; s.rotate = ((1 - f) * o.g).toFixed(2) + 'deg'; s.opacity = Math.min(1, o.cur * 3.2).toFixed(2);
  }
  function paso(t) {
    const dt = ant ? Math.min(50, t - ant) / 1000 : .016, solo = t - quieto > 110; ant = t; let mueve = !solo;
    for (const o of L) { const d = o.meta > 0 && solo ? 1 : o.meta === 0 ? 0 : Math.max(o.meta, o.cur), falta = d - o.cur, k = (solo ? 1.35 : 5) * dt; o.cur = Math.abs(falta) <= k ? d : o.cur + Math.sign(falta) * k; pinta(o); if (o.cur !== d) mueve = true; }
    if (mueve) requestAnimationFrame(paso); else vivo = false;
  }
  const anda = () => { mide(); quieto = performance.now(); if (!vivo) { vivo = true; ant = 0; requestAnimationFrame(paso); } };
  addEventListener('scroll', anda, { passive: true }); addEventListener('resize', anda); mide(); L.forEach(o => { o.cur = o.meta > 0 ? 1 : 0; pinta(o); });
  window.COLOCA = () => L.map(o => +o.cur.toFixed(2));
})();
