---
tipo: cliente
orden: 4
titulo: Acceso QR
cliente: La Séptima
atraves: Medeland Events
mostrarMarca: true
resumen: La entrada de un evento, del formulario a la puerta. El invitado se registra, recibe un QR por correo y el equipo lo valida con el móvil.
detalle: Varios móviles pueden escanear a la vez. Si alguien llega sin su QR, se le busca por nombre.
necesitaba: Que los invitados se apuntaran solos, recibieran su entrada por correo y que en la puerta bastara un móvil para comprobarla.
solucion:
  - Un formulario recoge los datos y las alergias o dietas de cada invitado. Su entrada llega por correo con un QR personal.
  - En la puerta, la respuesta ocupa toda la pantalla. Puede pasar, ya ha entrado o la entrada no es válida.
  - La organización ve quién ha llegado, corrige datos y saca las listas en PDF o en una hoja de cálculo.
tecnica:
  titulo: Una entrada, un acceso
  texto: Si dos móviles escanean el mismo QR a la vez, solo uno da paso. Lo decide la base de datos en una única operación. El QR lleva un código aleatorio, sin datos personales.
portada:
  src: ../../assets/proyectos/acceso-telefonos.webp
  alt: "Tres pantallas de móvil: el registro, la entrada con QR y el aviso de acceso permitido. Los datos son inventados."
tecnologias: [Next.js, React, TypeScript, Tailwind CSS, PostgreSQL, Drizzle, Resend]
---
