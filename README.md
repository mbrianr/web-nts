# nts

**La nota es la página.**

nts es una app de escritorio para escribir notas. Está hecha con **Electron +
React + CodeMirror 6** sobre una API REST propia: cuenta con email o GitHub,
markdown de verdad, carpetas anidadas, etiquetas, estados, wiki-links, grafo 3D
y un modo offline-first que guarda una caché por cuenta.

## El prototipo web

Esta web **es la app, en el navegador**. No hay una landing aparte: la barra
lateral, la lista y el editor funcionan, y las notas son el contenido del sitio.
Cada nota explica una parte real de nts y muchas llevan una demo que se puede
usar:

- **Escribir**: editor markdown con barra de formato y vista previa real
  (`marked`).
- **Carpetas**: árbol anidado que filtra la lista.
- **Etiquetas y estados**: se añaden, se quitan y actualizan los contadores de la
  barra lateral.
- **Enlaces**: `[[Nota]]` se resuelve y navega; backlinks y enlaces salientes.
- **Grafo**: canvas 3D interactivo con las notas y sus enlaces.
- **Dibujo**: lienzo con lápiz, borrador y tres fondos.
- **Sin conexión**: cola de cambios simulada, con reconexión.
- **Exportar**: descarga real de un `.md` o `.json` de ejemplo.

La app de escritorio original sigue siendo Electron; esto es un prototipo de
producto **React + Vite**, sin API ni base de datos. Guardar, sincronizar y la
cuenta están simulados (el estado vive en la pestaña).

La dirección anterior — la landing oscura con capturas y film — sigue disponible
en `/?v=d`.

## Comandos

```bash
bun install
bun run dev        # 127.0.0.1:5173
bun run build      # tsc -b + vite build
bun run preview    # sirve dist en 127.0.0.1
```

## Mapa

- `src/web/WebApp.tsx`: barra, sidebar, lista, editor y paleta (`Ctrl/Cmd+K`).
- `src/web/store.tsx`: estado (notas, vistas, filtros, cola offline).
- `src/web/data.ts`: carpetas, notas y textos de la lista.
- `src/web/views.tsx`: cuerpo de cada nota.
- `src/web/demos.tsx`: demos interactivas.
- `src/styles/web.css`: toda la superficie web.
- `src/variants/PageD.tsx`, `src/styles/d.css`: landing anterior (`?v=d`).

## La app de escritorio

El código y las releases están en
[github.com/mbrianr/nts](https://github.com/mbrianr/nts) y
[github.com/lyfthora/nts](https://github.com/lyfthora/nts). Windows y Linux,
versión 1.3.0.

---

© 2026 nts · notas sin ceremonia
