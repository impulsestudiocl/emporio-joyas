const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const TEL = '56998409273', peso = n => '$' + n.toLocaleString('es-CL'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Argollas: cada forma y metal es una imagen 3D; el grabado se dibuja encima, deformado sobre la cara interior */
const FORMAS = { media: ['Media caña', 249900], inglesa: ['Inglesa', 725000], bicolor: ['Bicolor', 1650000] };
const METALES = { amarillo: 'oro amarillo', rosado: 'oro rosado', blanco: 'oro blanco', platino: 'platino' };
const LIGA = {
  amarillo: [[[75, 'Oro puro'], [25, 'Plata fina y cobre']], 'Oro de 18 quilates. La proporción exacta de plata y cobre define el tono.'],
  rosado: [[[75, 'Oro puro'], [25, 'Cobre y plata fina']], 'Oro de 18 quilates. El cobre manda en la mezcla: a más cobre, más rojo.'],
  blanco: [[[75, 'Oro puro'], [25, 'Paladio']], 'Oro de 18 quilates con baño de rodio. También lo hacen con paladio, plata y cobre.'],
  platino: [[[100, 'Platino']], 'Es blanco por naturaleza. La liga exacta te la muestran en la cita.']
};
/* Grilla de la cara interior visible, exportada desde Blender: arriba-x, arriba-y, abajo-x, abajo-y (0 a 1) */
const GRILLA = window.GRILLA_ARGOLLA;
const arma = $('.arma'), A = n => arma.elements[n], lienzo = $('.lienzo'), tela = $('canvas', lienzo), x = tela.getContext('2d');
const tira = document.createElement('canvas'), t = tira.getContext('2d'); tira.width = 2400; tira.height = 380;
const TINTA = { amarillo: ['rgba(255,240,205,.95)', 'rgba(40,14,0,.85)'], rosado: ['rgba(255,236,224,.95)', 'rgba(48,12,4,.85)'], blanco: ['rgba(255,255,255,.96)', 'rgba(14,8,12,.85)'], platino: ['rgba(248,246,242,.94)', 'rgba(8,6,8,.85)'] };

function graba() {
  const texto = A('grabado').value.trim(), ancho = Math.min(2800, Math.round(lienzo.clientWidth * Math.min(devicePixelRatio, 2) * 1.5));
  if (tela.width !== ancho) { tela.width = ancho; tela.height = Math.round(ancho * 9 / 16); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); t.clearRect(0, 0, tira.width, tira.height);
  if (!texto) return;
  const letra = A('letra').value === 'cursiva' ? ['Pinyon', 270, 5] : ['Smythe', 215, 2];
  let px = letra[1]; t.font = `${px}px ${letra[0]}`;
  const mide = t.measureText(texto).width, tope = tira.width * .62;
  if (mide > tope) { px *= tope / mide; t.font = `${px}px ${letra[0]}`; }
  t.textAlign = 'center'; t.textBaseline = 'alphabetic';
  /* el surco: borde superior en sombra y fondo mate que toma la luz */
  const [mate, sombra] = TINTA[A('metal').value], y = tira.height / 2 + px * .3;
  t.lineJoin = 'round'; t.lineWidth = letra[2] + 3; t.strokeStyle = t.fillStyle = sombra; t.fillText(texto, tira.width / 2 - 2, y - 6); t.strokeText(texto, tira.width / 2 - 2, y - 6);
  t.lineWidth = letra[2]; t.strokeStyle = t.fillStyle = mate; t.fillText(texto, tira.width / 2, y); t.strokeText(texto, tira.width / 2, y);
  const n = GRILLA.length - 1, w = tira.width / n, W = tela.width, H = tela.height;
  for (let i = 0; i < n; i++) {
    const [ax, ay, bx, by] = GRILLA[i], [cx, cy] = GRILLA[i + 1];
    x.setTransform((cx - ax) * W / w, (cy - ay) * H / w, (bx - ax) * W / tira.height, (by - ay) * H / tira.height, ax * W, ay * H);
    x.drawImage(tira, i * w, 0, w, tira.height, 0, 0, w + .6, tira.height);
  }
}

let pide = 0;
function muestra() {
  const f = A('forma').value; let m = A('metal').value;
  arma.classList.toggle('bicolor', f === 'bicolor');
  if (f === 'bicolor' && (m === 'blanco' || m === 'platino')) { A('metal').value = 'amarillo'; m = 'amarillo'; }
  $$('.metales b').forEach((b, i) => { b.textContent = f === 'bicolor' ? ['Amarillo y blanco', 'Rosado y blanco', '', ''][i] : ['Oro amarillo', 'Oro rosado', 'Oro blanco', 'Platino'][i]; });
  $('[data-precio]').textContent = `Par desde ${peso(FORMAS[f][1])}`;
  document.body.dataset.metal = m;
  const src = `img/${f}-${m}.webp`, yo = ++pide, vieja = $('img', lienzo);
  if (!vieja.src.endsWith(src)) {
    const i = new Image(2000, 1125); i.alt = ''; i.src = src;
    i.decode().catch(() => {}).then(() => { if (yo !== pide) return; i.className = 'nueva'; vieja.after(i); graba(); setTimeout(() => $$('img', lienzo).forEach(z => z !== i && z.remove()), quieto ? 0 : 480); });
  } else graba();
  liga(m); pinta();
}
function liga(m) {
  $('[data-metal-titulo]').textContent = `Qué lleva el ${METALES[m]}`;
  $('.liga').innerHTML = LIGA[m][0].map(([n, q], i) => `<div class="parte p${i}" style="flex-grow:${n}">${n < 100 ? `<strong>${n}%</strong>` : ''}<span>${q}</span></div>`).join('');
  $('[data-metal-nota]').textContent = LIGA[m][1];
  const s = $('[data-solitario]'); s.src = `img/sol-${m}.webp`;
}
arma.addEventListener('change', e => { if (e.target.name === 'forma' || e.target.name === 'metal') muestra(); else { graba(); pinta(); } });
A('grabado').addEventListener('input', () => { graba(); pinta(); });
/* Al escribir el grabado, la cámara se acerca a la cara interior */
const cerca = si => $('.inicio').classList.toggle('cerca', si);
$('.graba').addEventListener('focusin', () => cerca(true));
$('.graba').addEventListener('focusout', e => { if (!e.relatedTarget || !$('.graba').contains(e.relatedTarget)) cerca(false); });
arma.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.name === 'grabado') e.target.blur(); });
arma.addEventListener('pointerover', () => { Object.keys(FORMAS).forEach(f => Object.keys(METALES).forEach(m => { if (f !== 'bicolor' || m === 'amarillo' || m === 'rosado') new Image().src = `img/${f}-${m}.webp`; })); }, { once: true });
new ResizeObserver(graba).observe(lienzo);
Promise.all([document.fonts.load('80px Pinyon'), document.fonts.load('80px Smythe')]).then(graba);

/* Arreglos */
const ARREGLOS = [
  ['Limpieza y pulido', { plata: 15000, oro: 19000 }], ['Mantención completa', { oro: 29000, blanco: 58000 }], ['Baño de rodio', { oro: 38000, blanco: 38000 }],
  ['Soldadura simple', { plata: 20000, oro: 27000, blanco: 70000 }], ['Agrandar o achicar un anillo', { plata: 22000, oro: 32000, blanco: 80000 }],
  ['Grabado láser', { plata: 15000, oro: 15000, blanco: 15000 }], ['Engastar un circón, con la piedra incluida', { plata: 22000, oro: 22000, blanco: 22000 }], ['Cambiar una perla cultivada, con la perla incluida', { plata: 22000, oro: 22000, blanco: 22000 }]
];
const de = $$('.de button');
function arreglos(i) {
  const k = de[i].dataset.de;
  de.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
  $('.tabla').innerHTML = ARREGLOS.filter(a => a[1][k]).map(a => `<li><span>${a[0]}</span><span>desde ${peso(a[1][k])}</span></li>`).join('');
}
de.forEach((b, i) => { b.onclick = () => arreglos(i); });
$('.de').addEventListener('keydown', e => {
  const i = de.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: de.length - 1 }[e.key];
  if (i < 0 || j === undefined) return;
  e.preventDefault(); const k = (j + de.length) % de.length; arreglos(k); de[k].focus();
});
arreglos(1);

/* Cita */
const form = $('#f'), F = n => form.elements[n], aviso = $('.aviso');
// shortcut: solo feriados de fecha fija; agregar los movibles si la página pasa a ser la oficial
const FERIADOS = ['1/1', '5/1', '5/21', '6/29', '7/16', '8/15', '9/18', '9/19', '10/12', '10/31', '11/1', '12/8', '12/25'];
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
const suma = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const cerrado = iso => [0, 6].includes(new Date(iso + 'T12:00:00Z').getUTCDay()) || FERIADOS.includes(iso.slice(5).split('-').map(Number).join('/'));
const largo = iso => iso ? new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')).replace(',', '') : '…';
let primero = suma(hoy, 1); while (cerrado(primero)) primero = suma(primero, 1);
F('dia').min = suma(hoy, 1); F('dia').max = suma(hoy, 180); F('dia').value = primero;
for (let m = 660; m <= 1140; m += 30) F('hora').add(new Option(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`));
F('hora').value = '12:00';
function mensaje() {
  const m = F('motivo').value, f = A('forma').value, g = A('grabado').value.trim(), b = f === 'bicolor' ? `${A('metal').value} y blanco` : METALES[A('metal').value];
  return ['Hola, quiero pedir una cita en Emporio Joyas.', `Motivo: ${m.toLowerCase()}`, m === 'Argollas' && `Diseño: ${FORMAS[f][0].toLowerCase()}, ${b}`, m === 'Argollas' && g && `Grabado: ${g} (letra ${A('letra').value})`,
    `Día: ${largo(F('dia').value)}, ${F('hora').value}`, `Nombre: ${F('nombre').value.trim() || '…'}`, F('nota').value.trim()].filter(Boolean).join('\n');
}
function pinta() { $('[data-mensaje]').textContent = mensaje(); }
form.addEventListener('input', e => {
  e.target.removeAttribute('aria-invalid');
  aviso.textContent = e.target.name === 'dia' && e.target.value && cerrado(e.target.value) ? 'Ese día no atienden. Elige de lunes a viernes, sin feriados.' : '';
  pinta();
});
$$('[data-motivo]').forEach(a => a.addEventListener('click', () => { F('motivo').value = a.dataset.motivo; pinta(); }));
$('[data-llevar]').addEventListener('click', () => { F('motivo').value = 'Argollas'; pinta(); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = F('dia'), falla = [
    ['dia', !d.value || d.value < d.min || d.value > d.max, 'Elige un día desde mañana.'],
    ['dia', d.value && cerrado(d.value), 'Ese día no atienden. Elige de lunes a viernes, sin feriados.'],
    ['nombre', !F('nombre').value.trim(), 'Falta tu nombre para la cita.']
  ].find(v => v[1]);
  $$('[aria-invalid]', form).forEach(v => v.removeAttribute('aria-invalid'));
  if (falla) { F(falla[0]).setAttribute('aria-invalid', 'true'); aviso.textContent = falla[2]; F(falla[0]).focus(); return; }
  open(`https://wa.me/${TEL}?text=${encodeURIComponent(mensaje())}`, '_blank', 'noopener');
});
muestra();
