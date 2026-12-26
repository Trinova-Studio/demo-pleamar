/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
/* Las cifras llegan rodando, como un marcador, y se paran en su valor: de izquierda a derecha y en el orden en que aparecen en pantalla.
   Los números que pasan se pintan con CSS (::before), así que el texto real está siempre completo para lectores de pantalla y buscadores. */
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !Element.prototype.animate) return;
  const QUE = '.ya__h,.tubo__n,.hora b,#precios strong,.barbero__h b,.horario td', hechos = new WeakSet(); let turno = 0;
  function rueda(el, espera) {
    el.style.opacity = ''; const txt = el.textContent, cs = getComputedStyle(el), em = parseFloat(cs.fontSize), paso = Math.max(em * 1.02, parseFloat(cs.lineHeight) || 0), grande = em > 90, salto = Math.min(130, 520 / txt.replace(/\D/g, '').length); let i = 0, fin = null; const f = document.createDocumentFragment(), an = [];
    for (const c of txt) {
      if (!/\d/.test(c)) { f.append(c); continue; }
      const r = document.createElement('span'), t = document.createElement('span'); r.className = 'rodillo'; r.textContent = c; t.className = 'rodillo__t'; t.setAttribute('aria-hidden', 'true'); const n = (grande ? 16 : 11) + Math.round(i * salto / 32);
      for (let k = 0; k <= n; k++) { const d = document.createElement('i'); d.dataset.n = (+c + k * 7) % 10; d.style.top = -k * paso + 'px'; t.append(d); }
      r.append(t); f.append(r); an.push([t, n, i++]);
    }
    if (!i) return; el.replaceChildren(f); el.classList.add('rodando');
    for (const [t, n, k] of an) fin = t.animate([{ transform: `translateY(${n * paso}px)` }, { transform: 'none' }], { duration: (grande ? 950 : 700) + k * salto, delay: espera, easing: 'cubic-bezier(.16,.72,.2,1)', fill: 'backwards' });
    const primero = an[0][0]; fin.finished.then(() => { el.classList.remove('rodando'); if (el.contains(primero)) el.textContent = txt; }).catch(() => { });
  }
  const ojo = new IntersectionObserver(l => {
    const v = l.filter(e => e.isIntersecting).map(e => e.target).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1), t = performance.now(); turno = Math.max(turno, t);
    for (const el of v) { ojo.unobserve(el); rueda(el, Math.min(520, turno - t)); turno += 55; }
  }, { rootMargin: '0px 0px -5% 0px', threshold: .2 });
  const apunta = z => z.querySelectorAll(QUE).forEach(el => { if (hechos.has(el) || !/\d/.test(el.textContent) || el.children.length) return; hechos.add(el); el.style.opacity = 0; ojo.observe(el); });
  apunta(document); const h = document.querySelector('#horas'); if (h) new MutationObserver(() => apunta(h.parentElement)).observe(h, { childList: true, subtree: true });
})();
