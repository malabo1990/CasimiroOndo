# CLAUDE.md — CasimiroOndo (CV Web FUI Accesible)

Guía de contexto y reglas para mantener el sitio web del currículum de **Casimiro Ondo Obiang**.

- **Repositorio:** `https://github.com/malabo1990/CasimiroOndo` (rama `master`)
- **Sitio en vivo (GitHub Pages):** `https://malabo1990.github.io/CasimiroOndo/`
- **Stack:** HTML5, CSS3 y JavaScript Vanilla (sin frameworks, sin paso de compilación).

---

## 1. Estructura del proyecto

- `index.html` — Estructura semántica HTML5 + sprite SVG de iconos geométricos FUI + panel `#panelA11y` + contenido completo del CV.
- `css/style.css` — Sistema de diseño FUI HUD monocromo (oscuro/claro), variables CSS, animaciones, panel de accesibilidad con polaridad invertida y estilos responsive móvil.
- `js/main.js` — Panel de accesibilidad W3C (tema, escala de texto, tipografía, FX, espaciado, reset y persistencia en `localStorage`), menú móvil, radar canvas 60fps, filtro por disciplinas con salto automático, inspector de stack y copiado al portapapeles.
- `assets/perfil.jpg` — Fotografía oficial de perfil del hero.
- `assets/fui-icon.svg` — Favicon vectorial estilo FUI.
- `assets/CV-Casimiro-Ondo-Obiang.pdf` — CV descargable en PDF.

---

## 2. Reglas de diseño FUI HUD

- **Estética:** FUI / HUD futurista estrictamente **blanco y negro** (monocromo técnico, sin colores decorativos).
- **Tipografías:** `Orbitron` (display), `Chakra Petch` (títulos y cuerpo) y `Share Tech Mono` / `JetBrains Mono` (telemetría, código y etiquetas). En modo *Lectura fácil* cambia a fuentes del sistema (`system-ui`).
- **Iconografía:** Solo iconos vectoriales geométricos del sprite `<svg class="fui-sprite">` en `index.html`.
- **Cabecera limpia:** Solo botón **ACCESIBILIDAD** (`#botonA11y`) en escritorio, y **MENÚ** + **ACCESIBILIDAD** en móvil/tablet. **No** colocar botones sueltos de tema o FX en la cabecera: todos viven dentro de `#panelA11y`.
- **Polaridad invertida obligatoria en `#panelA11y`:**
  - Si la web está en **Modo Oscuro (fondo negro)** → `#panelA11y` debe ser **blanco** (`#ffffff`, texto `#050506`).
  - Si la web está en **Modo Claro (fondo blanco)** → `#panelA11y` debe ser **negro** (`#08090c`, texto `#ffffff`).

---

## 3. Estándares obligatorios W3C / WAI-ARIA / WCAG 2.1 AAA

El propietario del CV es especialista en accesibilidad y persona sordociega (LSE, LSGE, Braille). **Nunca romper ninguno de estos requisitos:**

1. **HTML5 válido:** No anidar elementos de bloque (`<h3>`, `<p>`, `<div>`) dentro de `<button>` ni `<a>`.
2. **Encabezados y landmarks:** Un único `<h1>` como primer encabezado del documento, sin saltos de nivel. `<main id="contenido" tabindex="-1">`, `<section>` siempre con `aria-labelledby`, `<aside>` con `aria-label`.
3. **Contraste WCAG AAA (≥ 7:1):** Mantener contraste ≥ 7:1 en texto y ≥ 3:1 en bordes/controles (`--borde-control`) tanto en modo oscuro como en modo claro y dentro de `#panelA11y`.
4. **Lectores de pantalla y líneas Braille limpios:** Cualquier efecto visual *scramble*/*decode* debe llevar `aria-hidden="true"` y anunciar el texto limpio en una región `.sr-only` con `aria-live="polite"`.
5. **Atajos de teclado (WCAG 2.1.4):** Usar siempre modificador `Alt` (`Alt+1`–`6`, `Alt+M`, `Alt+F`) más `Esc` para cerrar diálogos/menús y limpiar filtros. Nunca usar teclas de un solo carácter sin modificador.
6. **Gestión de foco:** Al abrir `#panelA11y` o `#menuMovil` mover el foco al interior; al cerrar con `×` o `Esc` devolver el foco al botón que lo abrió.
7. **Enlaces externos:** Siempre `target="_blank" rel="noopener noreferrer"` con texto oculto `<span class="sr-only"> (se abre en una nueva pestaña)</span>`.
8. **Objetivos táctiles (WCAG 2.5.8):** Mínimo `28–34px` en escritorio y **≥ `40×40px`** en móvil (`@media (max-width: 640px)`).
9. **Movimiento reducido:** Respetar `prefers-reduced-motion: reduce` y permitir pausar todo efecto desde `FX: ON/OFF`.

---

## 4. Adaptación móvil y responsive

- Soportar desde `360px` (Android estrecho) hasta `1440px+` con **0px de scroll horizontal**, incluso con el texto al **`130%`** (`data-text-scale="130"`).
- Usar `minmax(min(..., 100%), 1fr)` en rejillas CSS y respetar `viewport-fit=cover` + `env(safe-area-inset-*)`.
- Cerrar `#menuMovil` y `#panelA11y` automáticamente al tocar fuera.

---

## 5. Restricciones de contenido del CV

Al actualizar textos, respetar siempre los datos confirmados por el autor:
- **Ubicación:** Sagunto (España) y Malabo (Guinea Ecuatorial).
- **Teléfonos:** `+34 611 157 517` (España · SMS / WhatsApp) y `+240 555 776 248` (WhatsApp).
- **ONG LSGE:** Ubicada en la sección 05 (`#trayectoria`, *ONG, 3D y Artes*), enlazando `https://info-lsge.github.io/web/`.
- **Cargos y trayectoria social/artística:** Presidente de ONG LSGE y Manos K Ríen; Vocal en Asociación de Personas Sordas de Gipuzkoa, MagicSign y Mintzagor; Juventud en FASOCIDE y ASOCIDE; Director de cortometraje, Director y Actor de teatro y mimo; Ponencias sobre tecnología para personas sordociegas.
- **ZMATRADING:** Periodo estrictamente `2022` (Desarrollador web, diseñador gráfico y 3D).
- **Excluidos (no volver a incluir):** BLOGE y Suite CraftApps.

---

## 6. Desarrollo local y publicación

1. **Previsualización local:**
   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```
2. **Cache-busting obligatorio en GitHub Pages:** Cuando modifiques `css/style.css` o `js/main.js`, incrementa el parámetro `?v=...` en `index.html` para forzar la actualización inmediata en navegadores y móviles.
3. **Verificación antes de subir:** Comprobar en escritorio (`1440px`, `1024px`) y móvil (`360px`, `390px`) que no haya desbordamiento horizontal, que ambos temas y la polaridad invertida de `#panelA11y` funcionen, y que no haya errores en consola.
4. **Publicación:** Hacer commit y push a `origin master` (GitHub Pages despliega automáticamente desde `master`).
