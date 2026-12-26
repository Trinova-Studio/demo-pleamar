/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
(() => {
  const { $, $$, SERV, BARB, hora, cuando, May, primero, tubos, horas, dias, largo, euros, hoy, ahora, TURNO, huecos } = P;
  const ir = h => `reservar.html?d=${h.k}&h=${h.h}&b=${h.b}`, ya = primero();
  if (ya) { $('.ya__c').textContent = `${May(cuando(ya.k))}, con ${BARB[ya.b].n}`; $('.ya__h').textContent = hora(ya.h); $('.ya .boton').href = ir(ya); $('.ya .boton').textContent = `Reservar a las ${hora(ya.h)}`; }
  let sel = ya?.k || dias()[0], caja = $('#horas'); const pinta = tubos($('#tubos'), { estado: () => ({ sel }), elige: k => { sel = k; todo(); } });
  function todo() { pinta(); $('#dia').textContent = May(largo(sel)); horas(caja, { k: sel, quien: true }, h => location.href = ir({ k: sel, ...h })); } todo();
  $('#precios').innerHTML = SERV.map(s => `<li><a href="reservar.html?s=${s.id}"><span class="precios__i"><img src="assets/objetos/${s.i}.webp" alt="" width="120" height="120" loading="lazy"></span><span class="precios__n"><b>${s.n}</b><small>${s.d}</small></span><span class="precios__m">${s.m} min</span><strong>${euros(s.p)}</strong></a></li>`).join('');
  for (const b in BARB) { const h = primero(b), c = $(`[data-barbero=${b}]`); $('.barbero__h', c).innerHTML = h ? `Su primera hora libre es ${cuando(h.k)} a las <b>${hora(h.h)}</b>` : ''; $('a', c).href = `reservar.html?b=${b}`; }
  const d = new Date().getDay(), t = TURNO(d), m = ahora(), ab = t.find(([a, z]) => m >= a && m < z), pr = t.find(([a]) => a > m); $('.ahora').textContent = ab ? `Ahora está abierta, hasta las ${hora(ab[1])}.` : pr ? `Ahora está cerrada. Abre a las ${hora(pr[0])}.` : 'Ahora está cerrada.';
  $$('.horario tr')[d < 2 ? 2 : d === 6 ? 1 : 0].classList.add('hoy');
})();
