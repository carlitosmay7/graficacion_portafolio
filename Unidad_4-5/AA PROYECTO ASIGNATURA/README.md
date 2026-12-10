# 🏛️ Museo Tecnológico de Sistemas Computacionales (EVI 3D)

Entorno Virtual Interactivo 3D desarrollado con **Three.js** y **Vite** para la asignatura de **Graficación** (Unidad 4: Entornos Virtuales Interactivos 3D). El proyecto presenta una galería museográfica interactiva que divulga las áreas clave de Ingeniería en Sistemas Computacionales combinando modelado procedural, activos `.glb`, iluminación mixta y navegación dual.

---

## 📋 Datos Académicos

* **Institución:** Tecnológico Nacional de México / Instituto Tecnológico Superior de Felipe Carrillo Puerto
* **Carrera:** Ingeniería en Sistemas Computacionales
* **Alumno:** Carlos Daniel May May
* **Semestre y Grupo:** ISC-3A
* **Asignatura:** Graficación
* **Docente:** Mtra. Paloma Gongora Sabido

---

## 🔗 Enlaces del Proyecto

* **Aplicación 3D en Producción (Netlify):** [Ver Museo 3D](https://elegant-biscochitos-30c90d.netlify.app/)
* **Portafolio Web de la Asignatura:** [Ver Portafolio](https://carlitosmay7.github.io/graficacion_portafolio/)

---

## 🛠️ Tecnologías Utilizadas

* **Three.js:** Motor de renderizado WebGL (`ACESFilmicToneMapping`, sombras `PCFSoftShadowMap`, `GLTFLoader` y `Raycaster`).
* **Vite:** Servidor de desarrollo y empaquetador para producción (`dist/`).
* **HTML5 Canvas 2D:** Generación procedural de texturas y mapas de relieve (`bumpMap`) para mármol, muros, madera, pantallas y el tótem institucional.
* **HTML5 & CSS3:** Interfaz HUD inferior con diseño *glassmorphism* y tarjetas técnicas modales.

---

## 🗺️ Estructura del Entorno

1. **Vestíbulo Institucional:** Tótem con ficha técnica y logotipos oficiales (`public/foto1.jpg` y `public/foto2.jpg`), letrero dorado y puertas corredizas de cristal automatizadas.
2. **Estación 1 · Ingeniería de Software:** Tarima azul, pantalla interactiva y modelo externo `DamagedHelmet.glb` con levitación sinusoidal y satélite orbital.
3. **Estación 2 · Taller de IoT y Embebidos:** Tarima ámbar, atril interactivo y modelo `BoomBox.glb` con aro toroidal en rotación biaxial.
4. **Estación 3 · Centro de Datos y Ciberseguridad:** Tarima esmeralda, pantalla técnica y modelo `Lantern.glb` con rotación continua.

---

## 🎮 Guía de Controles

| Acción | Control |
| :--- | :--- |
| **Mirar alrededor** | Clic izquierdo + arrastrar |
| **Caminar / Explorar** | Teclas `W`, `A`, `S`, `D` o Flechas |
| **Interactuar** | Clic izquierdo sobre puertas, pantallas, piezas o tótem |
| **Ir a estación** | Botones de la barra inferior (Entrada y Estaciones 1 a 3) |
| **Recorrido automático** | Botón **Recorrido Guiado** (paseo por curvas *spline*) |

---

## 🚀 Ejecución Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build
```
