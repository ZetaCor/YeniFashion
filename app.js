// ===== CONFIGURA AQUÍ =====
const WHATSAPP = '50760000000'; // tu número: 507 + número, sin + ni espacios
// [n.º de imagen, nombre, código, categoría, material de la foto, cuero, malla PVC y cuero, vinilo, canvas y cuero, colores]
// 0 = sin precio en el catálogo (esa opción no se muestra)
const P = [
  [2, 'Milagro', 'BOML001', 'Bandoleras', '100% cuero', 89, 55, 55, 0],
  [
    3,
    'Jeani',
    'BOML002',
    'Totes y hombro',
    '100% cuero con malla PVC',
    117,
    70,
    65,
    0,
    ['Negro', 'Beige', 'Rojo'],
  ],
  [
    4,
    'Rayado',
    'BOMY524',
    'Totes y hombro',
    '100% cuero con malla PVC',
    117,
    70,
    65,
    0,
  ],
  [
    5,
    'Pastora',
    'BOMY52-5',
    'De mano',
    '100% cuero con malla PVC',
    115,
    69,
    63,
    0,
  ],
  [
    6,
    'Cosmo',
    'BOMY52-6',
    'De mano',
    'Vinilo americano premium',
    117,
    66,
    65,
    0,
    ['Rojo', 'Beige', 'Negro'],
  ],
  [7, 'Maya', 'BOMY52-7', 'Bandoleras', 'Malla PVC y cuero', 98, 65, 59, 0],
  [8, 'Herraje', 'BOMY52-8-', 'Totes y hombro', '100% cuero', 127, 0, 67, 0],
  [
    9,
    'Gla-us',
    'BOMY52--10',
    'Bandoleras',
    'Malla PVC y cuero',
    110,
    0,
    59,
    65,
  ],
  [
    10,
    'Tote sencillo',
    'BOMY5-3-11',
    'Totes y hombro',
    'Malla PVC y cuero',
    110,
    0,
    59,
    59,
  ],
  [
    11,
    'Priscila',
    'BOMY5-4-12',
    'Totes y hombro',
    'Malla PVC y cuero',
    117,
    69,
    67,
    0,
  ],
  [
    12,
    'Priscila #2',
    'BOMY5-4-12',
    'Totes y hombro',
    '100% cuero / malla PVC y cuero',
    117,
    79,
    67,
    0,
  ],
  [
    13,
    'Cora',
    'BOMY6-5-13',
    'Totes y hombro',
    'Malla PVC y cuero',
    117,
    69,
    67,
    0,
  ],
  [
    14,
    'Concha de mar',
    'BOMY8--7-15',
    'De mano',
    'Malla PVC y cuero',
    115,
    69,
    65,
    0,
  ],
  [
    15,
    'Cadena',
    'BOMY10-9-17',
    'Bandoleras',
    'Malla PVC y cuero',
    89,
    65,
    59,
    0,
  ],
].map(([id, n, cod, c, foto_mat, cuero, malla, vinilo, canvas, colores]) => {
  const mat = Object.fromEntries(
    Object.entries({
      '100% cuero': cuero,
      'Malla PVC y cuero': malla,
      'Vinilo premium': vinilo,
      'Canvas y cuero': canvas,
    }).filter(([, v]) => v),
  );
  return {
    id,
    n,
    cod,
    c,
    foto_mat,
    mat,
    colores,
    p: Math.min(...Object.values(mat)),
    foto: `img/bolso${id}.jpeg`,
  };
});

// Redes: pega tus enlaces. Las vacías no se muestran.
const REDES = {
  TikTok: 'https://www.tiktok.com/@yenifashionnic',
  Instagram: '',
  Facebook: '',
};
// Videos: pega enlaces de videos concretos. Vacío = muestra el perfil de TikTok.
const VIDEOS = [];
// Local físico: llena lat y lng cuando lo tengas; mientras estén vacíos no se muestra.
const LOCAL = { lat: '', lng: '', direccion: '', horario: '' };
// ==========================
const $ = (s) => document.querySelector(s);
const usd = (v) => 'US$ ' + v.toFixed(2);
const leer = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || d;
  } catch {
    return d;
  }
};
const guardar = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
let bolsa = leer('bolsa2', []).filter((i) =>
  P.some((p) => p.id === i.id && p.mat[i.m]),
);
let favs = leer('favs', []),
  cat = 'Todo',
  punto = null,
  mapa,
  marca;
const elegido = {};
const sel = (p) =>
  (elegido[p.id] ||= { m: Object.keys(p.mat)[0], c: p.colores?.[0] || '' });
const precio = (i) => P.find((p) => p.id === i.id).mat[i.m];
const detalle = (i) => [i.m, i.c].filter(Boolean).join(', ');

function pintar() {
  const q = $('#buscar').value.toLowerCase(),
    o = $('#orden').value;
  const lista = P.filter(
    (p) =>
      (cat === 'Todo' || p.c === cat) &&
      (p.n + ' ' + p.cod).toLowerCase().includes(q),
  );
  if (o) lista.sort((a, b) => (o === 'asc' ? a.p - b.p : b.p - a.p));
  $('#productos').innerHTML =
    lista
      .map((p) => {
        const s = sel(p);
        const op = (lista, actual, texto) =>
          lista
            .map(
              (x) =>
                `<option value="${x}" ${x === actual ? 'selected' : ''}>${texto(x)}</option>`,
            )
            .join('');
        return `<article data-id="${p.id}">
      <div class="marco"><img class="foto" src="${p.foto}" alt="Bolso ${p.n}" loading="lazy"></div>
      <div class="info">
        <div class="fila"><h3>${p.n}</h3><button class="fav" aria-label="Favorito" aria-pressed="${favs.includes(p.id)}">${favs.includes(p.id) ? '♥' : '♡'}</button></div>
        <small>Código ${p.cod} · Material: ${p.foto_mat}</small>
        <p><b class="precio">${usd(p.mat[s.m])}</b></p>
        <select data-k="m" aria-label="Material">${op(Object.keys(p.mat), s.m, (m) => `${m} - ${usd(p.mat[m])}`)}</select>
        ${p.colores ? `<select data-k="c" aria-label="Color">${op(p.colores, s.c, (c) => c)}</select>` : ''}
        <button class="add">Añadir a la bolsa</button>
      </div></article>`;
      })
      .join('') ||
    '<p>No hay bolsos con esa búsqueda. Prueba otra categoría.</p>';
}

const total = () => bolsa.reduce((s, i) => s + precio(i) * i.q, 0);

function pintarBolsa() {
  guardar('bolsa2', bolsa);
  $('#contador').textContent = bolsa.reduce((s, i) => s + i.q, 0);
  $('#total').textContent = usd(total());
  $('.principal').disabled = !bolsa.length;
  $('#items').innerHTML =
    bolsa
      .map((i, n) => {
        const p = P.find((p) => p.id === i.id);
        return `<div class="item" data-n="${n}"><img class="foto" src="${p.foto}" alt="">
      <div><h3>${p.n}</h3><p>${detalle(i)}</p><p class="qty"><button data-d="-1" aria-label="Quitar uno">−</button>${i.q}<button data-d="1" aria-label="Añadir uno">+</button></p></div>
      <p>${usd(precio(i) * i.q)}</p></div>`;
      })
      .join('') || '<p>Tu bolsa está vacía. Añade un bolso del catálogo.</p>';
}

function marcar(lat, lng) {
  punto = [lat.toFixed(6), lng.toFixed(6)];
  $('#estado').textContent =
    'Ubicación marcada. Toca el mapa si necesitas ajustarla.';
  if (!mapa) return;
  marca
    ? marca.setLatLng([lat, lng])
    : (marca = L.circleMarker([lat, lng], {
        radius: 9,
        color: '#000',
        fillOpacity: 1,
      }).addTo(mapa));
  mapa.setView([lat, lng], 17);
}

function abrir() {
  $('#carrito').showModal();
  if (!window.L)
    return ($('#estado').textContent =
      'El mapa no cargó. Usa tu ubicación actual o escribe la dirección.');
  if (!mapa) {
    mapa = L.map('mapa').setView([10.5, -83], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(mapa);
    mapa.on('click', (e) => marcar(e.latlng.lat, e.latlng.lng));
  }
  mapa.invalidateSize();
}

$('#filtros').innerHTML = ['Todo', ...new Set(P.map((p) => p.c))]
  .map((c) => `<button class="${c === cat ? 'activo' : ''}">${c}</button>`)
  .join('');
$('#filtros').onclick = (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  cat = e.target.textContent;
  [...$('#filtros').children].forEach((b) =>
    b.classList.toggle('activo', b === e.target),
  );
  pintar();
};
$('#vista').onclick = (e) => {
  const v = e.target.dataset.v;
  if (!v) return;
  $('#productos').className = 'v' + v;
  document
    .querySelectorAll('#vista button')
    .forEach((b) => b.classList.toggle('activo', b === e.target));
};
$('#buscar').oninput = $('#orden').onchange = pintar;

$('#productos').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const id = +b.closest('article').dataset.id,
    p = P.find((p) => p.id === id);
  if (b.classList.contains('fav')) {
    favs = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
    guardar('favs', favs);
  }
  if (b.classList.contains('add')) {
    const { m, c } = sel(p),
      ya = bolsa.find((i) => i.id === id && i.m === m && i.c === c);
    ya ? ya.q++ : bolsa.push({ id, m, c, q: 1 });
    pintarBolsa();
    return abrir();
  }
  pintar();
};
$('#productos').onchange = (e) => {
  const k = e.target.dataset.k;
  if (!k) return;
  const art = e.target.closest('article'),
    p = P.find((p) => p.id === +art.dataset.id);
  sel(p)[k] = e.target.value;
  art.querySelector('.precio').textContent = usd(p.mat[sel(p).m]);
};
$('#items').onclick = (e) => {
  const d = +e.target.dataset.d;
  if (!d) return;
  const n = +e.target.closest('.item').dataset.n;
  bolsa[n].q += d;
  if (bolsa[n].q < 1) bolsa.splice(n, 1);
  pintarBolsa();
};
$('#abrir').onclick = abrir;
$('#cerrar').onclick = () => $('#carrito').close();

$('#gps').onclick = () => {
  const falla = () =>
    ($('#estado').textContent =
      'No pudimos obtener tu ubicación. Toca el mapa o escribe la dirección.');
  if (!navigator.geolocation) return falla();
  $('#estado').textContent = 'Buscando tu ubicación…';
  navigator.geolocation.getCurrentPosition(
    (r) => marcar(r.coords.latitude, r.coords.longitude),
    falla,
    { enableHighAccuracy: true, timeout: 10000 },
  );
};

$('#pedido').onsubmit = (e) => {
  e.preventDefault();
  const ref = $('#ref').value.trim();
  if (!bolsa.length) return;
  if (!punto && !ref)
    return ($('#estado').textContent =
      'Marca tu ubicación en el mapa o escribe la dirección.');
  const lineas = bolsa.map((i) => {
    const p = P.find((p) => p.id === i.id);
    return `• ${i.q} x ${p.n} [${p.cod}] (${detalle(i)}) - ${usd(precio(i) * i.q)}`;
  });
  const msg = [
    'Hola, quiero hacer este pedido:',
    '',
    ...lineas,
    '',
    `Total: ${usd(total())}`,
    '',
    `Nombre: ${$('#nombre').value.trim()}`,
    punto ? `Ubicación: https://www.google.com/maps?q=${punto}` : '',
    ref ? `Referencia: ${ref}` : '',
  ].join('\n');
  window.open(
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`,
    '_blank',
  );
};

pintar();
pintarBolsa();
