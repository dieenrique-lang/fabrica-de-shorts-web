/* Baja y abre los cuadros de una secuencia. Corre en un hilo aparte para no trabar el desplazamiento (si el navegador no puede, pagina.js lo usa en el mismo hilo). */
self.crearCuadros = (envia) => {
  let turno = 0, base = '', n = 0, salto = 1, centro = 0, dir = 1, activo = false, blobs = [], pedidos = new Set(), dados = new Set(), abriendo = 0;
  const ATRAS = 6, ADELANTE = 14, lejos = (i) => { const d = (i - centro) * dir; return d < -ATRAS - 4 || d > ADELANTE + 4; };
  const abre = () => {
    if (!activo) return;
    for (let d = 0; d <= ADELANTE && abriendo < 2; d++) for (const i of d && d <= ATRAS ? [centro + d * dir, centro - d * dir] : [centro + d * dir]) {
      if (abriendo >= 2 || !blobs[i] || dados.has(i)) continue;
      const yo = turno; dados.add(i); abriendo++;
      createImageBitmap(blobs[i]).then((mapa) => { if (yo === turno && activo && dados.has(i)) envia({ t: 'cuadro', yo, i, mapa }, [mapa]); else mapa.close(); }).catch(() => { envia({ t: 'falla' }); }).finally(() => { abriendo--; abre(); });
    }
  };
  // Primero uno de cada ocho, para que todo el recorrido funcione enseguida; después los más próximos a donde va la persona.
  const siguiente = () => {
    for (let i = 0; i < n; i += 8) if (!pedidos.has(i)) return i;
    for (let d = 0; d < n; d++) for (const i of d % 3 ? [centro + d * dir] : [centro + d * dir, centro - d / 3 * dir]) if (i >= 0 && i < n && i % salto === 0 && !pedidos.has(i)) return i;
    for (let i = 0; i < n; i += salto) if (!pedidos.has(i)) return i;
    return -1;
  };
  const obrero = async (yo) => {
    for (let i; yo === turno && (i = siguiente()) >= 0;) {
      pedidos.add(i);
      for (let v = 0; v < 2 && yo === turno; v++) try { const r = await fetch(`${base}/${String(i + 1).padStart(3, '0')}.webp`); if (r.ok) { const b = await r.blob(); if (yo === turno) { blobs[i] = b; abre(); } } break; } catch { /* un segundo intento y sigue */ }
    }
  };
  return (m) => {
    if (m.t === 'carga') { // baja, pero no abre nada hasta saber dónde está la persona ('mira')
      ({ yo: turno, base, n, salto } = m); blobs = Array(n); pedidos = new Set(); dados = new Set(); activo = false; for (let k = 0; k < 6; k++) obrero(turno); }
    if (m.t === 'mira') { activo = true; dir = m.dir; centro = m.c; for (const i of dados) if (lejos(i)) dados.delete(i); abre(); }
    if (m.t === 'suelta') { activo = false; dados.clear(); }
  };
};
if (typeof document === 'undefined') { const h = self.crearCuadros((m, t) => { try { self.postMessage(m, t); } catch { self.postMessage({ t: 'falla' }); } }); self.onmessage = (e) => h(e.data); }
