const raiz = document.documentElement;

document.querySelector('[data-cambiar-tema]')?.addEventListener('click', () => {
  const oscuro = raiz.dataset.tema ? raiz.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
  raiz.dataset.tema = oscuro ? 'claro' : 'oscuro';
  try {
    localStorage.setItem('tema', raiz.dataset.tema);
  } catch {
    // Sin almacenamiento, el cambio vale para esta visita.
  }
});

const copiar = document.querySelector<HTMLButtonElement>('[data-copiar]');
copiar?.addEventListener('click', async () => {
  const aviso = document.querySelector('[data-copiado]');
  try {
    await navigator.clipboard.writeText(copiar.dataset.copiar ?? '');
    if (aviso) aviso.textContent = 'Correo copiado.';
  } catch {
    if (aviso) aviso.textContent = 'No se ha podido copiar. Selecciónalo a mano.';
  }
});

// Vídeos de la portada: se crean al acercarse y solo corren mientras se ven.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cerca = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      cerca.unobserve(target);
      poner(target as HTMLElement);
    }
  }, { rootMargin: '300px' });
  document.querySelectorAll('[data-video]').forEach((m) => cerca.observe(m));
}

function poner(marco: HTMLElement) {
  const boton = marco.querySelector('button');
  const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' });
  video.src = marco.dataset.video ?? '';
  video.ariaHidden = 'true';
  video.tabIndex = -1;
  let parado = false;
  video.addEventListener('playing', () => {
    video.classList.add('listo');
    if (boton) boton.hidden = false;
  });
  boton?.addEventListener('click', () => {
    parado = !parado;
    boton.textContent = parado ? 'Reproducir' : 'Pausar';
    if (parado) video.pause();
    else void video.play();
  });
  marco.prepend(video);
  new IntersectionObserver(([e]) => {
    if (e?.isIntersecting && !parado) video.play().catch(() => undefined);
    else video.pause();
  }, { threshold: 0.35 }).observe(marco);
}
