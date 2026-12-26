# Pleamar, barbería con cita (demo ficticia de Trinova)

- Páginas: `index.html` (próxima hora libre, días, precios), `reservar.html`, `cita.html` (cambiar, cancelar, calendario), `agenda.html` (vista del barbero).
- Sin librerías ni peticiones externas. La agenda es de muestra y las citas se guardan en el navegador (`localStorage`).
- Servicios, precios, horarios y festivos: arriba en `assets/js/citas.js`.
- Cambiar textos o cabecera: `scripts/paginas.py` y ejecutarlo. Objetos 3D: `scripts/herramientas_blender.py` (mide choques y apoyos) y después `scripts/acabar.py`.
- Para publicarla: subir todo menos `scripts/` y este archivo. Lleva `noindex`.

## Animaciones
- `assets/js/tarro.js`: 36 fotogramas de `assets/tarro/` ligados al scroll; si se deja de bajar, la caída termina sola. Con movimiento reducido o ahorro de datos se ve la foto fija.
- `assets/js/coloca.js`: las herramientas de precios y barberos llegan a su sitio. `assets/js/cifras.js`: los números ruedan hasta su valor.
- 3D: `scripts/tarro3d.py` (`fisica`, `agua`, `foto`) y `scripts/herramientas3d.py`; después `scripts/positivar.py <npy> assets/tarro 560 78 agua` y `scripts/paginas.py`.

## Derechos
© 2026 Trinova Studio. Todos los derechos reservados. Prohibido copiar o reutilizar el diseño, el código o las imágenes sin permiso. Ver `LICENSE`.
