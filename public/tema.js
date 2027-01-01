// Se ejecuta antes de pintar: aplica el tema guardado sin parpadeo y prepara la transición entre páginas.
(() => {
  const raiz = document.documentElement;
  raiz.classList.add('js');
  try {
    const tema = localStorage.getItem('tema');
    if (tema === 'claro' || tema === 'oscuro') raiz.dataset.tema = tema;
  } catch {}

  const ficha = (url) => {
    const nombre = url && new URL(url).pathname.match(/^\/proyectos\/([\w-]+)\/$/)?.[1];
    return nombre && document.querySelector(`[data-ficha="${nombre}"]`);
  };
  const marcar = (url, transicion) => {
    const foto = ficha(url);
    if (!foto || !transicion) return;
    foto.style.viewTransitionName = 'foto';
    transicion.finished.finally(() => (foto.style.viewTransitionName = ''));
  };
  addEventListener('pageswap', (e) => marcar(e.activation?.entry?.url, e.viewTransition));
  addEventListener('pagereveal', (e) => marcar(window.navigation?.activation?.from?.url, e.viewTransition));
})();
