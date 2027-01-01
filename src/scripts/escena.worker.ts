import { crearEscena } from './escena';

// La escena se dibuja en un hilo aparte: el 3D nunca frena la página ni el cronómetro.
export type Orden =
  | { tipo: 'crear'; canvas: OffscreenCanvas; lado: number; densidad: number }
  | { tipo: 'medir'; lado: number; densidad: number }
  | { tipo: 'pulsar'; valor: boolean }
  | { tipo: 'visible'; valor: boolean };

let escena: ReturnType<typeof crearEscena> | undefined;
let pulsado = false;
let visible = true;
let bucle = 0;
let antes = 0;
let t = 0;
let movido = 0;

function fotograma(ahora: number) {
  bucle = requestAnimationFrame(fotograma);
  // En reposo bastan 30 imágenes por segundo; al pulsar, todas las que dé la pantalla.
  if (ahora - movido > 600 && ahora - antes < 30) return;
  const dt = Math.min((ahora - antes) / 1000, 0.1);
  antes = ahora;
  t += dt;
  escena?.pintar(t, dt, pulsado);
}

function animar(si: boolean) {
  cancelAnimationFrame(bucle);
  if (!si) return;
  antes = performance.now();
  bucle = requestAnimationFrame(fotograma);
}

addEventListener('message', ({ data }: MessageEvent<Orden>) => {
  if (data.tipo === 'crear') {
    try {
      escena = crearEscena(data.canvas);
      escena.medir(data.lado, data.densidad);
      escena.pintar(0, 0, false);
      postMessage('lista');
      animar(visible);
    } catch {
      postMessage('sin-webgl');
    }
  } else if (data.tipo === 'medir') {
    escena?.medir(data.lado, data.densidad);
    escena?.pintar(t, 0, pulsado);
  } else if (data.tipo === 'pulsar') {
    pulsado = data.valor;
    movido = performance.now();
  } else {
    visible = data.valor;
    if (escena) animar(visible);
  }
});
