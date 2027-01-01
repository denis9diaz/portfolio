import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '*.md' }),
  schema: ({ image }) => {
    const foto = z.object({ src: image(), alt: z.string().min(10) });
    const comun = {
      titulo: z.string(),
      orden: z.number().int(),
      resumen: z.string().max(260),
      portada: foto,
      tecnologias: z.array(z.string()).min(1),
    };
    return z.discriminatedUnion('tipo', [
      z.object({
        ...comun,
        tipo: z.literal('cliente'),
        cliente: z.string(),
        atraves: z.string().optional(),
        /** Permiso de la marca. Con false no salen ni sus capturas ni su vídeo. */
        mostrarMarca: z.boolean(),
        detalle: z.string(),
        necesitaba: z.string(),
        solucion: z.array(z.string()).min(1),
        tecnica: z.object({ titulo: z.string(), texto: z.string() }),
        capturas: z.array(foto).default([]),
        video: z.object({ src: z.string().startsWith('/video/'), descripcion: z.string() }).optional(),
      }),
      z.object({
        ...comun,
        tipo: z.literal('propio'),
        estado: z.string().optional(),
        /** Pantallas de la aplicación. Si las hay, el proyecto tiene una página que las enseña en grande. */
        capturas: z.array(foto).default([]),
        enlaces: z.array(z.object({ texto: z.string(), url: z.url() })).default([]),
      }),
    ]);
  },
});

export const collections = { proyectos };
