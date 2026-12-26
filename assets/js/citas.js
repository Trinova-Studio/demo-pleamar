/*! Copyright (c) 2026 Trinova Studio. Todos los derechos reservados. Ver LICENSE. */
/* Pleamar: agenda, huecos y piezas comunes. La agenda de muestra se genera en el navegador y las citas se guardan solo en este dispositivo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SERV = [
    { id: 'corte', n: 'Corte', d: 'A tijera o a máquina, con lavado', m: 30, p: 14, i: 'tijera' },
    { id: 'corte-barba', n: 'Corte y barba', d: 'Las dos cosas en la misma visita', m: 45, p: 21, i: 'maquina' },
    { id: 'barba', n: 'Barba', d: 'Recorte, perfilado y toalla caliente', m: 30, p: 11, i: 'brocha' },
    { id: 'afeitado', n: 'Afeitado a navaja', d: 'Con brocha, espuma y dos pasadas', m: 45, p: 17, i: 'navaja' },
    { id: 'contornos', n: 'Repaso de contornos', d: 'Nuca y patillas entre corte y corte', m: 15, p: 6, i: 'maquina' },
    { id: 'nino', n: 'Corte de niño', d: 'Hasta 12 años', m: 30, p: 11, i: 'tijera' }
  ];
  const BARB = { nico: { n: 'Nico', h: 'tijera', dias: [2, 3, 4, 5, 6] }, samu: { n: 'Samu', h: 'máquina', dias: [3, 4, 5, 6] } };
  const FIESTAS = ['1-1', '6-1', '1-5', '15-8', '12-10', '1-11', '6-12', '8-12', '25-12'], TURNO = d => d === 0 || d === 1 ? [] : d === 6 ? [[600, 840]] : [[600, 840], [960, 1200]], CERA = 12, K = 'pleamar-citas', KB = 'pleamar-bloqueos', KA = 'pleamar-avisos';
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const clave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, fecha = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d); };
  const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, euros = n => n + ' €', serv = id => SERV.find(s => s.id === id);
  const hoy = () => clave(new Date()), ahora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const dista = k => Math.round((fecha(k) - fecha(hoy())) / 864e5);
  const largo = k => fecha(k).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''), cuando = k => ({ 0: 'hoy', 1: 'mañana' })[dista(k)] || 'el ' + largo(k), May = t => t[0].toUpperCase() + t.slice(1);
  // Próximos días en los que se abre
  const dias = (n = 10) => { const r = [], d = fecha(hoy()); while (r.length < n) { const t = TURNO(d.getDay()); if (t.length && !FIESTAS.includes(`${d.getDate()}-${d.getMonth() + 1}`) && !(clave(d) === hoy() && ahora() > t.at(-1)[1] - 30)) r.push(clave(d)); d.setDate(d.getDate() + 1); } return r; };
  const azar = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const GENTE = ['Marcos', 'Iker', 'Julián', 'Óscar', 'Dani', 'Rubén', 'Hugo', 'Tomás', 'Pau', 'Leo', 'Andrés', 'Gael', 'Mateo', 'Bruno', 'Raúl', 'Joel'], memo = {};
  // Citas de muestra: siempre las mismas para un día y un barbero; los días cercanos están más llenos
  function muestra(k, b) {
    if (memo[k + b]) return memo[k + b]; const d = fecha(k), r = azar(k + b), out = []; if (!BARB[b].dias.includes(d.getDay())) return memo[k + b] = out;
    const lleno = Math.min(.94, Math.max(.2, .72 - Math.max(0, dista(k)) * .036 + (d.getDay() >= 5 ? .14 : 0) + (r() - .5) * .2));
    for (const [a, z] of TURNO(d.getDay())) for (let t = a; t < z;) { const s = SERV[Math.floor(r() * 5.4)], m = Math.min(s.m, z - t); if (r() < lleno) { out.push({ h: t, m, s: s.id, c: GENTE[Math.floor(r() * GENTE.length)] }); t += m; } else t += 30 - t % 30; }
    return memo[k + b] = out;
  }
  const ocupado = (k, b, sin) => [...muestra(k, b), ...lee(K).filter(c => c.k === k && c.b === b && c.id !== sin).map(c => ({ ...c, mia: true })), ...lee(KB).filter(c => c.k === k && c.b === b).map(c => ({ ...c, bloqueo: true }))].sort((a, z) => a.h - z.h);
  // Horas a las que cabe un servicio de m minutos. b vacío = con cualquiera
  function huecos(k, b, m = 30, sin) {
    if (!b) { const t = {}; for (const x in BARB) for (const h of huecos(k, x, m, sin)) t[h.h] ||= h; return Object.values(t).sort((a, z) => a.h - z.h); }
    const d = fecha(k).getDay(); if (!BARB[b].dias.includes(d)) return []; const oc = ocupado(k, b, sin), min = k === hoy() ? ahora() + 10 : 0, r = [];
    for (const [a, z] of TURNO(d)) for (let t = a; t + m <= z; t += 15) if (t >= min && !oc.some(c => t < c.h + c.m && t + m > c.h) && (t % 30 === 0 || oc.some(c => c.h + c.m === t))) r.push({ h: t, b }); return r;
  }
  const nivel = (k, b) => { let t = 0, o = 0; for (const x of b ? [b] : Object.keys(BARB)) { const d = fecha(k).getDay(); if (!BARB[x].dias.includes(d)) continue; for (const [a, z] of TURNO(d)) t += z - a; for (const c of ocupado(k, x)) o += c.m; if (k === hoy()) for (const [a, z] of TURNO(d)) for (let q = a; q < z; q += 15) if (q < ahora() && !ocupado(k, x).some(c => q >= c.h && q < c.h + c.m)) o += 15; } return t ? Math.min(1, o / t) : 1; };
  const primero = (b, m = 30) => { for (const k of dias(14)) { const h = huecos(k, b, m)[0]; if (h) return { k, ...h }; } };

  /* Un tubo por día: el nivel del líquido es lo lleno que está */
  function tubos(el, op) {
    const pinta = () => {
      const { b = '', m = 30, sel, sin } = op.estado(), ds = dias(), foco = el.contains(document.activeElement); el.setAttribute('role', 'radiogroup');
      const viejos = Object.fromEntries($$('.tubo', el).map(t => [t.dataset.k, t]));
      el.replaceChildren(...ds.map(k => { const n = huecos(k, b, m, sin).length, d = fecha(k), t = viejos[k] || Object.assign(document.createElement('button'), { type: 'button', className: 'tubo', innerHTML: '<span class="tubo__d"></span><span class="tubo__n"></span><span class="tubo__v" aria-hidden="true"><i></i></span><span class="tubo__h"></span>' }); t.dataset.k = k; t.setAttribute('role', 'radio'); t.setAttribute('aria-checked', k === sel); t.tabIndex = k === (sel || ds[0]) ? 0 : -1; t.classList.toggle('lleno', !n);
        $('.tubo__d', t).textContent = { 0: 'Hoy', 1: 'Mañana' }[dista(k)] || d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''); $('.tubo__n', t).textContent = d.getDate(); const libra = b && !BARB[b].dias.includes(d.getDay()); t.classList.toggle('libra', !!libra); $('.tubo__h', t).textContent = n ? `${n} ${n === 1 ? 'hora' : 'horas'}` : libra ? 'Libra' : 'Lleno'; t.setAttribute('aria-label', `${May(largo(k))}, ${n ? n + (n === 1 ? ' hora libre' : ' horas libres') : libra ? 'libra' : 'lleno'}`); const v = libra ? 0 : n ? Math.min(.93, nivel(k, b)) : 1; requestAnimationFrame(() => requestAnimationFrame(() => t.style.setProperty('--v', v.toFixed(3)))); t.onclick = () => op.elige(k); return t; }));
      if (foco) $('[tabindex="0"]', el)?.focus();
    };
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const t = $$('.tubo', el), i = t.indexOf(document.activeElement), x = t[(i + d + t.length) % t.length]; op.elige(x.dataset.k); $(`[data-k="${x.dataset.k}"]`, el)?.focus(); });
    pinta(); return pinta;
  }
  /* Horas libres de un día, por mañana y tarde */
  function horas(el, { k, b = '', m = 30, sel, sin, quien }, elige) {
    const hs = huecos(k, b, m, sin); el.replaceChildren();
    if (b && !BARB[b].dias.includes(fecha(k).getDay())) { el.innerHTML = `<div class="lleno-dia"><p><b>${BARB[b].n} libra ese día.</b> Elige otro día o pide hora con quien esté libre.</p></div>`; return; }
    if (!hs.length) { const ya = lee(KA).includes(k), d = document.createElement('div'); d.className = 'lleno-dia'; d.innerHTML = `<p><b>${May(cuando(k))} está todo cogido.</b> Muchas veces se cae alguna cita a última hora.</p><button type="button" class="boton boton--claro" ${ya ? 'disabled' : ''}>${ya ? 'Te avisaremos si queda una hora' : 'Avísame si queda una hora'}</button>`; $('button', d).onclick = e => { guarda(KA, [...lee(KA), k]); e.target.disabled = true; e.target.textContent = 'Te avisaremos si queda una hora'; }; el.append(d); return; }
    for (const [t, a, z] of [['Por la mañana', 0, 900], ['Por la tarde', 900, 1440]]) { const l = hs.filter(h => h.h >= a && h.h < z); if (!l.length) continue; const g = document.createElement('div'); g.className = 'horas__g'; g.innerHTML = `<h3>${t}</h3><div class="horas__l"></div>`; $('div', g).append(...l.map(h => { const x = document.createElement('button'); x.type = 'button'; x.className = 'hora'; x.innerHTML = `<b>${hora(h.h)}</b>${quien ? `<small>${BARB[h.b].n}</small>` : ''}`; x.setAttribute('aria-label', `${hora(h.h)} con ${BARB[h.b].n}`); if (sel !== undefined) x.setAttribute('aria-pressed', sel === h.h); x.onclick = () => elige(h); return x; })); el.append(g); }
  }
  // El rótulo se llena según lo ocupado que esté el primer día abierto
  const d0 = dias(1)[0], marca = () => $$('.logo').forEach(l => l.style.setProperty('--v', nivel(d0).toFixed(2))); marca();
  const mia = () => lee(K).filter(c => c.k > hoy() || (c.k === hoy() && c.h + c.m > ahora())).sort((a, z) => a.k === z.k ? a.h - z.h : a.k < z.k ? -1 : 1);
  const micita = $('.micita'); if (micita && mia().length) { const c = mia()[0]; micita.textContent = `Tu cita: ${dista(c.k) < 2 ? cuando(c.k) : fecha(c.k).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}, ${hora(c.h)}`; micita.classList.add('hay'); }
  window.P = { $, $$, SERV, BARB, CERA, K, KB, lee, guarda, clave, fecha, hora, euros, serv, hoy, ahora, dista, largo, cuando, May, dias, TURNO, ocupado, huecos, nivel, primero, tubos, horas, mia, marca };
})();
