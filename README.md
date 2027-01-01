# Portfolio de Denis Díaz

Web estática con Astro, TypeScript y Tailwind CSS. El pulsador de la portada usa Three.js en un hilo aparte.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # comprueba los tipos y compila en dist/
```

Necesita Node 22.23.4 o posterior.

## Proyectos

Cada proyecto es un archivo en `src/content/proyectos/`. Para añadir uno, crea otro `.md` con los mismos campos y deja su imagen en `src/assets/proyectos/`. Si falta algo, la compilación lo avisa.

Para quitar las capturas, el logotipo y el vídeo de un cliente, pon `mostrarMarca: false` en su archivo y borra su vídeo de `public/video/`.

## Publicar

Vercel detecta Astro y aplica las cabeceras de seguridad de `vercel.json`. Con un dominio propio, añade la variable `SITE_URL` con la dirección completa.

`redireccion-github-pages/` contiene lo que hay en la rama `gh-pages`: la página que lleva de la dirección antigua a la nueva y un `vercel.json` para que Vercel no intente publicar esa rama.

Las tipografías Anybody y Hanken Grotesk tienen licencia SIL OFL; está junto a ellas en `src/assets/fuentes/`.

## Currículum

El PDF que enlaza la web es `public/denis-diaz-cv.pdf`. Sale de `cv/curriculum.html`: cambia ahí los textos, ábrelo en Chrome e imprímelo en PDF, en A4, sin márgenes y con gráficos de fondo.
