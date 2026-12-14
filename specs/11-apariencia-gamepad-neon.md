# 11 - Apariencia gamepad neón para controles táctiles

**Estado:** Implementado
**Depende de:** SPEC 10
**Fecha:** 2026-12-14
**Objetivo:** Restylear el componente `TouchControls` existente para que visualmente coincida con la referencia `references/gamepad-assets/gamepad.html` (panel de consola, d-pad con hub central y gema animada, botones A/B circulares con glow), sin tocar su API ni la integración en los 4 reproductores.

## Alcance

**Incluido:**

- Reescritura del JSX interno de `components/games/touch-controls.tsx` para adoptar la estructura visual de la referencia: un contenedor "cuerpo de consola" (`gp`) con gradiente de fondo, borde, sombra exterior y textura de puntos; dentro, dos columnas — d-pad a la izquierda, botones de acción a la derecha — igual que `gp-body`/`gp-col` en `gamepad.html`.
- El d-pad pasa de 4 botones en grid con flechas de texto (▲◀▶▼) a 4 botones posicionados en absoluto alrededor de un hub central (`dp-hub`) con una gema rómbica pulsante (`dp-hub-gem`, animación `pulse-led`), replicando `gp-dpad`/`dp`/`dp-hub` de la referencia.
- Las flechas del d-pad pasan de caracteres unicode a SVG inline (los mismos `<path>` triangulares de `gamepad.html`), para que el efecto de glow (`drop-shadow`) en estado presionado se vea igual que la referencia.
- Los botones de acción (`actionButtons`) se renderizan como círculos con anillo decorativo (`ab-ring`), letra en fuente pixel (`var(--pixel)`) con `text-shadow` de glow, y color asignado **por posición**: el primer elemento del array `actionButtons` es el rol "A" (magenta), el segundo es el rol "B" (cyan) — igual criterio que la referencia, sin agregar un campo `variant` nuevo a `TouchActionButton`.
- Paleta: todos los colores nuevos usan las custom properties ya existentes en `app/globals.css` (`--cyan`, `--magenta`, `--ink`, `--ink-dim`, `--ink-faint`) en vez de los hex/rgba literales de `gamepad.html` — mismo rol visual (d-pad y botón B en cyan, botón A en magenta), valores tomados del tema del sitio.
- Direcciones deshabilitadas (`disabledDirections`, usado hoy por Arkanoid) se mantienen visibles pero atenuadas: sin color neón, sin glow, `pointer-events: none`, igual criterio que el spec 10 vigente — la referencia no contempla este estado, se preserva el comportamiento actual adaptado al nuevo look.
- Tamaños de botón y breakpoint responsive tomados tal cual de `gamepad.html` (d-pad 156px → 144px bajo 620px de ancho, botones de dirección 50px → 46px, botones A/B 74px → 64px): ya cumplen el mínimo de 48px de área táctil exigido por el spec 10, no se recalculan.
- Mismo archivo CSS (`app/globals.css`), mismas clases raíz reusadas donde aplique (`.touch-controls`, `.touch-dpad`, `.touch-dpad-btn`, `.touch-action-btn`) más las clases nuevas que haga falta introducir para el panel/hub/anillo (p. ej. `.touch-gp`, `.touch-dpad-hub`, `.touch-dpad-hub-gem`, `.touch-action-ring`), evitando colisión con los nombres `gp-*`/`dp-*`/`ab-*` originales del HTML standalone.
- Estado presionado (`:active`, y el equivalente ya producido por los handlers `onPointerDown`/`onPointerUp`/`onPointerCancel` existentes) se mapea al estado `.on` de la referencia: transform `translateY`, glow más intenso, anillo visible en A/B.

**No incluido (fuera de alcance de este spec):**

- Cambios a la API de `TouchControlsProps` (`onDirectionStart`, `onDirectionEnd`, `onActionStart`, `onActionEnd`, `actionButtons`, `disabledDirections` se mantienen exactamente iguales) — ningún `*-player.tsx` se modifica.
- Cambios a la lógica de detección táctil (`useIsTouchDevice`) o al mapeo de códigos de teclado por juego — eso ya está resuelto en el spec 10.
- Soporte de teclado físico dentro del propio componente (la referencia standalone tiene un listener de `keydown`/`keyup` para fines de demo; `TouchControls` no lo necesita porque el teclado real ya es manejado por cada `*Engine`).
- Vibración háptica, sonido, o cualquier feedback no visual al presionar.
- Rediseño de cualquier otro elemento de la UI de los reproductores (HUD, canvas, modales) — el cambio se limita al bloque de controles táctiles.
- Tests automatizados — no hay test runner configurado en este repo.

## Modelo de datos

Esta feature no introduce ni modifica estructuras de datos ni la interfaz pública del componente. `TouchControlsProps` (definida en spec 10) permanece idéntica:

```ts
// components/games/touch-controls.tsx — sin cambios en la firma
interface TouchActionButton {
  code: string;
  label: string;
}

interface TouchControlsProps {
  onDirectionStart: (dir: Direction) => void;
  onDirectionEnd: (dir: Direction) => void;
  onActionStart?: (code: string) => void;
  onActionEnd?: (code: string) => void;
  actionButtons?: TouchActionButton[]; // posición 0 = rol visual "A" (magenta), posición 1 = rol visual "B" (cyan)
  disabledDirections?: Direction[];
}
```

El único cambio es interno a la implementación (markup JSX + CSS), no al contrato que consumen los 4 `*-player.tsx`.

## Plan de implementación

1. Leer el `touch-controls.tsx` y el bloque CSS `.touch-*` actuales (ya hecho en el análisis previo a este spec) para confirmar qué clases se reusan vs. cuáles son nuevas, evitando romper nada que otro componente dependa de esos nombres.
2. Reescribir el JSX de `components/games/touch-controls.tsx`: envolver el contenido en el panel de consola (`touch-gp`), agregar el hub central con gema al d-pad (posicionamiento absoluto en vez de grid-areas), reemplazar los labels de texto por SVG inline para las 4 flechas, y agregar el anillo decorativo (`ab-ring` equivalente) a los botones de acción. Las props y los handlers `onPointerDown`/`onPointerUp`/`onPointerCancel` no cambian de comportamiento, solo el markup que envuelven.
3. Asignar el color de rol (A=magenta, B=cyan) por índice dentro de `actionButtons.map(...)`, sin tocar la forma en que cada `*-player.tsx` arma ese array.
4. Reemplazar/extender las clases CSS en `app/globals.css`: actualizar `.touch-controls`, `.touch-dpad`, `.touch-dpad-btn`, `.touch-action-btn` con los nuevos estilos (gradientes, sombras, bordes, tamaños) y agregar las clases nuevas necesarias para el panel, el hub, la gema y el anillo, usando `--cyan`/`--magenta`/`--ink*`/`--pixel`/`--mono` del tema existente. Incluir la media query de ≤620px con los tamaños reducidos.
5. Verificar visualmente en los 4 reproductores (`/juego/serpiente/jugar`, `/juego/arkanoid/jugar`, `/juego/tetris/jugar`, `/juego/asteroides/jugar`) con un viewport/emulador táctil: el panel se ve como la referencia, el hub pulsa, las flechas brillan al presionar, los botones A/B muestran el anillo y el glow correspondiente, y en Arkanoid los botones arriba/abajo del d-pad se ven atenuados y no interactivos.
6. Confirmar que el comportamiento funcional no cambió: completar una partida de cada juego usando únicamente los controles táctiles, igual que exige el checklist del spec 10.
7. Correr `npm run lint && npm run build`.

## Criterios de aceptación

- [X] `TouchControls` en los 4 reproductores muestra el panel de consola (gradiente, borde, sombra) en vez del contenedor plano anterior.
- [X] El d-pad muestra un hub central con gema animada (`pulse-led` o equivalente) entre las 4 flechas.
- [X] Las 4 flechas del d-pad son SVG inline (no caracteres unicode) y brillan con `drop-shadow` al presionarse.
- [X] Los botones de acción son círculos con anillo decorativo visible al presionar y glow en el color de su rol (primer botón del array = magenta, segundo = cyan).
- [X] En Arkanoid, los botones arriba/abajo del d-pad (en `disabledDirections`) se ven atenuados/grises, sin glow, y no responden a toque.
- [X] Todos los colores usados provienen de las custom properties existentes (`--cyan`, `--magenta`, `--ink`, `--ink-dim`, `--ink-faint`, `--pixel`, `--mono`), no de valores hex/rgba nuevos copiados literalmente de `gamepad.html`.
- [X] El tamaño de los botones se mantiene ≥48px de área táctil en todos los breakpoints, igual que exigía el spec 10.
- [X] Ningún `*-player.tsx` fue modificado — el cambio está contenido en `touch-controls.tsx` y `app/globals.css`.
- [X] La API pública de `TouchControlsProps` no cambió (mismas props, mismos tipos).
- [X] Se completó una partida de cada uno de los 4 juegos usando solo los controles táctiles restyleados, confirmando que el comportamiento (dirección, press-and-hold, soltar fuera del botón) sigue intacto.
- [X] `npm run lint && npm run build` pasan sin errores nuevos atribuibles a los archivos de este spec.

## Decisiones tomadas y descartadas

- **Reusar las custom properties de tema (`--cyan`, `--magenta`, `--pixel`, etc.) en vez de copiar los hex/rgba exactos de `gamepad.html`.** Evita introducir una segunda paleta "casi igual pero no idéntica" al resto del sitio; el rol visual (cyan=d-pad/B, magenta=A) se preserva exactamente.
- **Panel completo con hub central y textura, no solo botones sueltos.** La referencia visual provista por el usuario es explícitamente el "cuerpo" de consola completo; simplificar a solo botones perdería la identidad visual que se pidió replicar.
- **SVG inline para las flechas del d-pad en vez de mantener texto unicode.** El glow con `drop-shadow` sobre un `<path>` se ve limpio y nítido; sobre un carácter unicode el mismo efecto se ve borroso/inconsistente entre fuentes y navegadores.
- **Asignación de color A/B por posición en el array, sin agregar un campo `variant` a `TouchActionButton`.** Mantiene el modelo de datos sin cambios (ver sección Modelo de datos) y es suficiente: cada `*-player.tsx` ya ordena sus botones de forma intencional (p. ej. Asteroides pasa disparo primero).
- **Tamaños de botón copiados tal cual de `gamepad.html` en vez de recalcular.** Ya cumplen el mínimo táctil de 48px fijado por el spec 10; recalcular sería trabajo redundante sin beneficio.
- **Botones deshabilitados (Arkanoid) se mantienen atenuados y visibles, no ocultos.** Consistente con el comportamiento ya aceptado en el spec 10; la referencia no define este estado porque es standalone y no lo necesita, pero no hay razón para cambiar un comportamiento ya validado.

## Riesgos identificados

- **El posicionamiento absoluto del nuevo d-pad (hub + 4 flechas) es más sensible a cambios de tamaño del contenedor que el grid-areas actual.** Mitigación: usar los mismos valores fijos en px que la referencia (que ya incluye su propio breakpoint responsive) en vez de intentar hacerlo fluido con unidades relativas.
- **Duplicar nombres de clase con el HTML standalone (`gp`, `dp`, `ab`) podría colisionar con clases existentes de `app/globals.css` (2.8k líneas).** Mitigación: todas las clases nuevas se prefijan con `touch-` (p. ej. `touch-gp`, `touch-dpad-hub`) en vez de reusar los nombres cortos del archivo de referencia.
- **La animación `pulse-led` y los `drop-shadow` múltiples pueden tener costo de rendering en dispositivos táctiles de gama baja**, justo donde más se usa este componente. Se acepta el riesgo porque la animación es sutil (una gema de 12px) y los drop-shadow solo se activan en estado presionado, no de forma constante.
