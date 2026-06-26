<h1 align="center">ODDIE NATURE</h1>

<p align="center">
  <em>Naturally better. Scientifically proven.</em><br>
  Landing page para una marca premium de suplementos funcionales para perros y gatos,
  con un producto 3D en tiempo real (WebGL).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Three.js-000000?logo=three.js&logoColor=white" alt="Three.js">
  <br>
  <img src="https://img.shields.io/github/last-commit/MartaFuentes-mcr/oddie-nature" alt="Último commit">
  <img src="https://img.shields.io/github/repo-size/MartaFuentes-mcr/oddie-nature" alt="Tamaño del repo">
  <img src="https://img.shields.io/github/stars/MartaFuentes-mcr/oddie-nature?style=social" alt="Stars">
</p>

---

## ✨ Descripción

**ODDIE NATURE** es una landing page de estilo editorial / brutalista suizo, con paleta
crema cálida, tipografía display **Inter Tight** y etiquetas en **JetBrains Mono**. La pieza
central es un **frasco de producto en 3D** renderizado en tiempo real con Three.js: vidrio
ámbar, tapa de cobre cepillado, etiqueta impresa e iluminación de estudio, que reacciona al
scroll y al movimiento del ratón.

> 🔗 **Demo en vivo:** `https://martafuentes-mcr.github.io/oddie-nature/`
> _(disponible cuando actives GitHub Pages — ver más abajo)._

---

## 🎯 Características

- **Bote 3D real (WebGL)** — vidrio ámbar, tapa de cobre abovedada, etiqueta texturizada,
  reflejos de entorno, sombra de contacto y rotación reactiva al scroll/ratón. Con _fallback_
  en CSS si el navegador no soporta WebGL.
- **Hero con scroll fijado** — la secuencia pasa de _“LIVE longer.”_ a _“THRIVE more.”_
  mientras el bote se anima.
- **Sistema de producto** — familia de tres fórmulas: Articular, Gut & Immune (BC30) y Digestive.
- **Secciones completas** — ciencia, fórmula (6 activos), comparador, planes de suscripción,
  programa de referidos, journal, FAQ y newsletter.
- **Slider antes/después** operable con ratón, táctil y teclado.
- **Accesibilidad y rendimiento** — soporte de `prefers-reduced-motion`, _skip link_, foco
  visible, imágenes _lazy_ y scroll optimizado con `requestAnimationFrame`.
- **100% responsive** — adaptado de escritorio a móvil.

---

## 🛠️ Stack

| Capa        | Tecnología                                        |
|-------------|---------------------------------------------------|
| Estructura  | HTML5 semántico                                   |
| Estilos     | CSS3 (custom properties, grid, clamp)             |
| Interacción | JavaScript (vanilla, sin frameworks)              |
| 3D          | [Three.js](https://threejs.org/) r128 (vía CDN)   |
| Tipografías | Inter Tight + JetBrains Mono (Google Fonts)       |

Sin dependencias que instalar: es un sitio **estático**.

---
---

## 🚀 Cómo ejecutar en local

Al ser un sitio estático, basta con abrir `index.html` en el navegador. Para que todo
funcione bien (rutas y fuentes), se recomienda servirlo con un pequeño servidor:

```bash
# Opción 1 — Python
python3 -m http.server 8000

# Opción 2 — Node
npx serve .
```

Luego visita `http://localhost:8000`.

> ℹ️ Three.js se carga desde un CDN y las fotos desde Unsplash, así que necesitas
> conexión a internet para esos recursos.

---

## 🌐 Desplegar en GitHub Pages

1. En el repositorio: **Settings → Pages**.
2. En *Source*, elige la rama **main** y la carpeta **/ (root)**.
3. Guarda. En un minuto tu web estará en:
   `https://martafuentes-mcr.github.io/oddie-nature/`

---

## 🎨 Personalización rápida

- **Color del ámbar, brillo del cobre, tamaño y velocidad de giro del bote** →
  `assets/js/bottle3d.js`.
- **Texto e icono de la etiqueta del bote 3D** → función `makeLabelTexture()` en
  `assets/js/bottle3d.js`.
- **Paleta, tipografías y espaciados** → variables `:root { ... }` al inicio de
  `assets/css/style.css`.

---

## 📝 Notas

Proyecto de estudio de diseño, independiente y sin afiliación con terceros. El contenido
(textos, cifras y marca) es ilustrativo.

## 📄 Licencia

Sin licencia definida todavía. Si quieres permitir su uso, añade un archivo `LICENSE`
(por ejemplo, [MIT](https://choosealicense.com/licenses/mit/)).
