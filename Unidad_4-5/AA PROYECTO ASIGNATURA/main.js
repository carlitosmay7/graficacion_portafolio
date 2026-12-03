import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/* ==========================================================================
1. CONFIGURACIÓN DE FICHA TÉCNICA Y NOMBRE DEL MUSEO
   ========================================================================== */
const FICHA_TECNICA = {
  nombreMuseo: 'MUSEO TECNOLÓGICO DE SISTEMAS COMPUTACIONALES',
  subtituloMuseo: 'Pabellón Interactivo 3D · Galería de Innovación',
  alumno: 'Carlos Daniel May May',
  asignatura: 'Graficación / Entornos Virtuales 3D',
  semestreGrupo: '3A',
  carrera: 'Ingeniería en Sistemas Computacionales',
  docente: 'Mtra. Paloma Gongora Sabido',
  institucion: 'TECNM / INSTITUCIÓN',
  siglasCarrera: 'ISC',
  // Rutas de tus logos (asegúrate de tener foto1.jpg y foto2.jpg dentro de public/)
  logoInstitucionUrl: '/foto1.jpg',
  logoCarreraUrl: '/foto2.jpg'
};

/* ==========================================================================
2. INYECCIÓN AUTOMÁTICA DE BARRA INFERIOR Y ESTILOS TIPO MUSEO (HUD)
   ========================================================================== */
function inicializarBarraMuseo() {
  if (!document.getElementById('museum-hud-styles')) {
    const style = document.createElement('style');
    style.id = 'museum-hud-styles';
    style.textContent = `
      #museum-hud-bottom {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 30;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        max-width: 96vw;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      }
      #museum-controls-hint {
        background: rgba(24, 24, 22, 0.78);
        color: #f1f5f9;
        padding: 6px 18px;
        border-radius: 999px;
        font-size: 13px;
        letter-spacing: 0.2px;
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
        white-space: nowrap;
      }
      #museum-station-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        background: rgba(16, 26, 22, 0.88);
        padding: 7px 10px;
        border-radius: 16px;
        backdrop-filter: blur(12px);
        border: 1px solid rgba(52, 211, 153, 0.25);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
        flex-wrap: wrap;
        justify-content: center;
      }
      .museum-btn-station, .museum-btn-tour {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: transparent;
        color: #cbd5e1;
        border: 1px solid transparent;
        padding: 9px 14px;
        border-radius: 11px;
        font-size: 13.5px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .museum-btn-station:hover, .museum-btn-tour:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.08);
      }
      .museum-btn-station.active {
        color: #34d399;
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(52, 211, 153, 0.6);
        font-weight: 600;
      }
      .museum-btn-tour {
        border-left: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 0 11px 11px 0;
        margin-left: 2px;
        color: #fbbf24;
      }
      .museum-btn-tour.active {
        color: #141e1b;
        background: #fbbf24;
        border-color: #fbbf24;
        font-weight: 700;
      }
      .museum-btn-icon {
        font-size: 15px;
        line-height: 1;
      }
    `;
    document.head.appendChild(style);
  }

  const oldNav = document.querySelector('#station-bar, .station-nav, .controls-bar');
  if (oldNav) oldNav.style.display = 'none';

  const existingHud = document.getElementById('museum-hud-bottom');
  if (existingHud) existingHud.remove();

  const hud = document.createElement('div');
  hud.id = 'museum-hud-bottom';
  hud.innerHTML = `
    <div id="museum-controls-hint">
      <strong>Controles:</strong> Arrastra con clic para mirar · <strong>W A S D</strong> caminar · Clic directo en piezas y guías para interactuar.
    </div>
    <nav id="museum-station-bar" aria-label="Navegación de salas del museo">
      <button class="museum-btn-station active" data-target="totem">
        <span class="museum-btn-icon">🏛️</span> Entrada · Ficha Técnica
      </button>
      <button class="museum-btn-station" data-target="estacion1">
        <span class="museum-btn-icon">💻</span> Estación 1 · Ing. de Software
      </button>
      <button class="museum-btn-station" data-target="estacion2">
        <span class="museum-btn-icon">🤖</span> Estación 2 · IoT y Embebidos
      </button>
      <button class="museum-btn-station" data-target="estacion3">
        <span class="museum-btn-icon">🛡️</span> Estación 3 · Datos y Ciberseguridad
      </button>
      <button id="museum-btn-tour" class="museum-btn-tour" type="button">
        <span class="museum-btn-icon">🎥</span> Recorrido Guiado
      </button>
    </nav>
  `;
  document.body.appendChild(hud);
}
inicializarBarraMuseo();

/* ==========================================================================
3. ESCENA, CÁMARA Y RENDERIZADOR (AMBIENTE DE GALERÍA DE MUSEO)
   ========================================================================== */
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd6cfc2);
scene.fog = new THREE.FogExp2(0xd6cfc2, 0.008);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
camera.rotation.order = 'YXZ';
camera.position.set(0, 2.2, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

/* ==========================================================================
4. GENERADOR DE TEXTURAS PROCEDURALES DE MUSEO (MÁRMOL, MUROS, LETRERO)
   ========================================================================== */
function crearTexturaLetreroMuseo() {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Fondo verde esmeralda oscuro elegante tipo placa institucional
  const grad = ctx.createLinearGradient(0, 0, 1536, 384);
  grad.addColorStop(0, '#0f1c18');
  grad.addColorStop(0.5, '#162923');
  grad.addColorStop(1, '#0f1c18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1536, 384);

  // Doble filete dorado ornamental
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 1496, 344);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 1464, 312);

  // Título principal del museo
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(FICHA_TECNICA.nombreMuseo, 768, 165);

  // Línea separadora dorada
  ctx.fillStyle = '#d97706';
  ctx.fillRect(360, 198, 816, 3);

  // Subtítulo
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px Segoe UI, sans-serif';
  ctx.fillText(FICHA_TECNICA.subtituloMuseo.toUpperCase(), 768, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaPisoMarmol() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d4c8b4';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(166, 150, 126, 0.28)' : 'rgba(238, 230, 216, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#9e917d';
  ctx.lineWidth = 3;
  for (let i = 0; i <= size; i += 256) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 9);
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(canvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(9, 9);

  return { map, bump };
}

function crearTexturaMuroGaleria() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e6dfd3';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(185, 175, 160, 0.14)' : 'rgba(255, 252, 246, 0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#cfc4b2';
  ctx.fillRect(0, size - 130, size, 130);
  ctx.fillStyle = '#b3a590';
  ctx.fillRect(0, size - 134, size, 6);

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(canvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(6, 1);

  return { map, bump };
}

function crearTexturaTechoCasetonado() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ece6dc';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#c8beae';
  ctx.lineWidth = 8;
  for (let i = 0; i <= size; i += 128) {
    ctx.strokeRect(i + 8, 8, 112, 112);
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;

  return map;
}

function crearTexturaMaderaMetal(baseHex, vetaHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = vetaHex;
  for (let y = 0; y < 256; y += 3) {
    ctx.globalAlpha = 0.15 + Math.random() * 0.25;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(y * 0.1) * 4, 170, y - Math.cos(y * 0.1) * 4, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaCuadro(titulo, subtitulo, paleta) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, paleta[0]);
  grad.addColorStop(1, paleta[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.fillStyle = paleta[2];
  ctx.beginPath();
  ctx.arc(256, 175, 95, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 336);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(40, 285, 432, 62);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 19px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(titulo, 256, 312);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '14px Segoe UI, sans-serif';
  ctx.fillText(subtitulo, 256, 335);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaPantalla(titulo, linea1, linea2, activo) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = activo ? '#0f2420' : '#1c1917';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = activo ? '#34d399' : '#57534e';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = activo ? '#34d399' : '#a8a29e';
  ctx.font = 'bold 21px Segoe UI, sans-serif';
  ctx.fillText(titulo, 28, 56);

  ctx.fillStyle = activo ? '#f5f5f4' : '#78716c';
  ctx.font = '18px Segoe UI, sans-serif';
  ctx.fillText(activo ? linea1 : 'PANTALLA INTERACTIVA EN ESPERA', 28, 114);
  ctx.fillText(activo ? linea2 : 'Haz clic para activar ficha técnica', 28, 152);

  if (activo) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 28; x < 484; x += 6) {
      const y = 208 + Math.sin(x * 0.06) * 14;
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ==========================================================================
5. ILUMINACIÓN DE MUSEO (LUZ CÁLIDA DE GALERÍA + TRAGALUZ + FOCOS DE OBRA)
   ========================================================================== */
const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x8c7f6a, 1.05);
scene.add(hemiLight);

const ambientLight = new THREE.AmbientLight(0xfff8eb, 0.35);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.5);
sunLight.position.set(12, 24, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 65;
sunLight.shadow.camera.left = -24;
sunLight.shadow.camera.right = 24;
sunLight.shadow.camera.top = 24;
sunLight.shadow.camera.bottom = -24;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

function crearLuzFocal(x, y, z, targetX, targetY, targetZ, color = 0xfff3d6, intensity = 38) {
  const spot = new THREE.SpotLight(color, intensity, 22, Math.PI / 5.5, 0.5, 1.3);
  spot.position.set(x, y, z);
  spot.target.position.set(targetX, targetY, targetZ);
  spot.castShadow = true;
  spot.shadow.mapSize.width = 1024;
  spot.shadow.mapSize.height = 1024;
  scene.add(spot);
  scene.add(spot.target);
  return spot;
}

/* ==========================================================================
6. ARQUITECTURA DE MUSEO (MÁRMOL, COLUMNAS, LETRERO PRINCIPAL Y CUADROS)
   ========================================================================== */
const texPiso = crearTexturaPisoMarmol();
const texMuro = crearTexturaMuroGaleria();
const texTecho = crearTexturaTechoCasetonado();
const texPedestal = crearTexturaMaderaMetal('#292524', '#57534e');
const texMadera = crearTexturaMaderaMetal('#6b4423', '#422814');

const matPiso = new THREE.MeshStandardMaterial({
  map: texPiso.map,
  bumpMap: texPiso.bump,
  bumpScale: 0.025,
  roughness: 0.28,
  metalness: 0.08
});

const matMuro = new THREE.MeshStandardMaterial({
  map: texMuro.map,
  bumpMap: texMuro.bump,
  bumpScale: 0.03,
  roughness: 0.82,
  metalness: 0.02
});

const matTecho = new THREE.MeshStandardMaterial({
  map: texTecho,
  roughness: 0.85,
  metalness: 0.05
});

const matPedestal = new THREE.MeshStandardMaterial({
  map: texPedestal,
  roughness: 0.35,
  metalness: 0.45
});

const matMadera = new THREE.MeshStandardMaterial({
  map: texMadera,
  roughness: 0.5,
  metalness: 0.1
});

const matMarmolBlanco = new THREE.MeshStandardMaterial({
  color: 0xf5f0e6,
  roughness: 0.35,
  metalness: 0.05
});

const matDorado = new THREE.MeshStandardMaterial({
  color: 0xd97706,
  roughness: 0.25,
  metalness: 0.85
});

// Piso de mármol principal
const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), matPiso);
floor.rotation.x = -Math.PI / 2;
floor.position.z = 1;
floor.receiveShadow = true;
scene.add(floor);

// Alfombra roja central de museo desde la entrada hasta el fondo
const carpetMat = new THREE.MeshStandardMaterial({
  color: 0x7f1d1d,
  roughness: 0.9,
  metalness: 0.02
});
const carpetBorderMat = new THREE.MeshStandardMaterial({
  color: 0xd97706,
  roughness: 0.6,
  metalness: 0.3
});
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 34), carpetMat);
carpet.rotation.x = -Math.PI / 2;
carpet.position.set(0, 0.012, 1.5);
carpet.receiveShadow = true;
scene.add(carpet);

const carpetTrim = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 34.2), carpetBorderMat);
carpetTrim.rotation.x = -Math.PI / 2;
carpetTrim.position.set(0, 0.008, 1.5);
scene.add(carpetTrim);

// Techo casetonado
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), matTecho);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.set(0, 7.6, 1);
ceiling.receiveShadow = true;
scene.add(ceiling);

// 4 Muros perimetrales de galería
function crearMuro(w, h, d, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matMuro);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

crearMuro(44, 7.6, 0.8, 0, 3.8, -18.5); // Muro fondo
crearMuro(44, 7.6, 0.8, 0, 3.8, 20.5);  // Muro frontal
crearMuro(0.8, 7.6, 40, -21.5, 3.8, 1); // Muro izquierdo
crearMuro(0.8, 7.6, 40, 21.5, 3.8, 1);  // Muro derecho

// Columnas arquitectónicas clásicas de museo
function crearColumnaMuseo(x, z) {
  const col = new THREE.Group();
  col.position.set(x, 0, z);

  const basa = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.15), matMarmolBlanco);
  basa.position.y = 0.225;
  basa.castShadow = true;
  basa.receiveShadow = true;
  col.add(basa);

  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 6.7, 24), matMarmolBlanco);
  fuste.position.y = 3.8;
  fuste.castShadow = true;
  fuste.receiveShadow = true;
  col.add(fuste);

  const capitel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.2), matMarmolBlanco);
  capitel.position.y = 7.35;
  capitel.castShadow = true;
  col.add(capitel);

  const anilloOro = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 10, 32), matDorado);
  anilloOro.rotation.x = Math.PI / 2;
  anilloOro.position.y = 7.1;
  col.add(anilloOro);

  scene.add(col);
}

[
  [-6.5, 14], [6.5, 14],
  [-6.5, 7.5], [6.5, 7.5],
  [-6.5, 0.5], [6.5, 0.5],
  [-15.5, -13.5], [15.5, -13.5]
].forEach(([x, z]) => crearColumnaMuseo(x, z));

// Cuadros enmarcados en los muros laterales
const interactiveObjects = [];
const animatedItems = [];

function crearCuadroMuseo(x, y, z, rotY, titulo, subtitulo, paleta) {
  const cuadroGroup = new THREE.Group();
  cuadroGroup.position.set(x, y, z);
  cuadroGroup.rotation.y = rotY;

  const marco = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 0.14), matDorado);
  marco.castShadow = true;
  cuadroGroup.add(marco);

  const lienzo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.05, 2.15),
    new THREE.MeshStandardMaterial({
      map: crearTexturaCuadro(titulo, subtitulo, paleta),
      roughness: 0.4
    })
  );
  lienzo.position.z = 0.08;
  lienzo.userData = {
    interactive: true,
    hint: `Clic para inspeccionar lámina: ${titulo}`,
    tag: 'Galería Académica ISC',
    title: titulo,
    desc: `${subtitulo}. Lámina informativa exhibida en los muros del ${FICHA_TECNICA.nombreMuseo}.`,
    meta: 'Ingeniería en Sistemas Computacionales • Sala Principal'
  };
  interactiveObjects.push(lienzo);
  cuadroGroup.add(lienzo);

  scene.add(cuadroGroup);
}

crearCuadroMuseo(-21.0, 3.5, 11, Math.PI / 2, 'ARQUITECTURA DE SOFTWARE', 'Frontend, Backend y Bases de Datos', ['#1e3a8a', '#0f172a', '#38bdf8']);
crearCuadroMuseo(-21.0, 3.5, -5, Math.PI / 2, 'SISTEMAS EMBEBIDOS E IoT', 'ESP32, Arduino, micro:bit y sensores', ['#064e3b', '#022c22', '#34d399']);
crearCuadroMuseo(21.0, 3.5, 11, -Math.PI / 2, 'INFRAESTRUCTURA CLOUD', 'Redes, servidores y alta disponibilidad', ['#78350f', '#451a03', '#fbbf24']);
crearCuadroMuseo(21.0, 3.5, -5, -Math.PI / 2, 'CIBERSEGURIDAD Y DATOS', 'Cifrado, protocolos y protección activa', ['#4c1d95', '#1e1b4b', '#c084fc']);

// Vigas estructurales y tragaluces de museo en el techo
const matLuzTecho = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xfffbeb,
  emissiveIntensity: 1.8,
  roughness: 0.2
});

for (let z = -12; z <= 14; z += 6.5) {
  const viga = new THREE.Mesh(new THREE.BoxGeometry(42.5, 0.4, 0.5), matMarmolBlanco);
  viga.position.set(0, 7.4, z);
  viga.castShadow = true;
  scene.add(viga);

  [-11, 0, 11].forEach((x) => {
    const panelLed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 0.6), matLuzTecho);
    panelLed.position.set(x, 7.52, z + 3.2);
    scene.add(panelLed);
  });
}

[
  [-11, 6.9, 12],
  [11, 6.9, 12],
  [0, 6.9, 11],
  [-11, 6.9, -2],
  [0, 6.9, -6],
  [11, 6.9, -2]
].forEach(([x, y, z]) => {
  const ceilingLight = new THREE.PointLight(0xfffbeb, 12, 22, 1.4);
  ceilingLight.position.set(x, y, z);
  scene.add(ceilingLight);
});

// Arco divisor entre el vestíbulo de entrada y la sala de exhibiciones
crearMuro(17, 7.6, 0.6, -13, 3.8, 4);
crearMuro(17, 7.6, 0.6, 13, 3.8, 4);
crearMuro(9, 3.3, 0.6, 0, 5.95, 4);

// LETRERO PRINCIPAL DEL MUSEO ENCIMA DE LAS PUERTAS DE CRISTAL
const letreroGroup = new THREE.Group();
letreroGroup.position.set(0, 5.75, 4.35);

const marcoLetrero = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.05, 0.16), matDorado);
marcoLetrero.castShadow = true;
letreroGroup.add(marcoLetrero);

const placaLetrero = new THREE.Mesh(
  new THREE.PlaneGeometry(7.32, 1.8),
  new THREE.MeshStandardMaterial({
    map: crearTexturaLetreroMuseo(),
    roughness: 0.3,
    metalness: 0.15
  })
);
placaLetrero.position.z = 0.09;
placaLetrero.userData = {
  interactive: true,
  hint: 'Clic para ver información del Museo',
  tag: 'Identidad del Recinto',
  title: FICHA_TECNICA.nombreMuseo,
  desc: `${FICHA_TECNICA.subtituloMuseo}. Espacio virtual diseñado por ${FICHA_TECNICA.alumno} para la carrera de ${FICHA_TECNICA.carrera}.`,
  meta: `Docente: ${FICHA_TECNICA.docente} • Grupo ${FICHA_TECNICA.semestreGrupo}`
};
interactiveObjects.push(placaLetrero);
letreroGroup.add(placaLetrero);
scene.add(letreroGroup);

// Puertas corredizas de cristal
const doorMat = new THREE.MeshStandardMaterial({
  color: 0x93c5fd,
  roughness: 0.15,
  metalness: 0.2,
  transparent: true,
  opacity: 0.45
});

const doorLeft = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.3, 0.18), doorMat);
doorLeft.position.set(-1.15, 2.15, 4);
scene.add(doorLeft);

const doorRight = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.3, 0.18), doorMat);
doorRight.position.set(1.15, 2.15, 4);
scene.add(doorRight);

const doorState = { open: false, progress: 0 };
const doorInfo = {
  tag: 'Acceso a Sala Principal',
  title: 'Puertas de Cristal del Museo',
  desc: 'Acceso automatizado hacia los tres laboratorios de exhibición. Haz clic para abrir o cerrar las puertas de cristal.',
  meta: 'Interacción: Clic directo (Raycaster) • Animación suave',
  onInteract: () => {
    doorState.open = !doorState.open;
  }
};
doorLeft.userData = { interactive: true, hint: 'Clic para abrir/cerrar puertas de cristal', ...doorInfo };
doorRight.userData = { interactive: true, hint: 'Clic para abrir/cerrar puertas de cristal', ...doorInfo };
interactiveObjects.push(doorLeft, doorRight);

/* ==========================================================================
7. TÓTEM / ATRIL DE ENTRADA CON FICHA TÉCNICA COMPLETA Y LOGOS
   ========================================================================== */
function crearTexturaTotem() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function dibujar(imgInst = null, imgCarr = null) {
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#141e1b');
    grad.addColorStop(1, '#1e2923');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 1024);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, 720, 976);

    if (imgInst) {
      ctx.drawImage(imgInst, 56, 56, 140, 140);
    } else {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(126, 126, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOGO', 126, 118);
      ctx.font = 'bold 16px Segoe UI, sans-serif';
      ctx.fillText('INSTITUCIÓN', 126, 144);
    }

    if (imgCarr) {
      ctx.drawImage(imgCarr, 572, 56, 140, 140);
    } else {
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.roundRect(580, 64, 124, 124, 20);
      ctx.fill();
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(FICHA_TECNICA.siglasCarrera, 642, 125);
      ctx.font = '15px Segoe UI, sans-serif';
      ctx.fillText('CARRERA', 642, 154);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillText('FICHA TÉCNICA', 384, 260);

    ctx.fillStyle = '#d6d3d1';
    ctx.font = '22px Segoe UI, sans-serif';
    ctx.fillText(FICHA_TECNICA.institucion, 384, 298);

    ctx.fillStyle = '#d97706';
    ctx.fillRect(80, 326, 608, 3);

    const campos = [
      ['ALUMNO:', FICHA_TECNICA.alumno],
      ['ASIGNATURA:', FICHA_TECNICA.asignatura],
      ['CARRERA:', FICHA_TECNICA.carrera],
      ['SEMESTRE Y GRUPO:', FICHA_TECNICA.semestreGrupo],
      ['DOCENTE:', FICHA_TECNICA.docente]
    ];

    ctx.textAlign = 'left';
    let y = 390;
    campos.forEach(([etiqueta, valor]) => {
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px Segoe UI, sans-serif';
      ctx.fillText(etiqueta, 70, y);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '26px Segoe UI, sans-serif';
      ctx.fillText(valor, 70, y + 36);
      y += 110;
    });

    tex.needsUpdate = true;
  }

  dibujar();

  let imgInst = null;
  let imgCarr = null;
  const cargarImagen = (url, onLoad) => {
    if (!url) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => onLoad(img);
    img.src = url;
  };
  cargarImagen(FICHA_TECNICA.logoInstitucionUrl, (img) => {
    imgInst = img;
    dibujar(imgInst, imgCarr);
  });
  cargarImagen(FICHA_TECNICA.logoCarreraUrl, (img) => {
    imgCarr = img;
    dibujar(imgInst, imgCarr);
  });

  return tex;
}

const totemGroup = new THREE.Group();
totemGroup.position.set(-4.6, 0, 10.5);
totemGroup.rotation.y = 0.35;

const totemBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 1.1), matMarmolBlanco);
totemBase.position.y = 0.175;
totemBase.castShadow = true;
totemBase.receiveShadow = true;
totemGroup.add(totemBase);

const totemBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.28), matMadera);
totemBody.position.y = 1.95;
totemBody.castShadow = true;
totemBody.receiveShadow = true;
totemGroup.add(totemBody);

const totemPlaca = new THREE.Mesh(
  new THREE.PlaneGeometry(2.02, 2.75),
  new THREE.MeshStandardMaterial({
    map: crearTexturaTotem(),
    roughness: 0.3,
    metalness: 0.1
  })
);
totemPlaca.position.set(0, 1.98, 0.15);
totemPlaca.userData = {
  interactive: true,
  hint: 'Clic para inspeccionar Ficha Técnica',
  tag: 'Vestíbulo • Identificación',
  title: 'Ficha Técnica de la Exposición',
  desc: `Alumno: ${FICHA_TECNICA.alumno} | Carrera: ${FICHA_TECNICA.carrera} | Docente: ${FICHA_TECNICA.docente}.`,
  meta: `${FICHA_TECNICA.asignatura} • Semestre y Grupo: ${FICHA_TECNICA.semestreGrupo}`
};
interactiveObjects.push(totemPlaca);
totemGroup.add(totemPlaca);
scene.add(totemGroup);

crearLuzFocal(-3.8, 6.2, 12.8, -4.6, 2.0, 10.5, 0xfff3d6, 35);

/* ==========================================================================
8. LAS 3 ESTACIONES DE SISTEMAS COMPUTACIONALES (PEDESTALES + MODELOS .GLB)
   ========================================================================== */
const gltfLoader = new GLTFLoader();

function crearBaseEstacion(x, z, colorAcento, tituloPantalla, linea1, linea2, descTarjeta) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Tarima circular de mármol
  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.22, 48), matMarmolBlanco);
  tarima.position.y = 0.11;
  tarima.receiveShadow = true;
  tarima.castShadow = true;
  group.add(tarima);

  const anillo = new THREE.Mesh(
    new THREE.TorusGeometry(4.22, 0.045, 12, 48),
    new THREE.MeshStandardMaterial({
      color: colorAcento,
      emissive: colorAcento,
      emissiveIntensity: 0.6,
      roughness: 0.25,
      metalness: 0.7
    })
  );
  anillo.rotation.x = Math.PI / 2;
  anillo.position.y = 0.23;
  group.add(anillo);

  // Postes separadores dorados de museo alrededor de la exhibición
  const numPostes = 8;
  const radioPostes = 3.85;
  const matCordon = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.8 });

  for (let i = 0; i < numPostes; i++) {
    const ang = (i / numPostes) * Math.PI * 2;
    const px = Math.cos(ang) * radioPostes;
    const pz = Math.sin(ang) * radioPostes;

    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 12), matDorado);
    poste.position.set(px, 0.64, pz);
    poste.castShadow = true;
    group.add(poste);

    const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), matDorado);
    esfera.position.set(px, 1.08, pz);
    group.add(esfera);

    if (i !== 1) {
      const nextAng = ((i + 1) / numPostes) * Math.PI * 2;
      const nx = Math.cos(nextAng) * radioPostes;
      const nz = Math.sin(nextAng) * radioPostes;
      const midX = (px + nx) / 2;
      const midZ = (pz + nz) / 2;
      const dist = Math.hypot(nx - px, nz - pz);

      const cordon = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dist, 8), matCordon);
      cordon.position.set(midX, 0.92, midZ);
      cordon.rotation.y = -Math.atan2(nz - pz, nx - px);
      cordon.rotation.z = Math.PI / 2;
      group.add(cordon);
    }
  }

  // Pedestal central de museo
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 1.8), matMarmolBlanco);
  pedestal.position.y = 0.8;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  const molduraPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 1.92), matDorado);
  molduraPedestal.position.y = 1.38;
  group.add(molduraPedestal);

  // Atril con pantalla interactiva
  const soporte = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 16), matDorado);
  soporte.position.set(2.4, 0.88, 1.7);
  soporte.castShadow = true;
  group.add(soporte);

  let pantallaActiva = false;
  const screenMat = new THREE.MeshStandardMaterial({
    map: crearTexturaPantalla(tituloPantalla, linea1, linea2, false),
    roughness: 0.25,
    metalness: 0.1,
    emissive: new THREE.Color(0x064e3b),
    emissiveIntensity: 0.15
  });

  const pantalla = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.92, 0.08), screenMat);
  pantalla.position.set(2.4, 1.75, 1.7);
  pantalla.rotation.y = -0.45;
  pantalla.rotation.x = -0.18;
  pantalla.castShadow = true;
  pantalla.userData = {
    interactive: true,
    hint: `Clic para activar pantalla de ${tituloPantalla}`,
    tag: 'Pantalla Interactiva • ISC',
    title: tituloPantalla,
    desc: descTarjeta,
    meta: 'Haz clic nuevamente sobre la pantalla para alternar la visualización.',
    onInteract: () => {
      pantallaActiva = !pantallaActiva;
      screenMat.map = crearTexturaPantalla(tituloPantalla, linea1, linea2, pantallaActiva);
      screenMat.emissiveIntensity = pantallaActiva ? 0.55 : 0.15;
      screenMat.needsUpdate = true;
    }
  };
  interactiveObjects.push(pantalla);
  group.add(pantalla);

  scene.add(group);
  return group;
}

function cargarModeloExterno({ url, parent, pos, scale, fallbackFn, metaInfo }) {
  const holder = new THREE.Group();
  holder.position.copy(pos);
  parent.add(holder);

  const registrarInteraccion = (raiz) => {
    raiz.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData = { interactive: true, ...metaInfo };
        interactiveObjects.push(child);
      }
    });
  };

  gltfLoader.load(
    url,
    (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(scale);
      holder.add(model);
      registrarInteraccion(model);
    },
    undefined,
    () => {
      const fallback = fallbackFn();
      holder.add(fallback);
      registrarInteraccion(fallback);
    }
  );

  return holder;
}

// --- ESTACIÓN 1: LABORATORIO DE INGENIERÍA DE SOFTWARE Y DESARROLLO WEB/MÓVIL ---
const est1 = crearBaseEstacion(
  -11,
  -6,
  0x0284c7,
  '1. INGENIERÍA DE SOFTWARE',
  'Apps Web, Móviles y Videojuegos 3D',
  'Stack: Frontend, Backend y Bases de Datos',
  'Exhibición de aplicaciones web, sistemas móviles y entornos inmersivos/videojuegos desarrollados con tecnologías Frontend, Backend y Bases de Datos.'
);
crearLuzFocal(-11, 6.8, -4.5, -11, 2.2, -6, 0xfff3d6, 42);

const modelo1 = cargarModeloExterno({
  url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
  parent: est1,
  pos: new THREE.Vector3(0, 2.55, 0),
  scale: 1.05,
  fallbackFn: () => new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), matPedestal),
  metaInfo: {
    hint: 'Clic para ver ficha: Visor RV y Videojuegos 3D',
    tag: 'Estación 1 • Ingeniería de Software',
    title: 'Simulador Inmersivo y Gráficos 3D',
    desc: 'Prototipo de interfaz de realidad virtual y videojuegos desarrollado mediante motores gráficos, programación Frontend/Backend y gestión de Bases de Datos.',
    meta: 'Tecnologías: WebGL, Three.js, APIs REST y SQL/NoSQL'
  }
});

const satelite = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.22),
  new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, roughness: 0.2, metalness: 0.8 })
);
est1.add(satelite);

animatedItems.push((t) => {
  modelo1.position.y = 2.55 + Math.sin(t * 1.8) * 0.16;
  modelo1.rotation.y = t * 0.55;
  satelite.position.set(Math.cos(t * 1.4) * 1.9, 2.5 + Math.sin(t * 2.8) * 0.3, Math.sin(t * 1.4) * 1.9);
  satelite.rotation.x = t * 1.5;
});

// --- ESTACIÓN 2: TALLER DE IoT, ROBÓTICA Y SISTEMAS EMBEBIDOS ---
const est2 = crearBaseEstacion(
  0,
  -11,
  0xd97706,
  '2. TALLER DE IoT Y ROBÓTICA',
  'Telemetría, Sensores y Riego Automatizado',
  'Placas: ESP32, Arduino y micro:bit',
  'Maqueta de sistemas embebidos y estaciones agroclimáticas conectadas mediante microcontroladores ESP32, Arduino y micro:bit para adquisición de datos en tiempo real.'
);
crearLuzFocal(0, 6.8, -9.2, 0, 2.2, -11, 0xfff3d6, 42);

const modelo2 = cargarModeloExterno({
  url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BoomBox/glTF-Binary/BoomBox.glb',
  parent: est2,
  pos: new THREE.Vector3(0, 2.35, 0),
  scale: 68,
  fallbackFn: () => new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.6), matPedestal),
  metaInfo: {
    hint: 'Clic para ver ficha: Módulo de Telemetría IoT',
    tag: 'Estación 2 • IoT y Sistemas Embebidos',
    title: 'Unidad Central de Telemetría y Control',
    desc: 'Prototipo de hardware embebido con procesamiento de señales y comunicación inalámbrica basado en arquitecturas ESP32, Arduino y micro:bit.',
    meta: 'Aplicaciones: Estaciones agroclimáticas, riego y robótica'
  }
});

const aroGiro = new THREE.Mesh(
  new THREE.TorusGeometry(1.55, 0.035, 12, 48),
  matDorado
);
aroGiro.position.y = 2.4;
est2.add(aroGiro);

animatedItems.push((t) => {
  modelo2.position.y = 2.35 + Math.sin(t * 2.1 + 1) * 0.14;
  modelo2.rotation.y = Math.sin(t * 0.7) * 0.6;
  aroGiro.rotation.x = t * 0.8;
  aroGiro.rotation.y = t * 0.5;
});

// --- ESTACIÓN 3: CENTRO DE DATOS Y CIBERSEGURIDAD ---
const est3 = crearBaseEstacion(
  11,
  -6,
  0x059669,
  '3. DATOS Y CIBERSEGURIDAD',
  'Infraestructura de Red y Servicios Cloud',
  'Protocolos de Cifrado y Protección Activa',
  'Visualización interactiva del funcionamiento de la infraestructura de red, servidores en la nube (Cloud Computing) y mecanismos de ciberseguridad.'
);
crearLuzFocal(11, 6.8, -4.5, 11, 2.2, -6, 0xfff3d6, 42);

const modelo3 = cargarModeloExterno({
  url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Lantern/glTF-Binary/Lantern.glb',
  parent: est3,
  pos: new THREE.Vector3(0, 1.5, 0),
  scale: 0.095,
  fallbackFn: () => new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.5, 12), matPedestal),
  metaInfo: {
    hint: 'Clic para ver ficha: Nodo de Red y Cifrado',
    tag: 'Estación 3 • Centro de Datos y Ciberseguridad',
    title: 'Baliza de Monitoreo y Seguridad en la Nube',
    desc: 'Representación física de un nodo de inspección de tráfico de red encargado de validar certificados digitales, cifrado de paquetes y disponibilidad en la nube.',
    meta: 'Infraestructura: Firewalls, VPN, TLS/SSL y Cloud'
  }
});

animatedItems.push((t) => {
  modelo3.rotation.y = t * 0.45;
});

/* ==========================================================================
9. NAVEGACIÓN DUAL: EXPLORACIÓN LIBRE + RECORRIDO GUIADO + BARRA INFERIOR
   ========================================================================== */
const keys = {};
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let yaw = 0;
let pitch = -0.05;
const velocity = new THREE.Vector3();

let navMode = 'free';
let tourTime = 0;

const WAYPOINTS = {
  totem: { pos: new THREE.Vector3(-2.6, 2.2, 14.5), look: new THREE.Vector3(-4.6, 2.0, 10.5) },
  estacion1: { pos: new THREE.Vector3(-6.2, 2.5, -0.5), look: new THREE.Vector3(-11, 2.3, -6) },
  estacion2: { pos: new THREE.Vector3(0, 2.6, -4.5), look: new THREE.Vector3(0, 2.2, -11) },
  estacion3: { pos: new THREE.Vector3(6.2, 2.5, -0.5), look: new THREE.Vector3(11, 2.2, -6) }
};

const tourPosCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 2.3, 15.5),
    new THREE.Vector3(-2.2, 2.2, 13.5),
    new THREE.Vector3(0, 2.3, 7.0),
    new THREE.Vector3(-5.8, 2.5, 0.2),
    new THREE.Vector3(-4.5, 2.6, -4.5),
    new THREE.Vector3(0, 2.6, -4.2),
    new THREE.Vector3(5.8, 2.5, 0.2),
    new THREE.Vector3(2.5, 2.3, 9.0)
  ],
  true
);

const tourLookCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-4.6, 2.0, 10.5),
    new THREE.Vector3(-4.6, 2.0, 10.5),
    new THREE.Vector3(0, 2.1, 4.0),
    new THREE.Vector3(-11, 2.3, -6),
    new THREE.Vector3(-11, 2.3, -6),
    new THREE.Vector3(0, 2.2, -11),
    new THREE.Vector3(11, 2.2, -6),
    new THREE.Vector3(0, 2.2, 4)
  ],
  true
);

const transitionState = {
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startLook: new THREE.Vector3(),
  endLook: new THREE.Vector3(),
  progress: 0
};

function marcarBotonEstacionActivo(clave) {
  document.querySelectorAll('.museum-btn-station').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.target === clave);
  });
}

function irAEstacion(clave) {
  const wp = WAYPOINTS[clave];
  if (!wp) return;

  marcarBotonEstacionActivo(clave);
  if (clave !== 'totem') doorState.open = true;

  transitionState.startPos.copy(camera.position);
  transitionState.endPos.copy(wp.pos);

  const currentDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  transitionState.startLook.copy(camera.position).add(currentDir.multiplyScalar(5));
  transitionState.endLook.copy(wp.look);
  transitionState.progress = 0;

  navMode = 'transition';
  actualizarBotonesModo();
}

function sincronizarAngulosDesdeCamara() {
  const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
  yaw = euler.y;
  pitch = THREE.MathUtils.clamp(euler.x, -1.1, 1.1);
}

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    if (navMode !== 'free') {
      sincronizarAngulosDesdeCamara();
      navMode = 'free';
      actualizarBotonesModo();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  prevMouse = { x: e.clientX, y: e.clientY };
  pointerDownPos = { x: e.clientX, y: e.clientY };
  container.classList.add('dragging');
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  container.classList.remove('dragging');

  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6) {
    procesarClicInteraccion(e);
  }
});

window.addEventListener('pointermove', (e) => {
  actualizarHover(e);

  if (!isDragging) return;
  if (navMode !== 'free') {
    sincronizarAngulosDesdeCamara();
    navMode = 'free';
    actualizarBotonesModo();
  }

  const dx = e.clientX - prevMouse.x;
  const dy = e.clientY - prevMouse.y;
  prevMouse = { x: e.clientX, y: e.clientY };

  yaw -= dx * 0.0045;
  pitch = THREE.MathUtils.clamp(pitch - dy * 0.0035, -1.1, 1.1);
});

/* ==========================================================================
10. INTERACCIÓN CON RAYCASTER (HOVER + CLIC + TARJETAS INFORMATIVAS)
   ========================================================================== */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

const hoverHintEl = document.getElementById('hover-hint');
const infoCardEl = document.getElementById('info-card');
const infoTagEl = document.getElementById('info-tag');
const infoTitleEl = document.getElementById('info-title');
const infoDescEl = document.getElementById('info-desc');
const infoMetaEl = document.getElementById('info-meta');

function obtenerObjetoApuntado(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, false);
  return hits.length > 0 ? hits[0].object : null;
}

function actualizarHover(event) {
  const obj = obtenerObjetoApuntado(event);
  if (obj && obj.userData.interactive) {
    container.classList.add('pointer-interactive');
    if (hoverHintEl) {
      hoverHintEl.textContent = obj.userData.hint || 'Clic para interactuar';
      hoverHintEl.classList.remove('hidden');
    }
  } else {
    container.classList.remove('pointer-interactive');
    if (hoverHintEl) hoverHintEl.classList.add('hidden');
  }
}

function procesarClicInteraccion(event) {
  const obj = obtenerObjetoApuntado(event);
  if (!obj || !obj.userData.interactive) return;

  if (typeof obj.userData.onInteract === 'function') {
    obj.userData.onInteract();
  }

  if (infoCardEl) {
    infoTagEl.textContent = obj.userData.tag || 'Información';
    infoTitleEl.textContent = obj.userData.title || 'Elemento';
    infoDescEl.textContent = obj.userData.desc || '';
    infoMetaEl.textContent = obj.userData.meta || '';
    infoCardEl.classList.remove('hidden');
  }
}

const btnCloseCard = document.getElementById('btn-close-card');
if (btnCloseCard && infoCardEl) {
  btnCloseCard.addEventListener('click', () => {
    infoCardEl.classList.add('hidden');
  });
}

/* ==========================================================================
11. CONTROLES DE LA INTERFAZ (HUD)
   ========================================================================== */
const btnFree = document.getElementById('btn-free');
const btnTour = document.getElementById('btn-tour');
const museumBtnTour = document.getElementById('museum-btn-tour');

function actualizarBotonesModo() {
  if (btnFree) btnFree.classList.toggle('active', navMode === 'free');
  if (btnTour) btnTour.classList.toggle('active', navMode === 'tour');
  if (museumBtnTour) museumBtnTour.classList.toggle('active', navMode === 'tour');
}

function alternarRecorridoGuiado() {
  navMode = navMode === 'tour' ? 'free' : 'tour';
  if (navMode === 'tour') doorState.open = true;
  else sincronizarAngulosDesdeCamara();
  actualizarBotonesModo();
}

if (btnFree) {
  btnFree.addEventListener('click', () => {
    sincronizarAngulosDesdeCamara();
    navMode = 'free';
    actualizarBotonesModo();
  });
}

if (btnTour) btnTour.addEventListener('click', alternarRecorridoGuiado);
if (museumBtnTour) museumBtnTour.addEventListener('click', alternarRecorridoGuiado);

document.querySelectorAll('.museum-btn-station').forEach((btn) => {
  btn.addEventListener('click', () => irAEstacion(btn.dataset.target));
});

/* ==========================================================================
12. BUCLE PRINCIPAL DE ANIMACIÓN Y RESPONSIVIDAD
   ========================================================================== */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  animatedItems.forEach((fn) => fn(elapsed));

  const targetOpen = doorState.open ? 1 : 0;
  doorState.progress = THREE.MathUtils.lerp(doorState.progress, targetOpen, delta * 4);
  doorLeft.position.x = -1.15 - doorState.progress * 2.2;
  doorRight.position.x = 1.15 + doorState.progress * 2.2;

  if (navMode === 'free') {
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    const speed = 7 * delta;
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);

    velocity.set(0, 0, 0);
    if (keys['KeyW'] || keys['ArrowUp']) velocity.add(forward);
    if (keys['KeyS'] || keys['ArrowDown']) velocity.sub(forward);
    if (keys['KeyD'] || keys['ArrowRight']) velocity.add(right);
    if (keys['KeyA'] || keys['ArrowLeft']) velocity.sub(right);

    if (velocity.lengthSq() > 0) {
      velocity.normalize().multiplyScalar(speed);
      camera.position.add(velocity);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -20, 20);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -17, 19);
    }
  } else if (navMode === 'tour') {
    tourTime = (tourTime + delta * 0.035) % 1;
    camera.position.copy(tourPosCurve.getPointAt(tourTime));
    camera.lookAt(tourLookCurve.getPointAt(tourTime));

    if (tourTime < 0.25 || tourTime > 0.88) marcarBotonEstacionActivo('totem');
    else if (tourTime < 0.52) marcarBotonEstacionActivo('estacion1');
    else if (tourTime < 0.7) marcarBotonEstacionActivo('estacion2');
    else marcarBotonEstacionActivo('estacion3');
  } else if (navMode === 'transition') {
    transitionState.progress = Math.min(transitionState.progress + delta * 1.4, 1);
    const t = 1 - Math.pow(1 - transitionState.progress, 3);
    camera.position.lerpVectors(transitionState.startPos, transitionState.endPos, t);
    const lookTarget = new THREE.Vector3().lerpVectors(transitionState.startLook, transitionState.endLook, t);
    camera.lookAt(lookTarget);
    if (transitionState.progress >= 1) {
      sincronizarAngulosDesdeCamara();
      navMode = 'free';
      actualizarBotonesModo();
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
