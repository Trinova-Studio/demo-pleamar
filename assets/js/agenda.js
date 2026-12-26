/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
(() => {
  const { $, $$, BARB, KB, lee, guarda, hora, serv, May, largo, dias, TURNO, fecha, ocupado, nivel, tubos, euros, hoy, ahora } = P; let k = dias()[0]; const z = $('#jornada'), pintaT = tubos($('#tubos'), { estado: () => ({ sel: k }), elige: x => { k = x; pinta(); } });
  function pinta() {
    pintaT(); $('#dia').textContent = May(largo(k)); const T = TURNO(fecha(k).getDay()), ini = T[0][0], fin = T.at(-1)[1]; z.style.setProperty('--q', (fin - ini) / 15); let total = 0, n = 0;
    z.innerHTML = `<div class="jornada__r" aria-hidden="true">${Array.from({ length: (fin - ini) / 60 + 1 }, (_, i) => `<span style="grid-row:${i * 4 + 1}">${hora(ini + i * 60)}</span>`).join('')}</div>` + Object.entries(BARB).map(([b, x]) => { if (!x.dias.includes(fecha(k).getDay())) return `<section class="jornada__b"><h3>${x.n}</h3><p class="jornada__l">Libra</p></section>`;
      const oc = ocupado(k, b), li = oc.map(c => { if (!c.bloqueo) { total += serv(c.s).p; n++; } return `<li class="${c.mia ? 'mia' : c.bloqueo ? 'bloqueo' : ''}" style="grid-row:${(c.h - ini) / 15 + 1}/span ${c.m / 15}">${c.bloqueo ? `<button type="button" data-l="${c.id}"><b>${hora(c.h)}</b> Bloqueada, pulsa para abrirla</button>` : `<b>${hora(c.h)}</b> <span></span>`}</li>`; });
      for (const [a, f] of T) for (let t = a; t < f; t += 30) if (!oc.some(c => t < c.h + c.m && t + 30 > c.h)) li.push(`<li class="libre" style="grid-row:${(t - ini) / 15 + 1}/span 2"><button type="button" data-t="${t}" data-b="${b}" ${k === hoy() && t < ahora() ? 'disabled' : ''}><b>${hora(t)}</b> Libre</button></li>`);
      if (T[1]) li.push(`<li class="pausa" style="grid-row:${(T[0][1] - ini) / 15 + 1}/span ${(T[1][0] - T[0][1]) / 15}">Cerrado a mediodía</li>`); return `<section class="jornada__b" data-c="${b}"><h3>${x.n}</h3><ol>${li.join('')}</ol></section>`; }).join('');
    for (const b in BARB) { const oc = ocupado(k, b), s = $$(`[data-c=${b}] li>span`, z); oc.filter(c => !c.bloqueo).forEach((c, i) => { if (s[i]) s[i].textContent = `${c.mia ? c.c + ' (tu cita)' : c.c}, ${serv(c.s).n.toLowerCase()}`; }); }
    $('#cifras').innerHTML = `<div><dt>Citas</dt><dd>${n}</dd></div><div><dt>Ocupación</dt><dd>${Math.round(nivel(k) * 100)} %</dd></div><div><dt>Caja prevista</dt><dd>${euros(total)}</dd></div>`;
  }
  z.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) guarda(KB, lee(KB).filter(x => x.id !== b.dataset.l)); else guarda(KB, [...lee(KB), { id: Date.now().toString(36), k, b: b.dataset.b, h: +b.dataset.t, m: 30 }]); pinta(); };
  pinta();
})();
