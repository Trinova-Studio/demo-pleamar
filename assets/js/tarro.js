/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
/* Secuencia del tarro ligada al scroll. `pasos` son los fotogramas guardados en assets/tarro, en centésimas de segundo desde que se sueltan las piezas.
   Al bajar, caen los dos peines y la tijera; si dejas de bajar a medias, la caída termina sola y el agua se asienta. Solo al volver arriba del todo
   salen otra vez: subir un poco no la rebobina. */
(() => {
  const { pasos } = window.TARRO, pista = document.querySelector('.entrada'), lienzo = pista?.querySelector('canvas'); if (!lienzo) return;
  const fija = matchMedia('(prefers-reduced-motion:reduce),(max-height:519px)'), N = pasos.length, FIN = pasos[N - 1];
  if (fija.matches || navigator.connection?.saveData) return;   // se queda la foto del tarro ya lleno
  const g = lienzo.getContext('2d'), im = Array(N); let cur = 0, meta = 0, ant = 0, antes = scrollY, sentido = 1, quieto = 0, vivo = false, visto = '', alto = 1;
  const mide = () => { alto = Math.max(1, pista.offsetHeight - innerHeight); }, avance = () => Math.max(0, Math.min(1, (scrollY - pista.offsetTop) / alto)) * FIN;
  const carga = i => im[i] ??= new Promise((si, no) => { const x = new Image(); x.onload = () => si(createImageBitmap(x)); x.onerror = no; x.src = `assets/tarro/${String(pasos[i]).padStart(3, '0')}.webp`; }).then(b => { im[i] = b; visto = ''; anda(); }).catch(() => { });
  const lista = i => im[i] && !im[i].then, cerca = (i, s) => { while (i >= 0 && i < N && !lista(i)) i += s; return lista(i) ? i : -1; };
  function pinta() {
    let k = 0; while (k < N - 2 && pasos[k + 1] <= cur) k++; let a = cerca(k, -1), b = cerca(k + 1, 1); if (a < 0) a = b; if (b < 0) b = a; if (a < 0) return;
    const f = a === b ? 0 : Math.round((cur - pasos[a]) / (pasos[b] - pasos[a]) * 16) / 16, v = a + ' ' + b + ' ' + f; if (v === visto) return; visto = v;
    if (lienzo.width !== im[a].width) { lienzo.width = im[a].width; lienzo.height = im[a].height; }
    g.globalAlpha = 1; g.drawImage(f >= 1 ? im[b] : im[a], 0, 0); if (f > 0 && f < 1) { g.globalAlpha = f; g.drawImage(im[b], 0, 0); } pista.classList.add('viva');
  }
  function anda() { if (!vivo) { vivo = true; ant = 0; requestAnimationFrame(paso); } }
  function paso(t) {
    const dt = ant ? Math.min(50, t - ant) / 1000 : .016, solo = t - quieto > 110; ant = t;
    const d = meta < 3 ? 0 : solo ? FIN : sentido > 0 ? Math.max(meta, cur) : cur, falta = d - cur, v = Math.min(solo ? 85 : 260, 30 + Math.abs(falta) * 11);   // sola va casi a tiempo real; con el dedo, pegada al scroll
    cur = Math.abs(falta) <= v * dt ? d : cur + Math.sign(falta) * v * dt; pinta(); if (cur !== d || !solo) requestAnimationFrame(paso); else vivo = false;
  }
  addEventListener('scroll', () => { const m = avance(); if (scrollY !== antes) sentido = scrollY > antes ? 1 : -1; antes = scrollY; if (m === meta) return; meta = m; quieto = performance.now(); anda(); }, { passive: true });
  addEventListener('resize', mide); pista.classList.add('con-scroll'); mide(); meta = cur = avance();
  (async () => { await carga(pasos.findLastIndex(p => p <= cur)); for (const s of [6, 3, 1]) { const l = []; for (let i = 0; i < N; i += s) if (!im[i]) l.push(i); while (l.length) await Promise.all(l.splice(0, 6).map(carga)); } })();
  window.TARRO.estado = () => ({ cur, meta, N, FIN, listas: im.filter(x => x && !x.then).length });
})();
