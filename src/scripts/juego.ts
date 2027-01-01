import type { Orden } from './escena.worker';

const META = 700;
const OCULTAR_A = 3000;
const LIMITE = 15000;
const REBOTE = 350;

type Estado = 'reposo' | 'corre' | 'oculto' | 'fin';

const juego = document.querySelector<HTMLElement>('[data-juego]')!;
const pieza = <T extends Element = HTMLElement>(s: string) => juego.querySelector<T>(s)!;
const boton = pieza<HTMLButtonElement>('[data-pulsador]');
const nombre = pieza('[data-nombre]');
const cifras = [...juego.querySelectorAll('[data-crono] i')];
const frase = pieza('[data-frase]');
const anuncio = pieza('[data-anuncio]');
const despues = pieza('[data-despues]');
const foto = pieza<HTMLImageElement>('img.fija');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

let estado: Estado = 'reposo';
let inicio = 0;
let final = 0;
let escena: Worker | undefined;

function pasar(a: Estado) {
  estado = a;
  juego.dataset['estado'] = a;
  nombre.textContent = a === 'corre' || a === 'oculto' ? 'Pulsador. Parar el tiempo' : 'Pulsador. Empezar a contar';
  despues.hidden = a !== 'fin';
}

function pintar(centesimas: number) {
  const texto = String(centesimas).padStart(3, '0').slice(-4);
  // Por encima de diez segundos la primera cifra lleva dos dígitos.
  [texto.slice(0, -2), texto.at(-2), texto.at(-1)].forEach((c, i) => {
    const hueco = cifras[i];
    if (hueco && hueco.textContent !== c) hueco.textContent = c ?? '';
  });
}

const segundos = (centesimas: number) => (centesimas / 100).toFixed(2).replace('.', ',');

function veredicto(centesimas: number) {
  const diferencia = Math.abs(centesimas - META);
  if (!diferencia) return 'Siete clavados. Esto en un evento tiene premio.';
  const cuanto = diferencia >= 100 ? `${segundos(diferencia)} segundos` : diferencia === 1 ? 'una centésima' : `${diferencia} centésimas`;
  if (centesimas > META) return `Te has pasado por ${cuanto}.`;
  return diferencia === 1 ? 'Te ha faltado una centésima.' : `Te han faltado ${cuanto}.`;
}

function bucle() {
  if (estado !== 'corre' && estado !== 'oculto') return;
  const ms = performance.now() - inicio;
  if (ms >= LIMITE) return terminar(LIMITE, 'Quince segundos. Lo paro yo.');
  if (ms < OCULTAR_A) pintar(Math.floor(ms / 10));
  else if (estado === 'corre') {
    pasar('oculto');
    for (const c of cifras) c.textContent = '–';
    frase.textContent = 'Ahora, de cabeza.';
  }
  requestAnimationFrame(bucle);
}

function empezar(ahora: number) {
  inicio = ahora;
  pasar('corre');
  pintar(0);
  frase.textContent = 'Púlsalo otra vez a los siete segundos.';
  anuncio.textContent = 'Tiempo en marcha. Vuelve a pulsar a los siete segundos.';
  requestAnimationFrame(bucle);
}

function terminar(ms: number, texto?: string) {
  const centesimas = Math.floor(ms / 10);
  final = performance.now();
  pasar('fin');
  pintar(centesimas);
  frase.textContent = texto ?? veredicto(centesimas);
  anuncio.textContent = `${segundos(centesimas)}. ${frase.textContent}`;
}

function pulsar() {
  const ahora = performance.now();
  if (estado === 'corre' || estado === 'oculto') {
    if (ahora - inicio > REBOTE) terminar(ahora - inicio);
  } else if (ahora - final > REBOTE * 2) empezar(ahora);
}

function hundir(valor: boolean) {
  escena?.postMessage({ tipo: 'pulsar', valor } satisfies Orden);
  if (escena || !foto.dataset['hundido']) return;
  // Sin 3D se cambia una foto por otra.
  foto.parentElement?.querySelectorAll('source').forEach((s) => s.remove());
  foto.dataset['suelto'] ??= foto.currentSrc;
  foto.removeAttribute('srcset');
  foto.src = (valor ? foto.dataset['hundido'] : foto.dataset['suelto']) ?? '';
}

// El tiempo cuenta desde que se hunde el botón. Con el dedo, la primera pulsación espera a
// que se levante: así no empieza una partida cuando alguien solo quería deslizar la página.
let yaContado = 0;
boton.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  hundir(true);
  const enMarcha = estado === 'corre' || estado === 'oculto';
  if (e.pointerType === 'touch' && !enMarcha) return;
  yaContado = performance.now();
  pulsar();
});
for (const fin of ['pointerup', 'pointercancel', 'blur']) addEventListener(fin, () => hundir(false), true);

boton.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  if (e.repeat) return;
  hundir(true);
  pulsar();
});
boton.addEventListener('keyup', (e) => {
  if (e.key === ' ') e.preventDefault();
  hundir(false);
});
// Clics que no vienen de un puntero ya contado: dedo y lectores de pantalla.
boton.addEventListener('click', () => {
  if (performance.now() - yaContado > 1000) pulsar();
});

pieza('[data-otra]').addEventListener('click', () => {
  boton.focus({ preventScroll: true });
  empezar(performance.now());
});
function salir() {
  pasar('reposo');
  pintar(META);
  frase.textContent = anuncio.textContent = '';
  boton.focus({ preventScroll: true });
}
pieza('[data-salir]').addEventListener('click', salir);
juego.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && estado !== 'reposo') salir();
});

// ---------------------------------------------------------------- Pulsador en 3D

function montar3d() {
  const lienzo = pieza<HTMLCanvasElement>('[data-escena]');
  if (!('transferControlToOffscreen' in lienzo)) return;
  const medida = () => ({ lado: lienzo.clientWidth, densidad: Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 2) });
  const obrero = new Worker(new URL('./escena.worker.ts', import.meta.url), { type: 'module' });
  const canvas = lienzo.transferControlToOffscreen();
  const mandar = (orden: Orden) => obrero.postMessage(orden);

  obrero.onmessage = ({ data }: MessageEvent<string>) => {
    if (data !== 'lista') return obrero.terminate();
    escena = obrero;
    juego.dataset['3d'] = '';
    let dentro = true;
    const revisar = () => mandar({ tipo: 'visible', valor: dentro && !document.hidden });
    new IntersectionObserver(([e]) => {
      dentro = !!e?.isIntersecting;
      revisar();
    }).observe(juego);
    document.addEventListener('visibilitychange', revisar);
    new ResizeObserver(() => mandar({ tipo: 'medir', ...medida() })).observe(lienzo);
  };
  obrero.onerror = () => obrero.terminate();
  obrero.postMessage({ tipo: 'crear', canvas, ...medida() } satisfies Orden, [canvas]);
}

if (!quieto) {
  const luego = () => ('requestIdleCallback' in window ? requestIdleCallback(montar3d, { timeout: 2000 }) : setTimeout(montar3d, 300));
  if (document.readyState === 'complete') luego();
  else addEventListener('load', luego, { once: true });
}
