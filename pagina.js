{
  // ▼ Cupos gratis que quedan: cambiar este número cada vez que se entregue uno.
  const CUPOS_LIBRES = 2, CUPOS_TOTAL = 3; // 1 tomado: Exotic Coffee of Loja (31-12-2026)
  const WHATSAPP = '56972127366';

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const crear = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ln = (a, b, x) => cl((x - a) / (b - a)), ss = (a, b, x) => { const k = ln(a, b, x); return k * k * (3 - 2 * k); };
  if (quieto) document.documentElement.classList.add('quieto');

  /* ── Ampolletas de las carteleras: se reparten parejas según el tamaño del botón y solo parpadean mientras se ven ── */
  {
    const NS = 'http://www.w3.org/2000/svg', el = (t, p, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
    const reparte = (b) => {
      const w = b.offsetWidth, h = b.offsetHeight, m = 6.5, r = 15.5, largo = 2 * (w + h - 4 * m) - (8 - 2 * Math.PI) * r, n = 2 * Math.round(largo / 26);
      $$('rect', b).forEach((q) => { for (const [k, v] of Object.entries({ x: m, y: m, width: w - 2 * m, height: h - 2 * m, rx: r, pathLength: n, 'stroke-dasharray': '0 2', 'stroke-dashoffset': q.parentNode.dataset.d })) q.setAttribute(k, v); });
    };
    const ve = new IntersectionObserver((es) => es.forEach((x) => { const si = x.isIntersecting && !quieto; x.target.classList.toggle('anima', si); if (si) x.target.classList.add('prendida'); })), mide = new ResizeObserver((es) => es.forEach((x) => reparte(x.target)));
    $$('.luz').forEach((b) => { const s = el('svg', b, { class: 'focos', 'aria-hidden': 'true' }); for (const d of [0, 1]) { const g = el('g', s); g.dataset.d = d; el('rect', g, { class: 'halo' }); el('rect', g, { class: 'foco' }); } reparte(b); mide.observe(b); ve.observe(b); });
  }

  /* ── El viaje ── */
  const viaje = $('#viaje'), esc = $('.escenario'), cine = $('#cine'), fondo = $('#fondo'), celu = $('#celu'), remate = $('#remate'), intro = $('#intro'), baja = $('#baja');
  let actual = 0;
  // En celulares y tablets basta un deslizamiento: el recorrido avanza solo hasta el video y recién ahí la página sigue bajando. En computador avanza con la rueda.
  const DURA = 8000, solo = !quieto && matchMedia('(hover: none) and (pointer: coarse)').matches; let fase = 0, hecho = 0, espera = 0; // fase: 0 inicio, 1 viajando, 2 llegó al video
  if (solo) document.documentElement.classList.add('solo');
  const palabras = (f) => { const w = f.textContent.split(' '); f.textContent = ''; w.forEach((x) => f.append(crear('span', '', x), ' ')); return { f, de: +f.dataset.de, a: +f.dataset.a, w: [...f.children] }; }, frases = $$('.viaje .frase').map(palabras);
  const dice = (w, x) => { const j = Math.floor(x * w.length); if (w.j === j) return; w.j = j; w.forEach((e, i) => { e.className = i < j ? 'dicha' : i === j ? 'ya' : ''; }); };
  // Secuencia de cuadros que avanza con la página. cuadros.js los baja y los abre en un hilo aparte; aquí solo se dibujan. Mantiene abiertos los cercanos: así el celular no se queda sin memoria.
  const secuencia = (lienzo, carpeta, N) => {
    const cx = lienzo.getContext('2d'), S = { modo: '', ultimo: -1, espera: false }; let mapas = new Map(), turno = 0, centro = -1, dir = 1, manda, hilo;
    const lejos = (i) => { const d = (i - centro) * dir; return d < -10 || d > 18; };
    const recibe = (m) => {
      if (m.t === 'falla') return local();
      if (m.yo !== turno || centro < 0 || lejos(m.i)) return m.mapa.close();
      const v = mapas.get(m.i); if (v) v.close(); mapas.set(m.i, m.mapa); if (S.ultimo < 0 || Math.abs(m.i - centro) < Math.abs(S.ultimo - centro)) seguir();
    };
    const pide = () => manda({ t: 'carga', yo: ++turno, base: new URL(`${carpeta}/${S.modo}`, document.baseURI).href, n: N[S.modo], salto: (navigator.connection || {}).saveData ? 4 : 1 });
    const local = () => { if (!hilo) return; hilo.terminate(); hilo = null; S.soltar(); manda = crearCuadros(recibe); if (S.modo) { pide(); if (centro >= 0) manda({ t: 'mira', c: centro, dir }); } };
    try { hilo = new Worker('cuadros.js'); hilo.onmessage = (e) => recibe(e.data); hilo.onerror = () => local(); manda = (m) => hilo.postMessage(m); } catch { manda = crearCuadros(recibe); }
    S.soltar = () => { if (centro < 0) return; mapas.forEach((b) => b.close()); mapas.clear(); centro = -1; manda({ t: 'suelta' }); };
    S.cargar = (m) => { if (m === S.modo) return; S.soltar(); S.modo = m; S.ultimo = -1; pide(); };
    S.tam = (w, h) => { const d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(w * d), H = Math.round(h * d); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; S.ultimo = -1; } };
    S.lista = (u) => S.ultimo >= 0 && Math.abs(S.ultimo - u * (N[S.modo] - 1)) <= 8;
    S.pinta = (u) => {
      const c = Math.round(u * (N[S.modo] - 1)); if (!(c >= 0)) return;
      if (c !== centro) { if (centro >= 0) dir = c > centro ? 1 : -1; centro = c; for (const [i, b] of mapas) if (lejos(i)) { b.close(); mapas.delete(i); } manda({ t: 'mira', c, dir }); }
      let m = -1; for (const i of mapas.keys()) if (m < 0 || Math.abs(i - c) < Math.abs(m - c)) m = i;
      if (m < 0 || m === S.ultimo || (S.ultimo >= 0 && Math.abs(S.ultimo - c) <= Math.abs(m - c))) return; const b = mapas.get(m), W = lienzo.width, H = lienzo.height, k = Math.max(W / b.width, H / b.height), w = b.width * k, h = b.height * k;
      cx.drawImage(b, (W - w) / 2, (H - h) / 2, w, h); S.ultimo = m;
    };
    return S;
  };
  const recorrido = secuencia($('#lienzo'), 'recorrido', { h: 160, v: 180 }), armado = secuencia($('#armado'), 'armado', { h: 112, v: 112 });
  // Celular: el recorrido es un video de verdad (recorrido/v.mp4 y h.mp4, 60 cuadros por segundo). Las imágenes sueltas quedan de respaldo por si el teléfono no deja reproducirlo (ahorro de batería).
  const TRAMO = 0.80, peli = solo ? crear('video') : null; let conPeli = !!peli, quierePeli = false, exige = false, junta = false;
  const sinPeli = () => { if (!conPeli) return; conPeli = false; peli.remove(); medir(); seguir(); };
  const arranca = () => { quierePeli = junta = false; peli.play().catch((e) => { if (e.name === 'NotAllowedError') quierePeli = true; else if (e.name !== 'AbortError') sinPeli(); }); };
  if (peli) {
    Object.assign(peli, { muted: true, defaultMuted: true, playsInline: true, preload: 'auto', disableRemotePlayback: true }); for (const a of ['muted', 'playsinline']) peli.setAttribute(a, ''); peli.setAttribute('aria-hidden', 'true'); peli.tabIndex = -1;
    peli.addEventListener('error', sinPeli); document.addEventListener('visibilitychange', () => { if (!document.hidden && conPeli && fase === 1 && !junta && hecho < TRAMO) arranca(); }); $('#lienzo').after(peli);
  }
  const pelicula = (m) => { if (peli.dataset.m === m) return; const t = peli.currentTime; peli.dataset.m = m; peli.src = `recorrido/${m}.mp4`; if (t) peli.addEventListener('loadedmetadata', () => { peli.currentTime = Math.min(t, peli.duration - 0.02); }, { once: true }); if (fase === 1) arranca(); else if (!fase) peli.play().then(() => { if (fase !== 1 || junta) peli.pause(); }).catch((e) => { exige = e.name === 'NotAllowedError'; }); }; // el iPhone solo baja el video si se le pide reproducir: parte y se detiene al instante
  let vw = 0, vh = 0, F = {}; const corta = crear('i', 'corta'); esc.append(corta); // mide la pantalla con la barra a la vista
  function medir() {
    // Safari esconde su barra al bajar y la pantalla crece: la escena siempre la llena completa
    esc.style.height = ''; if (!quieto && innerHeight > esc.clientHeight + 1) esc.style.height = innerHeight + 'px';
    const vs = Math.min(esc.clientHeight, corta.offsetHeight); vw = esc.clientWidth; vh = esc.clientHeight; const alto = vw / vh <= 0.8, set = $('#set'); recorrido.tam(vw, vh); armado.tam(set.clientWidth, set.clientHeight);
    const hp = alto ? Math.min(vs - 90 - remate.offsetHeight - 50, vs * 0.56) : Math.min(vs - 120, 860), w = hp * 9 / 16, x = alto ? vw / 2 : Math.max(vw * 0.27, w / 2 + 30), y = alto ? 82 + hp / 2 : 84 + (vs - 84) / 2 - 8;
    F = { hp, w, x, y, sube: alto ? (vh - vs) * 0.6 : 0, k: Math.max(hp / vh, w / vw) };
    if (!quieto) Object.assign(celu.style, { left: x - w / 2 + 'px', top: y - hp / 2 + 'px', width: w + 'px', height: hp + 'px' });
    if (!quieto) { if (conPeli) pelicula(alto ? 'v' : 'h'); else recorrido.cargar(alto ? 'v' : 'h'); if (armado.espera) armado.cargar(set.clientWidth / set.clientHeight < 1 ? 'v' : 'h'); }
  }
  function escena(p) {
    if (!conPeli) recorrido.pinta(ln(0, TRAMO, p));
    const s = ss(0.775, 0.875, p), k = 1 + (F.k - 1) * s, ix = Math.max(0, (vw - F.w / F.k) / 2) * s, iy = Math.max(0, (vh - F.hp / F.k) / 2) * s;
    cine.style.transform = s ? `translate(${(F.x - vw / 2) * s}px,${(F.y - vh / 2) * s}px) scale(${k})` : p < 0.045 && F.sube ? `translateY(${-F.sube * (1 - ss(0, 0.045, p))}px)` : ''; fondo.style.visibility = s || solo ? 'visible' : 'hidden'; if (s || solo) fondo.style.transform = `scale(${1.22 - 0.22 * ss(0.775, 0.97, p)})`; // al inicio el letrero queda sobre el texto aunque la barra del celular esté a la vista
    cine.style.clipPath = s ? `inset(${iy}px ${ix}px round ${28 / k * s}px)` : '';
    const o = 1 - ss(0.02, 0.09, p); intro.style.opacity = baja.style.opacity = o; intro.style.visibility = baja.style.visibility = o ? 'visible' : 'hidden';
    for (const { f, de, a, w } of frases) { const v = p > de && p < a; f.style.visibility = v ? 'visible' : 'hidden'; if (v) dice(w, ln(de, de + (a - de) * 0.72, p)); }
    const r = ss(0.86, 0.92, p); remate.style.visibility = r ? 'visible' : 'hidden'; remate.style.opacity = r; celu.style.visibility = s >= 0.999 ? 'visible' : 'hidden';
    if (s < 0.999 && !vh1.paused) vh1.pause();
  }

  /* ── Cómo se hace ── */
  const obra = $('.obra'), fija = $('.obra-fija'), pasos = $$('.pasos li'), msjs = $$('.ms'), tomas = $$('.toma'), chat = $('#chat'), guion = $('#guion'), remata = palabras($('#frase-final')), sigue = $('#sigue');
  const L = [0, 0.25, 0.50, 0.845, 1], MS = [0, 0.045, 0.09, 0.14, 0.185]; pasos.forEach((e, i) => e.style.setProperty('--i', i));
  function construir(p) {
    msjs.forEach((e, i) => e.classList.toggle('va', p >= MS[i])); // 1: la conversación
    const a = ss(0.23, 0.30, p), b = ss(0.475, 0.545, p); chat.style.transform = `translateY(${-a * 101}%)`; chat.style.visibility = a < 1 ? 'visible' : 'hidden'; // 2: el guion con sus bocetos
    guion.style.transform = `translateY(${(1 - a) * 100 - b * 125}%)`; guion.style.visibility = a > 0 && b < 1 ? 'visible' : 'hidden'; tomas.forEach((e, i) => e.style.setProperty('--v', ss(0.29 + i * 0.045, 0.345 + i * 0.045, p))); $('.timbre').classList.toggle('va', p > 0.44);
    armado.pinta(ln(0.49, 0.93, p)); // 3: la escena se arma sola
    const f = p > 0.86; remata.f.style.visibility = f ? 'visible' : 'hidden'; if (f) dice(remata.w, ln(0.86, 0.94, p)); // 4: el video
    pasos.forEach((e, i) => { e.style.setProperty('--p', ln(L[i], L[i + 1], p)); e.classList.toggle('ahora', p >= L[i] && (p < L[i + 1] || i === 3)); });
  }
  baja.onclick = () => { if (solo) partir(); else scrollTo({ top: vh }); };
  sigue.onclick = () => { const p = avance(obra, fija), y = scrollY + obra.getBoundingClientRect().top, meta = [0.225, 0.46, 0.835, 0.97].find((x) => x > p + 0.01); scrollTo({ top: meta ? y + meta * (obra.offsetHeight - fija.offsetHeight) : y + obra.offsetHeight - 60 }); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !quieto) { armado.espera = true; medir(); seguir(); o.disconnect(); } }, { rootMargin: '250% 0px' }).observe(obra);
  const avance = (e, pega) => { const r = e.getBoundingClientRect(); return cl(-r.top / (r.height - pega.offsetHeight)); };
  const nav = $('.nav'); let corre = false, suave = 0, antes = 0;
  function tic(ya) {
    corre = false; const dt = Math.min(50, Math.max(8, ya - antes)); antes = ya; // mismo ritmo a 30, 60 o 120 cuadros por segundo
    const r = viaje.getBoundingClientRect(); if (solo) viajar(dt, r);
    const meta = solo ? actual : avance(viaje, esc); actual += (meta - actual) * (1 - Math.exp(-dt / 90)); if (Math.abs(meta - actual) < 0.0004) actual = meta;
    const meta2 = avance(obra, fija); suave += (meta2 - suave) * (1 - Math.exp(-dt / 75)); if (Math.abs(meta2 - suave) < 0.0004) suave = meta2;
    nav.classList.toggle('solida', r.bottom < vh - 1); if (quieto) return;
    if (r.bottom > -vh) escena(actual); else recorrido.soltar();
    const q = obra.getBoundingClientRect(); if (q.top < vh * 1.5 && q.bottom > -vh) construir(suave); else armado.soltar();
    if (actual !== meta || suave !== meta2 || fase === 1) seguir();
  }
  const seguir = () => { if (!corre) { corre = true; requestAnimationFrame(tic); } };

  /* ── Celular: un solo deslizamiento recorre todo ── */
  const partir = () => { if (fase) return; fase = 1; hecho = espera = 0; antes = performance.now(); if (conPeli) { junta = !exige; if (!junta) arranca(); } seguir(); };
  function viajar(dt, r) {
    if (fase !== 1) return;
    if (r.bottom <= 0) { fase = 2; actual = 1; if (conPeli) peli.pause(); return; } // se fue a otra sección con un botón
    if (conPeli && hecho < TRAMO && !peli.ended) {
      // Con internet lento junta video antes de partir (máx. 3 segundos), para no detenerse a cada rato
      if (junta) { if (espera < 3000 && peli.readyState < 4 && peli.networkState === 2) { espera += dt; return; } arranca(); }
      // El video manda: los textos siguen su reloj y, si se detiene a cargar, esperan con él (nunca más de 6 segundos en total)
      if (espera < 6000 && (peli.paused || peli.readyState < 3)) { espera += dt; return; }
      const v = peli.duration ? peli.currentTime / peli.duration * TRAMO : hecho;
      hecho = Math.min(TRAMO, Math.max(hecho, hecho + dt / DURA + (espera < 6000 ? (v - hecho) * 0.08 : 0))); actual = hecho; return;
    }
    // Con internet lento espera a que lleguen las imágenes, pero nunca más de 4 segundos en total
    if (espera < 4000 && !conPeli && !recorrido.lista(ln(0, TRAMO, actual))) { espera += dt; return; }
    hecho = Math.min(1, hecho + dt / DURA); actual = hecho; if (hecho === 1) fase = 2;
  }
  if (solo) {
    let y0 = 0, tomado = false;
    addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; tomado = false; }, { passive: true });
    addEventListener('touchmove', (e) => {
      if (e.touches.length > 1 || !e.cancelable) return;
      const sube = y0 - e.touches[0].clientY; // dedo hacia arriba = bajar por la página
      if (!tomado && (fase === 2 || scrollY > 1 || (fase === 0 && sube < -3))) return;
      tomado = true; e.preventDefault(); if (sube > 8) partir();
    }, { passive: false });
    addEventListener('touchend', () => { if (quierePeli && conPeli) { quierePeli = false; peli.play().catch(sinPeli); } }, { passive: true }); // con ahorro de batería el teléfono exige que el dedo se levante
    addEventListener('wheel', (e) => { if (fase === 2 || scrollY > 1 || e.ctrlKey || (fase === 0 && e.deltaY <= 0)) return; e.preventDefault(); partir(); }, { passive: false });
    $('.logo').addEventListener('click', () => { fase = 0; actual = 0; if (conPeli) { peli.pause(); peli.currentTime = 0; } seguir(); }); // vuelve a la portada
  }

  /* ── Videos y momentos ── */
  const vh1 = $('#v-huincha'), vids = [vh1, ...$$('.marco video')];
  const MOMENTOS = {
    pez: [[0, 'Un dato que sorprende'], [8.3, 'El problema'], [16.7, 'El giro'], [24.4, 'Entra al local'], [29.9, 'Tu producto'], [44.5, 'Cómo llegar']],
    hui: [[0, 'Lo que pasó'], [3.9, 'La regla de la casa'], [13.5, 'Otros ya pudieron'], [24.4, 'Tu producto'], [35.3, 'Más opciones'], [44, 'Cómo llegar']]
  };
  const ir = (v, s) => { const f = () => { v.currentTime = s + 0.05; }; if (v.readyState) f(); else v.addEventListener('loadedmetadata', f, { once: true }); v.play().catch(() => {}); };
  const seguirVideo = (v, M, bs) => v.addEventListener('timeupdate', () => { let a = 0; M.forEach(([s], i) => { if (v.currentTime >= s) a = i; }); bs.forEach((b, i) => b.classList.toggle('ahora', i === a && v.currentTime > 0)); });
  vids.forEach((v) => v.addEventListener('play', () => vids.forEach((o) => o !== v && o.pause())));
  const fuera = new IntersectionObserver((e) => e.forEach((x) => { if (!x.isIntersecting) x.target.pause(); })); vids.forEach((v) => fuera.observe(v));
  const prender = (s) => { celu.classList.add('anda'); vh1.controls = true; ir(vh1, s); };
  $('#ver').onclick = () => prender(0);
  seguirVideo(vh1, MOMENTOS.hui, MOMENTOS.hui.map(([s, t]) => { const b = crear('button', '', t); b.type = 'button'; b.onclick = () => prender(s); $('#saltos').append(b); return b; }));
  $$('[data-momentos]').forEach((t) => {
    const k = t.dataset.momentos, v = $('video', t.closest('.ej')), M = MOMENTOS[k];
    seguirVideo(v, M, M.map(([s, txt], i) => {
      const b = crear('button'), im = crear('img'), p = crear('span'); b.type = 'button'; im.src = `momentos/${k}-${i + 1}.jpg`; im.alt = ''; im.width = 360; im.height = 640; im.loading = 'lazy';
      p.append(crear('b', '', txt), `Segundo ${Math.floor(s)}`); b.append(im, p); b.onclick = () => { ir(v, s); if (innerWidth <= 700) v.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); }; t.append(b); return b;
    }));
  });

  /* ── Letrero ── */
  const RUBROS = [['Panadería', 'Este pan se empezó a hacer ayer. Y por eso se acaba antes de las diez.'], ['Taller mecánico', 'Ese ruidito que llevas un mes ignorando ya tiene precio. Y sube cada semana.'], ['Peluquería', 'Llegó con una foto y mucho miedo. Se fue sacándose otra.'], ['Veterinaria', 'Tu perro no puede decirte qué le duele. Pero lleva días mostrándotelo.'], ['Contabilidad', 'Vendió más que nunca. Y a fin de mes no sabía dónde estaba la plata.'], ['Regalos', 'Tenía dos horas, ninguna idea y un aniversario esa misma noche.']];
  const rot = $('#rotulo'), sub = $('#sub'), campo = $('#t-nombre'); let elegido = 0, reloj;
  const encender = () => { rot.classList.remove('prende'); void rot.offsetWidth; rot.classList.add('prende'); };
  const contar = (i, vivo) => {
    elegido = i; sub.textContent = ''; const w = RUBROS[i][1].split(' ').map((x) => { const s = crear('span', '', x); sub.append(s, ' '); return s; });
    $$('#tabs button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); clearInterval(reloj); sub.classList.toggle('fija', !vivo || quieto);
    if (vivo) { $('#idea').textContent = RUBROS[i][1]; if (!quieto) { let j = 0; const paso = () => { w.forEach((s, k) => { s.className = k < j ? 'dicha' : k === j ? 'ya' : ''; }); if (j++ > w.length) clearInterval(reloj); }; paso(); reloj = setInterval(paso, 260); } }
  };
  RUBROS.forEach(([r], i) => { const b = crear('button', '', r); b.type = 'button'; b.onclick = () => contar(i, true); $('#tabs').append(b); }); contar(0, false);
  campo.addEventListener('input', () => {
    const n = campo.value.trim() || 'Tu negocio', b = $('b', rot), pal = n.split(/\s+/); let L = [n];
    if (n.length > 11 && pal.length > 1) { let mejor = 99; for (let i = 1; i < pal.length; i++) { const a = pal.slice(0, i).join(' '), c = pal.slice(i).join(' '), m = Math.max(a.length, c.length); if (m < mejor) { mejor = m; L = [a, c]; } } }
    b.textContent = ''; L.forEach((x, i) => { if (i) b.append(crear('br')); b.append(x); }); b.style.setProperty('--n', Math.max(7.5, ...L.map((x) => x.length)));
  });
  campo.addEventListener('change', encender);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { encender(); contar(0, true); o.disconnect(); } }, { threshold: 0.45 }).observe($('.fachada'));
  $('#llevar').addEventListener('click', () => { if (campo.value.trim()) $('#f-nombre').value = campo.value.trim(); if (!$('#f-rubro').value) $('#f-rubro').value = RUBROS[elegido][0]; });

  /* ── Cupos y pedido ── */
  for (let i = 0; i < CUPOS_TOTAL; i++) $('#cupos').append(crear('span', i < CUPOS_TOTAL - CUPOS_LIBRES ? 'cupo usado' : 'cupo', i < CUPOS_TOTAL - CUPOS_LIBRES ? 'Ocupado' : 'Libre'));
  $('#cupos').setAttribute('aria-label', `Quedan ${CUPOS_LIBRES} de ${CUPOS_TOTAL} cupos`);
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`; a.target = '_blank'; a.rel = 'noopener'; });
  // El mensaje se va escribiendo a la vista mientras se completa el formulario (en computador)
  const previo = $('#previo'), escribe = () => {
    previo.textContent = 'Hola, quiero un video de Letrero Vivo.';
    [['Negocio', '#f-nombre', 'el nombre de tu negocio'], ['Rubro y ciudad', '#f-rubro', 'qué vendes y dónde'], ['Lo que me hace distinto', '#f-distinto', 'eso que nadie más tiene']].forEach(([t, id, falta]) => { const v = $(id).value.trim(); previo.append(crear('br'), `${t}: `, crear('span', v ? '' : 'falta', v || falta)); });
  };
  $('#form').addEventListener('input', escribe); $('#llevar').addEventListener('click', escribe); escribe();
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); const d = new FormData(e.target), dis = d.get('distinto').trim();
    const m = `Hola, quiero un video de Letrero Vivo.\nNegocio: ${d.get('nombre').trim()}\nRubro y ciudad: ${d.get('rubro').trim()}` + (dis ? `\nLo que me hace distinto: ${dis}` : '');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
  });

  medir(); actual = solo ? 0 : avance(viaje, esc); seguir();
  addEventListener('scroll', seguir, { passive: true }); let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho && innerWidth < 1000 && innerHeight <= esc.clientHeight + 1 && Math.abs(innerHeight - esc.clientHeight) < 160) return; ancho = innerWidth; medir(); seguir(); });
  if (document.fonts) document.fonts.ready.then(() => { medir(); seguir(); });
}
