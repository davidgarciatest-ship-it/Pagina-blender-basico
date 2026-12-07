(() => {
  const R = document.documentElement;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* Modo claro y oscuro (se recuerda la elección) */
  const tema = $('#tema');
  let guardado = null;
  try { guardado = localStorage.getItem('tema'); } catch (e) {}
  function setTema(v) {
    R.dataset.tema = v;
    tema.setAttribute('aria-pressed', v === 'oscuro');
    tema.textContent = v === 'oscuro' ? 'Modo claro' : 'Modo oscuro';
    try { localStorage.setItem('tema', v); } catch (e) {}
  }
  setTema(guardado || (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'));
  tema.onclick = () => setTema(R.dataset.tema === 'oscuro' ? 'claro' : 'oscuro');

  /* Menú: hamburguesa en celular y submenú Aprender */
  const menu = $('#menu'), burger = $('#burger');
  const cerrar = () => {
    $$('.has-sub.open').forEach(l => { l.classList.remove('open'); l.firstElementChild.setAttribute('aria-expanded', false); });
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  };
  burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
  $$('.has-sub>button').forEach(b => b.onclick = e => {
    e.stopPropagation();
    b.setAttribute('aria-expanded', b.parentNode.classList.toggle('open'));
  });
  document.addEventListener('click', e => {
    if (e.target.closest('#burger') || e.target.closest('#tema')) return;
    cerrar();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });

  /* Barra de progreso y número de sección actual */
  const barra = $('#prog i'), etapa = $('#etapa'), secs = $$('main>section[data-n]');
  const progreso = () => {
    const max = R.scrollHeight - innerHeight;
    barra.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    let n = 1;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) n = +s.dataset.n; });
    etapa.textContent = 'Sección ' + n + ' de 14';
  };
  addEventListener('scroll', progreso, { passive: true });
  progreso();

  /* Sección 3: áreas de la interfaz */
  const info = $('#area-info');
  $$('.area').forEach(a => {
    const mostrar = () => {
      $$('.area').forEach(x => x.classList.remove('on'));
      a.classList.add('on');
      info.innerHTML = '<h3>' + a.dataset.t + '</h3><p>' + a.dataset.d + '</p>';
    };
    a.addEventListener('click', mostrar);
    a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostrar(); } });
  });

  /* Sección 5: resaltar ejes */
  const EJES = {
    x: ['Eje X (rojo)', 'Va de izquierda a derecha.'],
    y: ['Eje Y (verde)', 'Va de adelante hacia atrás: es la profundidad.'],
    z: ['Eje Z (azul)', 'Va de abajo hacia arriba: es la altura. En Blender la altura es Z, no Y.']
  };
  const ejes = $('.axes'), infoEje = $('#axes-info');
  $$('.sel button').forEach(b => b.onclick = () => {
    const k = b.dataset.a;
    ejes.dataset.a = k;
    $$('.sel button').forEach(x => x.setAttribute('aria-pressed', x === b));
    infoEje.innerHTML = '<h3>' + EJES[k][0] + '</h3><p>' + EJES[k][1] + '</p>';
  });
  /* Sección 7: ver cada transformación en movimiento */
  $$('.ver').forEach(btn => btn.onclick = () => {
    const c = btn.closest('.tr');
    c.classList.remove('go');
    void c.offsetWidth;
    c.classList.add('go');
  });

  /* Sección 8: alternar entre Modo Objeto y Modo Edición */
  const cuboM = $('#cubo-m'), txtModo = $('#modo-txt');
  const MODOS = [
    ['Modo Objeto', 'Mueves, rotas y escalas el objeto completo.'],
    ['Modo Edición', 'Ves los vértices del cubo y cambias su forma, no su posición general.']
  ];
  $('#modo-btn').onclick = () => {
    const e = cuboM.classList.toggle('edit');
    txtModo.innerHTML = '<b>' + MODOS[+e][0] + '.</b> ' + MODOS[+e][1];
  };
  /* Sección 9: componentes de una malla */
  const MALLA = {
    v: ['Vértices: 8', 'Un vértice es un punto en el espacio 3D. El cubo tiene uno en cada esquina.'],
    e: ['Aristas: 12', 'Una arista es una línea recta que une dos vértices. Las punteadas quedan detrás del cubo.'],
    f: ['Caras: 6', 'Una cara es la superficie entre tres o más vértices. Las del cubo tienen cuatro y son lo que se ve al renderizar. Aquí se marcan 3; las otras 3 están detrás.']
  };
  const malla = $('.malla'), infoMalla = $('#malla-info');
  $$('.opt button').forEach(btn => btn.onclick = () => {
    const k = btn.dataset.m;
    malla.dataset.m = k;
    $$('.opt button').forEach(x => x.setAttribute('aria-pressed', x === btn));
    infoMalla.innerHTML = '<h3>' + MALLA[k][0] + '</h3><p>' + MALLA[k][1] + '</p>';
  });

  /* Sección 10: buscador de atajos */
  const ATAJOS = [
    ['Shift + A', 'Agregar un objeto nuevo desde el menú Agregar', 'Modo Objeto'],
    ['G', 'Mover', 'Objeto y Edición'],
    ['R', 'Rotar', 'Objeto y Edición'],
    ['S', 'Escalar', 'Objeto y Edición'],
    ['X o Y o Z', 'Limitar la transformación a un eje (se pulsa después de G, R o S)', 'Objeto y Edición'],
    ['Esc', 'Cancelar la transformación en curso', 'Objeto y Edición'],
    ['Tab', 'Alternar entre Modo Objeto y Modo Edición', 'Visor 3D'],
    ['1 o 2 o 3', 'Seleccionar vértices, aristas o caras', 'Modo Edición'],
    ['A o Alt + A', 'Seleccionar todo o quitar la selección', 'Modo Edición'],
    ['Shift + D', 'Duplicar lo seleccionado: la copia queda en su sitio y entra en modo mover', 'Objeto y Edición'],
    ['X o Supr', 'Borrar los objetos seleccionados', 'Modo Objeto'],
    ['Ctrl + Z o Shift + Ctrl + Z', 'Deshacer o rehacer la última acción', 'Cualquier modo'],
    ['F9', 'Mostrar los ajustes de la última operación para modificarlos', 'Cualquier modo'],
    ['Home', 'Encuadrar todos los objetos en la vista', 'Visor 3D'],
    ['Num .', 'Enfocar el objeto seleccionado', 'Visor 3D'],
    ['Num 1 o Num 3 o Num 7', 'Vista frontal, derecha o superior (con Ctrl, el lado opuesto)', 'Visor 3D'],
    ['Ctrl + Espacio', 'Maximizar o restaurar el área bajo el cursor', 'Cualquier área']
  ];
  const tb = $('#atajos-tb'), q = $('#buscar'), cuenta = $('#atajos-n');
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const teclas = t => t.split(' o ').map(a => a.split(' + ').map(k => '<kbd>' + k + '</kbd>').join(' + ')).join(' o ');
  const pintar = () => {
    const f = norm(q.value);
    const r = ATAJOS.filter(a => norm(a.join(' ')).includes(f));
    tb.innerHTML = r.map(a => '<tr><td>' + teclas(a[0]) + '</td><td>' + a[1] + '</td><td>' + a[2] + '</td></tr>').join('') || '<tr><td colspan="3">No hay atajos con ese texto.</td></tr>';
    cuenta.textContent = r.length + ' de ' + ATAJOS.length + ' atajos';
  };
  q.oninput = pintar;
  pintar();
})();

/* Sección 12: simulador 3D (proyección propia sobre canvas, sin librerías) */
(() => {
  const cv = document.getElementById('sim');
  if (!cv) return;
  const g = cv.getContext('2d'), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const D = Math.PI / 180, NOM = {cubo:'Cubo', esfera:'Esfera', cilindro:'Cilindro', cono:'Cono', plano:'Plano'};
  const M = [
    ['orbit', 'Orbita la vista', 'Mantén el botón central y arrastra. Sin él, activa Orbitar y arrastra sobre el visor.'],
    ['zoom', 'Acerca o aleja con la rueda', 'Gira la rueda del mouse sobre el visor o usa el botón Zoom.'],
    ['mover', 'Mueve un objeto con G', 'Haz clic en el objeto, pulsa G, mueve el mouse y haz clic para confirmar.'],
    ['rotar', 'Rota un objeto con R', 'Selecciona el objeto, pulsa R, mueve el mouse y haz clic.'],
    ['escalar', 'Escala un objeto con S', 'Selecciona el objeto, pulsa S, mueve el mouse y haz clic.'],
    ['eje', 'Limita una transformación a un eje', 'Pulsa G y luego X, Y o Z antes de confirmar con clic.'],
    ['agregar', 'Agrega un objeto con Shift + A', 'Con el mouse sobre el visor pulsa Shift + A y elige una forma.'],
    ['tab', 'Pulsa Tab para entrar al Modo Edición', 'Con el mouse sobre el visor pulsa Tab.']
  ];
  /* mallas locales: vértices y aristas */
  const ring = (n, z) => Array.from({length: n}, (_, i) => [Math.cos(i * 2 * Math.PI / n), Math.sin(i * 2 * Math.PI / n), z]);
  function malla(t) {
    let v = [], e = [];
    const loop = (a, o) => a.forEach((_, i) => e.push([o + i, o + (i + 1) % a.length]));
    if (t === 'cubo') { v = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]; e = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]; }
    else if (t === 'plano') { v = [[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]]; loop(v, 0); }
    else if (t === 'cilindro') { const a = ring(12, -1), c = ring(12, 1); v = a.concat(c); loop(a, 0); loop(c, 12); [0,3,6,9].forEach(i => e.push([i, i + 12])); }
    else if (t === 'cono') { const a = ring(12, -1); v = a.concat([[0,0,1]]); loop(a, 0); [0,3,6,9].forEach(i => e.push([i, 12])); }
    else { const a = ring(16, 0), c = a.map(p => [p[0], 0, p[1]]), d = a.map(p => [0, p[0], p[1]]); v = a.concat(c, d); loop(a, 0); loop(c, 16); loop(d, 32); }
    return {v, e};
  }
  const MESH = {};
  Object.keys(NOM).forEach(t => MESH[t] = malla(t));

  /* matemática: rotación Euler XYZ, cámara orbital y proyección */
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], dot2 = (a, b) => a[0]*b[0] + a[1]*b[1];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  function rot(v, r) {
    let [x, y, z] = v, c, s;
    c = Math.cos(r[0]); s = Math.sin(r[0]); [y, z] = [y*c - z*s, y*s + z*c];
    c = Math.cos(r[1]); s = Math.sin(r[1]); [x, z] = [x*c + z*s, -x*s + z*c];
    c = Math.cos(r[2]); s = Math.sin(r[2]); [x, y] = [x*c - y*s, x*s + y*c];
    return [x, y, z];
  }
  const mundo = (o, v) => { const q = rot([v[0]*o.s[0], v[1]*o.s[1], v[2]*o.s[2]], o.r); return [q[0]+o.p[0], q[1]+o.p[1], q[2]+o.p[2]]; };
  let W = 1, H = 1, B, obj, sel, cam, modo, tr, nav, hecho, drag, sobre = false, ultimo = [0, 0];
  function base() {
    const c = cam, eye = [c.t[0] + c.d*Math.cos(c.pit)*Math.cos(c.yaw), c.t[1] + c.d*Math.cos(c.pit)*Math.sin(c.yaw), c.t[2] + c.d*Math.sin(c.pit)];
    const F = norm(sub(c.t, eye)), R = norm(cross(F, [0, 0, 1]));
    B = {eye, F, R, U: cross(R, F), f: H * 1.1};
  }
  function proy(p) { const r = sub(p, B.eye), z = dot(r, B.F); return z < .1 ? null : [W/2 + B.f*dot(r, B.R)/z, H/2 - B.f*dot(r, B.U)/z]; }
  function linea(a, b, col, w) {
    const A = proy(a), C = proy(b);
    if (!A || !C) return;
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(C[0], C[1]); g.stroke();
  }
  function punto(p, r) { const q = proy(p); if (!q) return; g.fillStyle = '#FFB703'; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); }
  function render() {
    base();
    g.fillStyle = '#2b2b30'; g.fillRect(0, 0, W, H);
    for (let i = -10; i <= 10; i++) {
      linea([i, -10, 0], [i, 10, 0], i ? '#3d3d45' : '#3FB950', i ? 1 : 2);
      linea([-10, i, 0], [10, i, 0], i ? '#3d3d45' : '#E5484D', i ? 1 : 2);
    }
    obj.forEach((o, k) => {
      const vs = MESH[o.t].v.map(v => mundo(o, v)), act = k === sel;
      MESH[o.t].e.forEach(([a, c]) => linea(vs[a], vs[c], act ? '#FFB703' : '#d0d0d8', act ? 2 : 1.3));
      if (act) { if (modo === 'edicion') vs.forEach(v => punto(v, 3.5)); punto(o.p, 3); }
    });
    g.fillStyle = '#cfcfd6'; g.font = '12px Inter, sans-serif';
    g.fillText((modo === 'objeto' ? 'Modo Objeto' : 'Modo Edición') + ' | ' + (sel >= 0 ? NOM[obj[sel].t] : 'Sin selección'), 10, 18);
  }
  const msg = t => { $('#sim-msg').textContent = t; };
  function panel() {
    const o = obj[sel], f = a => a.map(x => x.toFixed(2)).join(' / ');
    $('#sim-prop').innerHTML = o ? '<b>' + NOM[o.t] + '</b><br>Posición ' + f(o.p) + ' m<br>Rotación ' + f(o.r.map(x => x / D)) + '°<br>Escala ' + f(o.s) : 'Nada seleccionado';
  }
  function pintarM() {
    $('#sim-m').innerHTML = M.map(m => '<li' + (hecho[m[0]] ? ' class="ok">' + m[1] + '<span class="sr"> (cumplida)</span>' : '>' + m[1]) + '</li>').join('');
    const n = M.filter(m => hecho[m[0]]).length;
    $('#sim-n').textContent = n + ' de ' + M.length;
    $('#sim-fin').textContent = n === M.length ? '¡Excelente! Completaste todas las misiones. Ya puedes pasar a la evaluación.' : '';
  }
  function ok(k) { if (hecho[k]) return; hecho[k] = 1; pintarM(); msg('Misión cumplida: ' + M.find(m => m[0] === k)[1] + '.'); }

  /* vista */
  function vista(t, dx, dy) {
    if (t === 'orbit') { cam.yaw -= dx * .008; cam.pit = Math.max(-1.5, Math.min(1.5, cam.pit + dy * .008)); ok('orbit'); }
    else if (t === 'pan') { const k = cam.d / B.f; for (let i = 0; i < 3; i++) cam.t[i] += (-B.R[i] * dx + B.U[i] * dy) * k; }
    else { cam.d = Math.min(40, Math.max(2, cam.d * (1 + dy * .01))); ok('zoom'); }
    render();
  }

  /* transformaciones modales: G, R, S */
  const aviso = () => msg({g: 'Mover', r: 'Rotar', s: 'Escalar'}[tr.m] + (tr.eje === null ? '' : ' en el eje ' + 'XYZ'[tr.eje]) + ': mueve el mouse. Clic confirma y Esc cancela.');
  function iniciar(m) {
    if (modo !== 'objeto') return msg('Vuelve al Modo Objeto con Tab para transformar.');
    if (sel < 0) return msg('Primero selecciona un objeto con un clic.');
    const o = obj[sel];
    tr = {m, eje: null, p0: ultimo, o0: {p: o.p.slice(), r: o.r.slice(), s: o.s.slice()}};
    aviso();
  }
  function transformar(p) {
    const o = obj[sel], t = tr, d = [p[0] - t.p0[0], p[1] - t.p0[1]], A = [[1,0,0], [0,1,0], [0,0,1]];
    o.p = t.o0.p.slice(); o.r = t.o0.r.slice(); o.s = t.o0.s.slice();
    if (t.m === 'g') {
      const a0 = proy(t.o0.p), pant = v => { const b = proy([t.o0.p[0] + v[0], t.o0.p[1] + v[1], t.o0.p[2] + v[2]]); return a0 && b ? [b[0] - a0[0], b[1] - a0[1]] : [0, 0]; };
      if (t.eje !== null) { const a = pant(A[t.eje]); o.p[t.eje] += dot2(d, a) / (dot2(a, a) || 1); }
      else { const ax = pant(A[0]), ay = pant(A[1]), det = ax[0]*ay[1] - ax[1]*ay[0]; if (Math.abs(det) > 1) { o.p[0] += (d[0]*ay[1] - d[1]*ay[0]) / det; o.p[1] += (ax[0]*d[1] - ax[1]*d[0]) / det; } }
    } else if (t.m === 'r') { o.r[t.eje === null ? 2 : t.eje] += d[0] * .01; }
    else { const f = 1 + d[0] * .01; o.s = t.o0.s.map((v, i) => t.eje === null || t.eje === i ? Math.max(.05, v * f) : v); }
    panel(); render();
  }
  function confirmar() { ok({g: 'mover', r: 'rotar', s: 'escalar'}[tr.m]); if (tr.eje !== null) ok('eje'); tr = null; msg('Transformación confirmada.'); }
  function cancelar() { const o = obj[sel], t = tr; o.p = t.o0.p; o.r = t.o0.r; o.s = t.o0.s; tr = null; msg('Transformación cancelada con Esc.'); panel(); render(); }
  function elegir(p) {
    let mejor = -1, md = 30;
    obj.forEach((o, k) => [o.p].concat(MESH[o.t].v.map(v => mundo(o, v))).forEach(w => { const q = proy(w); if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < md) { md = Math.hypot(q[0] - p[0], q[1] - p[1]); mejor = k; } }));
    sel = mejor; panel(); render();
    msg(sel >= 0 ? NOM[obj[sel].t] + ' seleccionado. Prueba con G, R o S.' : 'Nada seleccionado.');
  }
  function agregar(t) { obj.push({t, p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1]}); sel = obj.length - 1; $('#sim-add').hidden = true; ok('agregar'); panel(); render(); }

  /* teclado: solo actúa con el mouse sobre el visor */
  function tecla(k, e = {}) {
    const m = k.length === 1 ? k.toLowerCase() : k;
    if (tr) {
      if (m === 'Escape') { cancelar(); return true; }
      if (m === 'x' || m === 'y' || m === 'z') { tr.eje = 'xyz'.indexOf(m); transformar(ultimo); aviso(); return true; }
      return false;
    }
    if (m === 'g' || m === 'r' || m === 's') { iniciar(m); return true; }
    if (m === 'a' && e.shiftKey) { $('#sim-add').hidden = !$('#sim-add').hidden; return true; }
    if (m === 'Tab') { modo = modo === 'objeto' ? 'edicion' : 'objeto'; if (modo === 'edicion') ok('tab'); msg(modo === 'objeto' ? 'Modo Objeto.' : 'Modo Edición: ahora ves los vértices del objeto.'); render(); return true; }
    if (m === 'Home') { const n = obj.length || 1; cam.t = [0, 1, 2].map(i => obj.reduce((s, o) => s + o.p[i], 0) / n); cam.d = 9; render(); return true; }
    if (m === 'd' && e.shiftKey && sel >= 0 && modo === 'objeto') { const o = obj[sel]; obj.push({t: o.t, p: o.p.slice(), r: o.r.slice(), s: o.s.slice()}); sel = obj.length - 1; iniciar('g'); return true; }
    if ((m === 'x' || m === 'Delete') && sel >= 0 && modo === 'objeto') { obj.splice(sel, 1); sel = -1; panel(); render(); msg('Objeto borrado.'); return true; }
    const V = {Numpad1: [-90, 0], Numpad3: [0, 0], Numpad7: [-90, 89.5]};
    if (V[m]) { cam.yaw = V[m][0] * D; cam.pit = V[m][1] * D; render(); return true; }
    if (m === 'NumpadDecimal' && sel >= 0) { cam.t = obj[sel].p.slice(); render(); return true; }
    return false;
  }
  document.addEventListener('keydown', e => {
    if (!sobre || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (tecla(e.code.startsWith('Numpad') ? e.code : e.key, e)) e.preventDefault();
  });

  /* mouse y toque */
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerenter', e => { sobre = true; if (tr && !tr.touch) tr.p0 = pos(e); });
  cv.addEventListener('pointerleave', () => { sobre = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    const p = pos(e); ultimo = p; cv.focus();
    if (tr) {
      if (e.pointerType === 'touch') { tr.p0 = p; tr.touch = true; cv.setPointerCapture(e.pointerId); }
      else if (e.button === 0) confirmar();
      else if (e.button === 2) cancelar();
      return;
    }
    if (e.button === 1 || (e.button === 0 && (nav || e.altKey))) {
      drag = {t: e.button === 1 || !nav ? (e.shiftKey ? 'pan' : 'orbit') : nav, x: p[0], y: p[1]};
      cv.setPointerCapture(e.pointerId); e.preventDefault();
    } else if (e.button === 0) elegir(p);
  });
  cv.addEventListener('pointermove', e => {
    const p = pos(e); ultimo = p;
    if (drag) { const dx = p[0] - drag.x, dy = p[1] - drag.y; drag.x = p[0]; drag.y = p[1]; vista(drag.t, dx, dy); }
    else if (tr && (!tr.touch || e.pointerType === 'touch')) transformar(p);
  });
  cv.addEventListener('pointerup', () => { drag = null; if (tr && tr.touch) confirmar(); });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.d = Math.min(40, Math.max(2, cam.d * (e.deltaY > 0 ? 1.1 : .9))); ok('zoom'); render(); }, {passive: false});

  /* botones en pantalla */
  $$('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if ('xyz'.includes(k) && !tr) return msg('Primero pulsa G, R o S y después elige el eje.');
    tecla(k);
  });
  $$('[data-t]').forEach(b => b.onclick = () => agregar(b.dataset.t));
  $('#sim-addb').onclick = () => { $('#sim-add').hidden = !$('#sim-add').hidden; };
  $$('[data-nav]').forEach(b => b.onclick = () => {
    nav = nav === b.dataset.nav ? null : b.dataset.nav;
    $$('[data-nav]').forEach(x => x.setAttribute('aria-pressed', x.dataset.nav === nav));
    msg(nav ? 'Arrastra sobre el visor para ' + {orbit: 'orbitar', pan: 'desplazar', zoom: 'acercar o alejar'}[nav] + '.' : 'Navegación con botones desactivada.');
  });
  $('#sim-pista').onclick = () => { const m = M.find(x => !hecho[x[0]]); msg(m ? 'Pista: ' + m[2] : 'No quedan misiones por cumplir.'); };
  function inicio() {
    obj = [{t: 'cubo', p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1]}]; sel = 0; modo = 'objeto'; tr = null; nav = null; drag = null; hecho = {};
    cam = {yaw: -60 * D, pit: 25 * D, d: 9, t: [0, 0, 0]};
    $$('[data-nav]').forEach(x => x.setAttribute('aria-pressed', false));
    $('#sim-add').hidden = true;
    pintarM(); panel(); render();
    msg('Escena reiniciada. El cubo está seleccionado: prueba con G, R o S.');
  }
  $('#sim-reset').onclick = inicio;
  function ajustar() {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (obj) render();
  }
  ajustar(); inicio();
  new ResizeObserver(ajustar).observe(cv);
})();

/* Sección 13: evaluación con calificación automática */
(() => {
  const qs = document.getElementById('quiz-qs');
  if (!qs) return;
  const $ = s => document.querySelector(s), f = $('#quiz'), res = $('#quiz-res'), av = $('#quiz-aviso');
  const VF = ['Verdadero', 'Falso'];
  /* [pregunta, opciones, índice de la correcta, retroalimentación] */
  const Q = [
    ['¿Qué es Blender?', ['Una suite de creación 3D gratuita y de código abierto', 'Un editor de fotos de pago', 'Un programa solo para animación 2D', 'Un navegador web'], 0, 'Blender es una suite 3D gratuita y de código abierto: reúne modelado, animación, render y más.'],
    ['En Blender, el eje Z representa la altura.', VF, 0, 'En Blender la altura es Z, no Y.'],
    ['¿Cómo se orbita la vista con el mouse?', ['Girando la rueda', 'Botón central y arrastrar', 'Shift + botón central', 'Pulsando Esc'], 1, 'La rueda hace zoom y Shift + botón central desplaza la vista.'],
    ['Si te pierdes en el visor 3D, ¿qué tecla muestra todos los objetos?', ['Tab', 'Esc', 'Home', 'G'], 2, 'Home encuadra todos los objetos en la vista.'],
    ['La tecla R sirve para escalar un objeto.', VF, 1, 'R rota el objeto; para escalar se usa S.'],
    ['¿Qué atajo abre el menú Agregar?', ['Ctrl + Z', 'Shift + D', 'Tab', 'Shift + A'], 3, 'Shift + A abre el menú Agregar; Shift + D duplica y Ctrl + Z deshace.'],
    ['¿Qué tecla cancela una transformación en curso?', ['Esc', 'Enter', 'Tab', 'Home'], 0, 'Esc cancela la transformación y el objeto vuelve a como estaba.'],
    ['¿Qué hace la tecla Tab?', ['Duplica el objeto', 'Alterna entre Modo Objeto y Modo Edición', 'Borra el objeto', 'Cambia el color del objeto'], 1, 'Tab cambia entre Modo Objeto y Modo Edición.'],
    ['Un cubo tiene 8 vértices, 12 aristas y 6 caras.', VF, 0, 'Es correcto: un vértice en cada esquina, una arista por borde y una cara por lado.'],
    ['¿De qué color se dibuja el eje Y?', ['Rojo', 'Azul', 'Verde', 'Amarillo'], 2, 'X es rojo, Y verde y Z azul, como RGB.'],
    ['¿Qué objeto básico tiene forma de dona?', ['Cono', 'Toroide', 'Cilindro', 'Plano'], 1, 'El toroide tiene forma de dona.'],
    ['¿Qué es una arista?', ['Un punto en el espacio', 'Una superficie entre varios vértices', 'Una línea recta que une dos vértices', 'Un objeto completo'], 2, 'Los puntos son vértices y las superficies son caras.']
  ];
  function pintar() {
    qs.innerHTML = Q.map((q, i) => '<fieldset class="preg"><legend>' + (i + 1) + '. ' + q[0] + '</legend>' +
      q[1].map((o, j) => '<label class="op"><input type="radio" name="q' + i + '" value="' + j + '"><span>' + o + '</span></label>').join('') +
      '<p class="fb" hidden></p></fieldset>').join('');
    res.hidden = true; av.textContent = '';
  }
  f.addEventListener('submit', e => {
    e.preventDefault();
    const resp = Q.map((_, i) => { const c = f.querySelector('input[name=q' + i + ']:checked'); return c ? +c.value : -1; });
    const faltan = resp.filter(r => r < 0).length;
    const pregs = [...qs.querySelectorAll('.preg')];
    pregs.forEach((p, i) => p.classList.toggle('falta', resp[i] < 0));
    if (faltan) {
      av.textContent = 'Te faltan ' + faltan + (faltan === 1 ? ' pregunta' : ' preguntas') + ' por responder.';
      qs.querySelector('.preg.falta input').focus();
      return;
    }
    av.textContent = '';
    let aciertos = 0;
    pregs.forEach((p, i) => {
      const bien = resp[i] === Q[i][2];
      if (bien) aciertos++;
      p.querySelectorAll('.op').forEach((l, j) => {
        l.classList.toggle('bien', j === Q[i][2]);
        l.classList.toggle('mal', j === resp[i] && !bien);
        l.querySelector('input').disabled = true;
      });
      const fb = p.querySelector('.fb');
      fb.hidden = false;
      fb.textContent = (bien ? 'Correcto. ' : 'Incorrecto. La respuesta correcta es: ' + Q[i][1][Q[i][2]] + '. ') + Q[i][3];
    });
    const nota = Math.round(aciertos * 100 / Q.length) / 10;
    const m = nota >= 9 ? 'Excelente. Dominas los fundamentos de Blender.' : nota >= 7 ? 'Muy bien. Has comprendido los principales conceptos.' : nota >= 5 ? 'Debes reforzar algunos contenidos.' : 'Revisa los contenidos y vuelve a intentarlo.';
    res.hidden = false;
    res.innerHTML = '<h3>Calificación: ' + nota.toFixed(1) + ' / 10</h3><p>Acertaste ' + aciertos + ' de ' + Q.length + ' preguntas.</p><p><b>' + m + '</b></p>';
    res.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  });
  $('#quiz-reset').onclick = () => { pintar(); document.getElementById('evaluacion').scrollIntoView({behavior: 'smooth'}); };
  pintar();
})();
