# Auditoría Front-end — Portfolio (Angular 22.3)

Fecha: 2026-12-20 · Rama: `audit/frontend` · Base: `main` @ `1a9cab4`

**Método:** revisé todo el código de `src/` y la configuración. Además compilé el proyecto en producción (`ng build`), lo serví en local y lo medí en el navegador, tanto en escritorio como en un viewport móvil de 375 px. Las medidas son de una sola carga en local; no corrí Lighthouse ni probé en una red lenta.

## Resumen

| # | Área | Hallazgos | Severidad máxima |
|---|------|-----------|------------------|
| 1 | Rendimiento | Script de Font Awesome que bloquea el render, imágenes sobredimensionadas, 1,2 MB de assets sin uso, router sin rutas | **Medio** |
| 2 | Seguridad | Sin credenciales expuestas. Falta CSP y SRI en el script de terceros; 13 vulnerabilidades en devDependencies | **Medio** |
| 3 | Accesibilidad | **Contraste ~1,5:1 en el texto principal del hero**, IDs duplicados, sección sin encabezado | **Crítico** |
| 4 | Código y arquitectura | Buena base (standalone, OnPush, zoneless, tipado). Clases Tailwind inexistentes, dependencias sin uso, la fuente Onest nunca se carga | **Medio** |
| 5 | Compatibilidad / UX | Responsive correcto en 375 px. El formulario no tiene estados de carga, éxito ni error | **Medio** |
| 6 | SEO técnico | Buenos metadatos base. Al ser una SPA sin prerender, el HTML inicial llega vacío; faltan robots.txt, sitemap y JSON-LD | **Medio** |

**Medidas tomadas** (compilación de producción, escritorio, local):
- JS inicial: 213,5 kB (58,3 kB comprimido). CSS: 14,2 kB.
- LCP: 2,1 s en local. El elemento LCP es el párrafo del hero.
- CLS: 0,005 (bueno).
- `dist/` pesa unos 1,5 MB de imágenes, de los que 1,1 MB no se usan.

---

## 1. Rendimiento y optimización

### Lo que está bien
- `ChangeDetectionStrategy.OnPush` en todos los componentes y la app es zoneless, así que no hay re-renderizados innecesarios.
- El bundle está muy por debajo del presupuesto (500 kB) y el CLS es prácticamente cero.
- Casi todas las imágenes ya están en WebP, y `@for` usa `track`.

### Hallazgos

**1.1 — Font Awesome Kit bloquea el render y descarga CSS de más · Medio**
`src/index.html:40` carga `<script src="https://kit.fontawesome.com/…">` de forma síncrona en el `<head>`. En la medición, el kit hizo 5 peticiones a otro dominio (incluidos los *shims* de v4 y v5, que no se usan), de 350 a 675 ms cada una, antes de los iconos. Esto retrasa el primer render y el LCP, y solo se usan **7 iconos**.

**Solución.** La mejor opción es reemplazarlos por SVG inline, sin dependencia externa:
```html
<!-- antes -->
<i class="fa-solid fa-envelope" aria-hidden="true"></i>
<!-- después: SVG copiado de fontawesome.com (licencia CC BY 4.0 para iconos free) -->
<svg aria-hidden="true" class="size-4 fill-current" viewBox="0 0 512 512"><path d="…"/></svg>
```
Si prefieres mantener el kit, como mínimo añade `defer` y desactiva los "v4/v5 shims" en la configuración del kit en fontawesome.com:
```html
<script defer src="https://kit.fontawesome.com/f2c290d682.js" crossorigin="anonymous"></script>
```

**1.2 — Imágenes más grandes de lo que se muestra y sin dimensiones · Medio**

| Archivo | Tamaño real | Tamaño mostrado | Peso |
|---|---|---|---|
| `me.webp` | 1531×1225 | 256×256 | 171 kB |
| `fondo.jpeg` | 1300×1300 | fondo a pantalla completa | 143 kB (JPEG, no WebP) |
| `enaex/ecopetro/e-commerce.webp` | 1920×1080 | máx. 708 px | 28–38 kB c/u |
| `profile.webp` | 663×602 | 64×64 | 23 kB |
| `tailwind.webp` | 800×800 | 36–64 px | 7 kB |

Además, 10 de las 11 `<img>` no tienen `width`/`height`, y ninguna usa `loading="lazy"`: las capturas de proyectos se descargan aunque estén fuera de pantalla.

**Solución.** Usa `NgOptimizedImage`, que ya viene en `@angular/common`. Exige dimensiones, aplica lazy loading por defecto y advierte si una imagen está sobredimensionada:
```ts
// proyectos.component.ts
import { NgOptimizedImage } from '@angular/common';
@Component({ imports: [NgOptimizedImage], … })
```
```html
<!-- proyectos.component.html -->
<img [ngSrc]="proyecto.imagen" [alt]="proyecto.alt" width="1920" height="1080"
     sizes="(min-width: 1024px) 708px, 100vw" class="rounded shadow-2xl shadow-white/10 h-auto">

<!-- hero.component.html (imagen visible al cargar → priority) -->
<img ngSrc="assets/img/profile.webp" alt="Foto de perfil de Mattias Vizcarra"
     width="64" height="64" priority class="rounded-full shadow-lg size-16">
```
También conviene reexportar las imágenes al doble del tamaño que se muestra (para pantallas retina). Por ejemplo, con `sips` en macOS:
```bash
sips -Z 512 src/assets/img/me.webp
sips -Z 128 src/assets/img/profile.webp
```
Y convierte `fondo.jpeg` a WebP (unos 40–60 kB).

**1.3 — Assets que no se usan pero se publican · Bajo**
`ecopetro.png` (1 MB) y `sobremi.webp` (58 kB) no se referencian en ninguna parte, pero se copian a `dist/`. Además, `fondo.jpeg` se publica dos veces: una en `assets/img/` y otra en `media/` con hash, porque también la usa el CSS.
**Solución:**
```bash
git rm src/assets/img/ecopetro.png src/assets/img/sobremi.webp
```
Hay también un `favicon.ico` duplicado en `src/assets/img/`, que se usa como logo de Angular (ver 4.4).

**1.4 — Router incluido sin ninguna ruta · Bajo**
`app.routes.ts` exporta `routes = []`, pero `provideRouter` añade `@angular/router` al bundle inicial. La navegación del sitio es por scroll, así que el router no se usa.
**Solución:** quita `provideRouter(routes)` de `app.config.ts`, borra `app.routes.ts` y desinstala `@angular/router`. Vuelve a medir `main-*.js` después.

---

## 2. Seguridad en el cliente

### Lo que está bien
- No hay API keys, tokens ni secretos en el código. El ID de Formspree (`moqogjdo`) y el token del kit de Font Awesome son públicos por diseño.
- No se usa `innerHTML`, `bypassSecurityTrust*`, `localStorage` ni `sessionStorage`. Todo el texto pasa por la interpolación de Angular, que lo escapa automáticamente, así que no hay riesgo de XSS en el DOM.
- Los enlaces externos usan `target="_blank"` junto con `rel="noopener"`.
- `npm audit --omit=dev`: **0 vulnerabilidades** en lo que llega al navegador.

### Hallazgos

**2.1 — Script de terceros sin CSP · Medio**
El kit de Font Awesome ejecuta JS de otro dominio con acceso total a la página, sin CSP ni SRI. Además, los kits no admiten SRI porque su contenido cambia.
**Solución:** la opción preferida es la 1.1, que elimina el script por completo. Sin scripts de terceros, puedes declarar una CSP estricta en el hosting (no como `<meta>`, para tener también `frame-ancestors`):
```
Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; form-action https://formspree.io; frame-ancestors 'none'; base-uri 'self'
```
Si mantienes el kit, añade `https://kit.fontawesome.com https://ka-f.fontawesome.com` a `script-src`, `style-src` y `font-src`. Y en el panel de Font Awesome, restringe el kit a tu dominio.

**2.2 — Formulario sin protección contra spam · Bajo**
Cualquiera puede hacer POST al endpoint de Formspree.
**Solución:** añade el *honeypot* que Formspree reconoce de forma nativa:
```html
<input type="text" name="_gotcha" class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true">
```

**2.3 — 13 vulnerabilidades en devDependencies · Bajo**
Hay 7 altas (`ws`, `happy-dom`, `minimatch`, `picomatch`, `brace-expansion`, `browserslist`, `immutable`) y 6 moderadas. Solo afectan al entorno de desarrollo y a los tests, no al sitio publicado. GitHub Dependabot mostró 162 alertas tras el último push. No revisé de dónde sale la diferencia con estas 13; conviene revisarlo en la pestaña Security.
**Solución:**
```bash
npm audit fix
```
Después, comprueba que `ng build` y `ng test` siguen funcionando.

---

## 3. Accesibilidad (WCAG 2.2 AA)

### Lo que está bien
- `lang="es"`, un único `<h1>` y `alt` descriptivos en todas las imágenes.
- Los iconos decorativos llevan `aria-hidden="true"`, y el botón que solo tiene icono lleva `aria-label`.
- Cada `<label for>` coincide con el `id` de su campo, la navegación de redes sociales tiene `aria-label` y los botones del header son `<button>`, así que funcionan con el teclado.

### Hallazgos

**3.1 — Contraste insuficiente en el hero · CRÍTICO**
`hero.component.html:13, 15, 25, 30` usa `text-[#121212]` (casi negro) sobre un fondo azul marino oscuro (`fondo.jpeg`). El contraste es de unos **1,5:1**; WCAG pide 4,5:1 para texto normal y 3:1 para texto grande. Afecta al `<h1>`, al párrafo de presentación (que además es el elemento LCP) y a los botones de LinkedIn y GitHub. Es lo primero que ve un reclutador, y para personas con baja visión resulta prácticamente ilegible.
**Solución:** usa el mismo color claro que el resto de secciones:
```html
<h1 class="text-4xl font-bold tracking-tight text-[#f2f2f2] sm:text-5xl">…</h1>
<p class="mt-6 text-xl lg:text-2xl text-gray-300">…</p>
<a … class="… text-gray-200 …">LinkedIn</a>
```

**3.2 — IDs duplicados · Medio**
`app.component.html` pone `id="section3"` y `id="section5"` en las etiquetas de los componentes, y `habilidades.component.html:2` y `contactame.component.html:2` repiten el mismo `id` dentro. Esto es HTML no válido, y `getElementById` y los lectores de pantalla pueden apuntar al elemento equivocado.
**Solución:** deja el `id` en un solo sitio, por ejemplo solo en `app.component.html`, y bórralo de las plantillas hijas.

**3.3 — La sección "Sobre mí" no tiene encabezado · Medio**
Las demás secciones tienen `<h2>`, pero "Sobre mí" no. Quien navega con lector de pantalla por encabezados (la tecla H) no la encuentra.
**Solución:**
```html
<h2 class="text-3xl text-[#f2f2f2] font-semibold mb-6">Sobre mí</h2>
```

**3.4 — No se respeta `prefers-reduced-motion` · Bajo**
`scrollIntoView({ behavior: 'smooth' })` y `hover:scale-110` se aplican siempre, aunque el usuario haya pedido reducir el movimiento.
**Solución:**
```ts
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block });
```
```html
class="… motion-safe:hover:scale-110"
```

**3.5 — Navegación principal sin nombre accesible · Bajo**
Hay dos `<nav>` (el header y las redes sociales), pero solo uno tiene `aria-label`.
**Solución:** `<nav aria-label="Principal" …>` en `header.component.html:3`.

**3.6 — Habilidades sin estructura de lista · Bajo**
Las habilidades son una lista de `<div>`, así que el lector de pantalla no anuncia "lista, 6 elementos".
**Solución:** usa `<ul role="list">` con un `<li>` por tecnología. Como el texto visible ya nombra cada tecnología, los logos pueden llevar `alt=""` para que no se lean dos veces ("Logo de Angular, Angular").

---

## 4. Calidad de código y arquitectura

### Lo que está bien
- Componentes standalone, zoneless, con OnPush, `strict: true` y `strictTemplates: true`.
- Interfaz `Proyecto` tipada y datos `readonly`. Las secciones están separadas con una sola responsabilidad cada una.
- Control flow moderno (`@for` con `track`). No hay estado mutable, y una página estática no lo necesita.

### Hallazgos

**4.1 — La fuente Onest nunca se carga · Medio**
`styles.css` declara `font-family: 'Onest Variable'` y `@fontsource-variable/onest` está instalado, pero **no se importa en ninguna parte**. En el navegador no existe ningún `@font-face` de Onest, así que se usa la `sans-serif` del sistema (en Windows es Arial).
**Solución:** en `src/styles.css`, antes de `@tailwind base`:
```css
@import '@fontsource-variable/onest';
```
O bien elimina la dependencia y la declaración si prefieres la fuente del sistema.

**4.2 — Clases de Tailwind que no existen · Bajo**
`focus:ring-primary-500`, `focus:border-primary-500` y `dark:shadow-sm-light` (en `contactame.component.html`) corresponden a un tema de Flowbite que no está en `tailwind.config.js`, así que Tailwind no genera nada. Los campos del formulario se quedan sin el anillo de foco previsto, y solo queda el outline del navegador. Las variantes `dark:` tampoco aplican, porque el sitio no tiene modo oscuro conmutable.
**Solución:** reemplázalas por clases reales y elimina las `dark:*`:
```html
class="… focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
```

**4.3 — Dependencias que no se usan · Bajo**
`@angular/animations` y `@angular/platform-browser-dynamic` no se importan en ningún sitio, y `@angular/router` solo para una lista de rutas vacía (ver 1.4).
**Solución:**
```bash
npm uninstall @angular/animations @angular/platform-browser-dynamic @angular/router
```

**4.4 — Rutas y assets inconsistentes · Bajo**
Las imágenes usan a veces `../assets/…` y a veces `../../../assets/…` en las plantillas, y `/assets/…` en el TS. Funciona solo porque `<base href="/">` resuelve las rutas desde la raíz. Además, el "logo de Angular" es en realidad `favicon.ico`.
**Solución:** usa siempre `assets/img/…` (relativo a la base) y añade un `angular.webp` o `angular.svg` propio.

**4.5 — Datos duplicados en la plantilla · Bajo**
Las habilidades están escritas a mano en 6 bloques casi iguales, mientras que Proyectos ya usa un array tipado.
**Solución:** aplica el mismo patrón:
```ts
readonly habilidades = [
  { nombre: 'Angular', logo: 'assets/img/angular.svg' },
  { nombre: 'NodeJS',  logo: 'assets/img/nodejs.webp' },
  // …
] as const;
```
```html
<ul role="list" class="flex flex-wrap gap-10 text-gray-300">
  @for (h of habilidades; track h.nombre) {
    <li class="flex flex-col items-center">
      <img [ngSrc]="h.logo" alt="" width="64" height="64" class="w-9 h-9 lg:w-16 lg:h-16">{{ h.nombre }}
    </li>
  }
</ul>
```

**4.6 — Semántica de secciones invertida · Bajo**
En `proyectos.component.html` el `<h2>` está fuera del `<section>` (que solo envuelve los artículos), y "Sobre mí" usa `<article>` como contenedor de sección. Las etiquetas `section` y `article` se mezclan entre componentes.
**Solución:** un patrón único para todas: `<section aria-labelledby="proyectos-titulo"><h2 id="proyectos-titulo">…</h2> … </section>`, con `<article>` solo para cada proyecto.

**4.7 — Cobertura de tests mínima · Bajo**
Solo hay un test ("should create the app"). La lógica más importante (`scrollToSection`) no tiene pruebas.
**Solución:**
```ts
it('scrollToSection centra la sección en desktop', () => {
  const el = document.createElement('div'); el.id = 'x'; document.body.append(el);
  el.scrollIntoView = vi.fn();
  TestBed.createComponent(HeaderComponent).componentInstance.scrollToSection('x');
  expect(el.scrollIntoView).toHaveBeenCalled();
});
```

---

## 5. Compatibilidad y UX técnico

> **Estado (2026-12-23):** 5.1, 5.2 y 5.3 corregidos.

### Lo que está bien
- En 375 px no hay scroll horizontal, la barra de navegación cabe (343 px) y los botones miden 36 px de alto, por encima del mínimo de 24 px de WCAG 2.2.
- Tailwind con autoprefixer y el baseline de navegadores de Angular 22 cubren los navegadores actuales. `backdrop-blur`, `aspect-square` y `text-balance`/`text-pretty` degradan bien si no se soportan.

### Hallazgos

**5.1 — El formulario no tiene estados de carga, éxito ni error · Medio**
Es un `<form action method="POST">` nativo: al enviarlo, el usuario sale del portafolio y aterriza en la página de Formspree. No hay indicador de carga, ni confirmación dentro del sitio, ni manejo de errores de red. Tampoco se impide el doble envío, y el mensaje no es obligatorio, así que se pueden enviar mensajes vacíos.
**Solución:** envíalo con `fetch` y signals (sin dependencias nuevas):
```ts
export class ContactameComponent {
  readonly estado = signal<'idle' | 'enviando' | 'ok' | 'error'>('idle');

  async enviar(ev: SubmitEvent) {
    ev.preventDefault();
    const form = ev.target as HTMLFormElement;
    this.estado.set('enviando');
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      this.estado.set('ok');
    } catch {
      this.estado.set('error');
    }
  }
}
```
```html
<form (submit)="enviar($event)" action="https://formspree.io/f/moqogjdo" method="POST" …>
  …
  <textarea … required minlength="10"></textarea>
  <button type="submit" [disabled]="estado() === 'enviando'">
    {{ estado() === 'enviando' ? 'Enviando…' : 'Enviar mensaje' }}
  </button>
  <p role="status" aria-live="polite">
    @switch (estado()) {
      @case ('ok') { ¡Gracias! Te responderé pronto. }
      @case ('error') { No se pudo enviar. Inténtalo de nuevo o escríbeme por LinkedIn. }
    }
  </p>
</form>
```
Si el JS falla, el `action` sigue funcionando como respaldo.

**5.2 — Navegación sin enlaces reales · Bajo**
Los botones del header usan `scrollIntoView`, así que la URL no cambia: no se puede compartir `…/#proyectos`, ni abrir la sección en otra pestaña, ni usar el botón "atrás". El bloque `center` en escritorio corta las secciones largas por arriba.
**Solución:** usa enlaces normales y CSS. Con esto puedes eliminar el método del componente:
```html
<a href="#proyectos" class="…">Proyectos</a>
```
```css
/* styles.css */
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
section[id] { scroll-margin-top: 5rem; } /* compensa el header fijo */
```

**5.3 — Fondo ampliado en páginas largas · Bajo**
El JPEG de 1300×1300 con `background-size: cover` se estira hasta más de 4.000 px de alto en móvil, por lo que se ve pixelado.
**Solución:** para un fondo de este tipo, un degradado CSS pesa 0 kB y no pierde calidad a ningún tamaño:
```css
.fondo { background: linear-gradient(180deg, #1e1b4b 0%, #1e3a8a 60%, #0f172a 100%); }
```

---

## 6. SEO técnico

### Lo que está bien
- `<title>` y `meta description` con buena longitud, `canonical`, Open Graph básico, `lang="es"`, un único `<h1>` y `robots: index, follow`.

### Hallazgos

**6.1 — El contenido solo existe tras ejecutar JS · Medio**
Es una SPA renderizada en el cliente: el HTML que recibe un bot contiene solo `<app-root></app-root>`. Google ejecuta JS, pero con retraso, y LinkedIn, WhatsApp y Bing pueden ver la página vacía. Además, el LCP depende de que se descargue y ejecute todo el JS.
**Solución:** prerender estático (SSG) en el build. Esto genera el HTML completo, sin necesidad de un servidor:
```bash
ng add @angular/ssr
```
Después, en `angular.json`, deja `"outputMode": "static"` para generar solo HTML estático. Para una página de una sola URL, es la mejora con más impacto en SEO y en LCP a la vez. Antes de hacerlo, revisa que `scrollToSection` (que usa `window`) solo se ejecute en el navegador; como se llama desde un `(click)`, ya es así.

**6.2 — Faltan robots.txt, sitemap.xml y datos estructurados · Bajo**
**Solución:** crea `src/robots.txt` y añádelo a `assets` en `angular.json`:
```
User-agent: *
Allow: /
Sitemap: https://mattiasvizcarra.dev/sitemap.xml
```
Añade también un JSON-LD `Person` en `index.html`:
```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "Person", "name": "Mattias Vizcarra",
  "jobTitle": "Desarrollador Web", "url": "https://mattiasvizcarra.dev/",
  "sameAs": ["https://www.linkedin.com/in/mattiasvizcarra/", "https://github.com/Vizcarrita"] }
</script>
```

**6.3 — Imagen Open Graph inadecuada · Bajo**
`og:image` apunta a `profile.webp` (663×602). LinkedIn y Facebook esperan 1200×630 y no siempre aceptan WebP. Tampoco hay etiquetas `twitter:card` ni `og:locale`.
**Solución:** crea `assets/img/og.png` de 1200×630 y añade:
```html
<meta property="og:image" content="https://mattiasvizcarra.dev/assets/img/og.png">
<meta property="og:locale" content="es_CL">
<meta name="twitter:card" content="summary_large_image">
```
Verifica también que el dominio `mattiasvizcarra.dev` del canonical y de `og:url` sea el definitivo.

---

## Orden recomendado de corrección

1. **3.1 Contraste del hero** (Crítico; son 4 clases de CSS).
2. **4.1 Cargar la fuente Onest** y **3.2 IDs duplicados** (una línea cada uno).
3. **1.1 Quitar Font Awesome Kit** (mejora rendimiento y seguridad, y facilita la CSP de 2.1).
4. **1.2 / 1.3 Imágenes** (`NgOptimizedImage`, redimensionar, borrar las que no se usan).
5. **5.1 Estados del formulario**.
6. **6.1 Prerender estático**.
7. Los hallazgos de severidad Baja, cuando haya tiempo.
