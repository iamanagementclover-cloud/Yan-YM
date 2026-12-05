import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

// ---- Site configuration ------------------------------------------------------
// Written by tools/build_site.py. `shapes` holds ONE silhouette in the normal case:
// it decomposes into fragments then recomposes into itself, and stays the same object
// for the whole scroll. Give two silhouettes instead and the scroll morphs from the
// first into the second (legacy behaviour). Any SVG with one outer contour (plus
// optional holes or separate solids) works — from tools/make_shape.py, hand-authored,
// or a real logo. `palette` colours the five chapters of the background, from the hero
// to the contact section.
const SITE = {
    shapes: ['./assets/shapes/ya.svg'],
    palette: ['#f2b632', '#1f5fbf', '#ff9a2e', '#c9ced6', '#8a5a12'],
    fragments: 5
};

const SINGLE_SHAPE = SITE.shapes.length === 1;

const shapeSources = await Promise.all(SITE.shapes.map(async (path) => {
    const response = await fetch(new URL(path, document.baseURI), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load ${path}`);
    return response.text();
}));

// One shape means the morph targets the silhouette itself: the fragments fly apart and
// come back to exactly where they left. Using the same source on both ends keeps the
// rest of the engine untouched — the correspondence it builds is simply the identity.
// (build_monofichier.py replaces the block above with a literal of the same length, so
// the two ends are derived here rather than by fetching the file twice.)
const openingSource = shapeSources[0];
const finalSource = SINGLE_SHAPE ? shapeSources[0] : shapeSources[1];

// ---- Tunables ---------------------------------------------------------------
// The YA monogram: one extruded metal piece per <path> of the SVG (data-metal="gold|silver").
// The pieces drift apart along the scroll and come back together, like the logo assembling.
const LOGO_WIDTH = 3.7;                               // monogram width, world units
const LOGO_DEPTH = 0.30;
const LOGO_BEVEL = { size: 0.016, thickness: 0.03 };  // kept inside the outline (bevelOffset)
const FRONT_PIECES = { 'y-bras': 0.05, 'arc': 0.08 };   // layering of the logo: arm and swoosh in front

const canvas = document.querySelector('#webgl');
let scene, camera, renderer;
let modelPivot;    // pivot group for perfect center-rotation
const logoPieces = [];
const clock = new THREE.Clock();
let currentScroll = 0;   // smoothed accumulated scroll for lerping
let currentContact = 0, targetContact = 0;   // 0..1 progress into the contact chapter
const stageElement = document.querySelector('.scroll-stage');
const contactSection = document.querySelector('#contact');
const contactCardElement = document.querySelector('.contact-card');
let glassCard;                 // liquid-glass slab pinned behind the contact card
let cardGlass;                 // its smoked, frosted material
const CARD_DISTANCE = 6.0;     // camera-space depth of the slab's front face
const CARD_RIM_PX = 16, CARD_RADIUS_PX = 30, CARD_DEPTH = 0.08, CARD_RIM_DEPTH = 0.06;

let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // sections/chapters : mouvement réduit
let lastMouseAt = 0;

let cursorX = window.innerWidth / 2,  cursorY = window.innerHeight / 2;
let outerCursorX = window.innerWidth / 2, outerCursorY = window.innerHeight / 2;

let bgMaterial, bgMesh;
const paletteUniforms = Object.fromEntries(SITE.palette.map((hex, index) =>
    [`uC${index}`, { value: new THREE.Color(hex) }]));
// Opening chapter: the glass looks through this aqua lightbox (linear values, before tone mapping).
const AQUA = { deep: [0.010, 0.060, 0.200], mid: [0.030, 0.210, 0.470], pale: [0.200, 0.560, 0.780],
               cyan: [0.000, 0.600, 0.850], facets: 0.60, lines: 1.0, iridescence: 0.12 };
const shaderUniforms = {
    ...paletteUniforms,
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uVelocity: { value: 0 },
    uLight: { value: 0 },   // 1 = light page background (set per pass, see createBackgroundShader)
    uGlassPass: { value: 0 },   // 1 while the glass refraction (transmission) pass is drawn
    uAquaDeep: { value: new THREE.Vector3(...AQUA.deep) },
    uAquaMid: { value: new THREE.Vector3(...AQUA.mid) },
    uAquaPale: { value: new THREE.Vector3(...AQUA.pale) },
    uAquaCyan: { value: new THREE.Vector3(...AQUA.cyan) },
    uAquaFacets: { value: AQUA.facets },
    uAquaLines: { value: AQUA.lines }
};
let logoGlass = null;   // no glass object any more: the monogram is metal (see METALS)
// Theme: 1 = light, 0 = dark. Only the page background follows it: the glass object keeps
// its original look because its refraction pass always sees the dark stage.
let themeLight = document.documentElement.getAttribute('data-theme') === 'dark' ? 0 : 1;
let lightTarget = themeLight;
window.addEventListener('yan:theme', (event) => { lightTarget = event.detail === 'dark' ? 0 : 1; });

let sparkParticles;
const sparkCount = 450;
const sparkData = [];

const sizes = { width: window.innerWidth, height: window.innerHeight };

const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
const cross2 = (a, b) => a.x * b.y - a.y * b.x;
const lerp = THREE.MathUtils.lerp;


function createSparkTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16; canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
    gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 16);
    return new THREE.CanvasTexture(canvas);
}

function createSparks() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(sparkCount * 3);
    const colors = new Float32Array(sparkCount * 3);

    for (let i = 0; i < sparkCount; i++) {
        const x = (Math.random() - 0.5) * 6.5;
        const y = (Math.random() - 0.5) * 5.0 - 0.5;
        const z = (Math.random() - 0.5) * 6.5;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        if (Math.random() < 0.6) {
            // warm white dust
            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.92 + Math.random() * 0.08;
            colors[i * 3 + 2] = 0.78 + Math.random() * 0.12;
        } else {
            // gold flecks (matches the monogram)
            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.70 + Math.random() * 0.12;
            colors[i * 3 + 2] = 0.22 + Math.random() * 0.12;
        }

        sparkData.push({
            speedX: (Math.random() - 0.5) * 0.4,
            speedY: 0.15 + Math.random() * 0.3,
            speedZ: (Math.random() - 0.5) * 0.4,
            swaySpeed: 0.5 + Math.random() * 1.5,
            swayRadius: 0.05 + Math.random() * 0.15,
            phase: Math.random() * Math.PI * 2
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.025,
        vertexColors: true,
        transparent: true,
        opacity: 0.40,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        map: createSparkTexture()
    });

    sparkParticles = new THREE.Points(geometry, material);
    scene.add(sparkParticles);
}

// Procedural studio environment: long softboxes produce clear, spectral reflections.
// It lights the glass without replacing the scrolling background.
function createGlassEnvironment() {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color('#1c1610');
    const panels = [
        [2.8, 8, -4, 2, 3, '#fff8ec', 2.8],
        [0.65, 7, 3, 1, 2, '#ffe7b8', 4.2],
        [5, 0.7, 0, 5, -1, '#ffffff', 3.6],
        [0.5, 6, -2, 0, -4, '#ffcf70', 3.0],
        [1.0, 5, 3, -1, -3, '#ffd9a0', 2.4],
        [4, 0.35, 0, -3, 3, '#cfdcff', 2.6],
        [0.16, 5, -3, 0, 2, '#ffffff', 5.0],
        [0.35, 4, 4, 0, -2, '#ff9a2e', 2.2],
        // Broad warm softbox in front: polished faces facing the visitor read as gold, not black.
        [7, 5, 0, 1.5, 6, '#ffe9c2', 1.15],
        [3, 3, -3, -2, 5, '#ffffff', 0.9]
    ];
    for (const [w, h, x, y, z, color, intensity] of panels) {
        const panel = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({
                color: new THREE.Color(color).multiplyScalar(intensity),
                side: THREE.DoubleSide
            })
        );
        panel.position.set(x, y, z);
        panel.lookAt(0, 0, 0);
        studio.add(panel);
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, 0.025, 0.1, 100);
    scene.environment = environment.texture;
    studio.traverse(object => {
        if (object.isMesh) {
            object.geometry.dispose();
            object.material.dispose();
        }
    });
    pmrem.dispose();
}

function createGlassMaterial() {
    const glass = new THREE.MeshPhysicalMaterial({
        color: '#fafcff',
        metalness: 0.0,
        roughness: 0.025,
        transmission: 1.0,
        thickness: 0.48,
        ior: 1.46,
        attenuationColor: new THREE.Color('#edf7ff'),
        attenuationDistance: 8.0,
        clearcoat: 0.65,
        clearcoatRoughness: 0.018,
        iridescence: 0.60,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [100, 420],
        envMapIntensity: 1.10,
        side: THREE.DoubleSide
    });
    // r160 has no built-in dispersion parameter. Split only the object's
    // transmitted light into three slightly different refractive indices.
    glass.onBeforeCompile = shader => {
        shader.uniforms.uChromaticSpread = { value: 0.018 };
        shader.fragmentShader = 'uniform float uChromaticSpread;\n' + shader.fragmentShader;
        const transmission = THREE.ShaderChunk.transmission_fragment.replace(
            /vec4 transmitted = getIBLVolumeRefraction\([\s\S]*?\);/,
            `// Keep the front faces clear, with spectral accents on grazing edges.
            float chromaticSpread = uChromaticSpread * mix(0.35, 1.0,
                smoothstep(0.15, 0.85, 1.0 - abs(dot(n, v))));
            vec4 transmitted = getIBLVolumeRefraction(
                n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
                pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
                material.attenuationColor, material.attenuationDistance );
            vec4 transmittedRed = getIBLVolumeRefraction(
                n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
                pos, modelMatrix, viewMatrix, projectionMatrix, material.ior - chromaticSpread, material.thickness,
                material.attenuationColor, material.attenuationDistance );
            vec4 transmittedBlue = getIBLVolumeRefraction(
                n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
                pos, modelMatrix, viewMatrix, projectionMatrix, material.ior + chromaticSpread, material.thickness,
                material.attenuationColor, material.attenuationDistance );
            transmitted = vec4(transmittedRed.r, transmitted.g, transmittedBlue.b,
                (transmittedRed.a + transmitted.a + transmittedBlue.a) / 3.0);`
        );
        shader.fragmentShader = shader.fragmentShader.replace('#include <transmission_fragment>', transmission);
    };
    glass.customProgramCacheKey = () => 'apple-clear-glass-edge-dispersion-v1';
    return glass;
}

// ---- 2D contour helpers ------------------------------------------------------

// Remove near-duplicate and collinear vertices, force counter-clockwise order.
function cleanContour(points, epsilon = 1e-4) {
    const contour = [];
    for (const p of points) {
        if (!contour.length || contour[contour.length - 1].distanceTo(p) > epsilon) contour.push(p.clone());
    }
    while (contour.length > 1 && contour[0].distanceTo(contour[contour.length - 1]) <= epsilon) contour.pop();
    const result = contour.filter((p, i) => {
        const prev = contour[(i - 1 + contour.length) % contour.length];
        const next = contour[(i + 1) % contour.length];
        return Math.abs(cross2(p.clone().sub(prev), next.clone().sub(p))) > 1e-7;
    });
    if (THREE.ShapeUtils.isClockWise(result)) result.reverse();
    return result;
}

// Local contour around the bounding-box centre, plus that centre as a home position.
function recentre(points) {
    const centre = new THREE.Box2().setFromPoints(points).getCenter(V2());
    return {
        contour: points.map(p => p.clone().sub(centre)),
        home: new THREE.Vector3(centre.x, centre.y, 0)
    };
}

function makePrism(points, depth, bevelSize, bevelThickness) {
    const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), {
        depth, steps: 1, bevelEnabled: true, bevelSize, bevelThickness,
        bevelOffset: -bevelSize, bevelSegments: 4, curveSegments: 24
    });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
}

// ---- The YA monogram in gold and silver -----------------------------------------
// Polished metals: the studio environment does the work, clearcoat adds the lacquer line.
const METALS = {
    gold: () => new THREE.MeshPhysicalMaterial({
        color: '#f6c34a', metalness: 1.0, roughness: 0.17,
        clearcoat: 0.6, clearcoatRoughness: 0.06, envMapIntensity: 1.45
    }),
    silver: () => new THREE.MeshPhysicalMaterial({
        color: '#e4e8ee', metalness: 1.0, roughness: 0.13,
        clearcoat: 0.6, clearcoatRoughness: 0.05, envMapIntensity: 1.30
    })
};

function createGlassLogo() {
    createGlassEnvironment();
    modelPivot = new THREE.Group();
    modelPivot.position.y = -0.3;
    scene.add(modelPivot);

    const logo = new THREE.Group();
    logo.rotation.set(-0.06, 0.22, -0.03);
    modelPivot.add(logo);

    const materials = { gold: METALS.gold(), silver: METALS.silver() };
    const parts = new SVGLoader().parse(openingSource).paths.map((path, index) => {
        const node = path.userData && path.userData.node;
        return {
            name: (node && node.getAttribute('id')) || `piece-${index}`,
            metal: (node && node.getAttribute('data-metal')) === 'silver' ? 'silver' : 'gold',
            contour: cleanContour(path.subPaths[0].getPoints(8).map(p => V2(p.x, -p.y)))
        };
    }).filter(part => part.contour.length >= 3);
    if (!parts.length) throw new Error('The monogram SVG has no closed piece.');

    const bounds = new THREE.Box2().setFromPoints(parts.flatMap(part => part.contour));
    const centre = bounds.getCenter(V2());
    const scale = LOGO_WIDTH / bounds.getSize(V2()).x;
    parts.forEach((part, index) => {
        const fitted = recentre(part.contour.map(p => p.clone().sub(centre).multiplyScalar(scale)));
        fitted.home.z = FRONT_PIECES[part.name] || 0;
        const mesh = new THREE.Mesh(
            makePrism(fitted.contour, LOGO_DEPTH, LOGO_BEVEL.size, LOGO_BEVEL.thickness),
            materials[part.metal]);
        mesh.position.copy(fitted.home);
        mesh.name = part.name;
        logo.add(mesh);
        // Each stroke leaves along its own direction from the centre, alternating depth.
        const radial = V2(fitted.home.x, fitted.home.y * 1.8);
        if (radial.lengthSq() < 1e-6) radial.set(Math.cos(index), Math.sin(index));
        const offset = new THREE.Vector3(radial.x, radial.y, 0).normalize().multiplyScalar(0.95);
        offset.z = (index % 2 === 0 ? 1 : -1) * 0.6;
        const side = Math.sign(offset.x) || 1, vertical = Math.sign(offset.y) || 1;
        logoPieces.push({
            name: part.name, metal: part.metal, mesh, home: fitted.home, offset,
            twist: new THREE.Vector3(vertical * 0.16, side * 0.22, -side * vertical * 0.12)
        });
    });
}


// ---- Liquid glass card: a transmissive slab pinned to the DOM card ----------
// The slab lives in camera space at a fixed distance, so CSS pixels map linearly
// to world units. Its refraction, blur and rim lensing are real: the background
// shader is bent through the bevelled edge, like Apple's Liquid Glass.
function roundedRectShape(w, h, r) {
    const shape = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    shape.lineTo(x + w, y + h - r);
    shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    shape.lineTo(x + r, y + h);
    shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    shape.lineTo(x, y + r);
    shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return shape;
}

function cardUnitsPerPixel() {
    return 2 * CARD_DISTANCE * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / sizes.height;
}

function buildGlassCardGeometry(w, h, unitsPerPixel) {
    const rim = CARD_RIM_PX * unitsPerPixel;                  // refractive rim width
    const radius = Math.max(rim + 0.002, CARD_RADIUS_PX * unitsPerPixel);
    const shape = roundedRectShape(w - 2 * rim, h - 2 * rim, radius - rim);
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: CARD_DEPTH, steps: 1, bevelEnabled: true, bevelSize: rim, bevelThickness: CARD_RIM_DEPTH,
        bevelSegments: 10, curveSegments: 18
    });
    geometry.translate(0, 0, -(CARD_DEPTH + CARD_RIM_DEPTH));   // front face at local z = 0
    return geometry;
}

function createGlassCard() {
    if (!contactCardElement) return;
    // Smoked, frosted variant of the logo glass: dims what shows through for legible text,
    // blurs the background, and the bevelled rim still bends light like a lens.
    cardGlass = createGlassMaterial();
    cardGlass.side = THREE.FrontSide;
    cardGlass.color.set('#9ea6b8');
    cardGlass.roughness = 0.34;
    cardGlass.thickness = 0.35;
    cardGlass.attenuationColor.set('#2b1f2f');
    cardGlass.attenuationDistance = 1.8;
    cardGlass.clearcoat = 1.0;
    cardGlass.clearcoatRoughness = 0.14;
    cardGlass.iridescence = 0.18;
    cardGlass.envMapIntensity = 0.55;
    glassCard = new THREE.Mesh(buildGlassCardGeometry(1, 1, 1), cardGlass);
    glassCard.userData = { w: 0, h: 0 };
    glassCard.visible = false;
    camera.add(glassCard);
    document.body.classList.add('has-glass-card');
}

// Pin the slab to the live DOM rectangle of the card (rebuilt only when its size changes).
function updateGlassCard() {
    if (!glassCard || !contactCardElement) return;
    glassCard.visible = targetContact > 0.001 && themeLight < 0.5;   // light theme: CSS card
    if (!glassCard.visible) return;
    const rect = contactCardElement.getBoundingClientRect();
    const upp = cardUnitsPerPixel();
    const w = rect.width * upp, h = rect.height * upp;
    if (Math.abs(glassCard.userData.w - w) > 0.003 || Math.abs(glassCard.userData.h - h) > 0.003) {
        glassCard.geometry.dispose();
        glassCard.geometry = buildGlassCardGeometry(w, h, upp);
        glassCard.userData = { w, h };
    }
    const cx = rect.left + rect.width / 2 - sizes.width / 2;
    const cy = sizes.height / 2 - (rect.top + rect.height / 2);
    glassCard.position.set(cx * upp, cy * upp, -CARD_DISTANCE);
    // A whisper of parallax so the highlights travel with the pointer.
    glassCard.rotation.set(-mouseY * 0.02, mouseX * 0.025, 0);
}

// The cinematic runs over the scroll stage only; the contact section follows it.
function stageMaxScroll() {
    const height = stageElement ? stageElement.offsetHeight : document.documentElement.scrollHeight;
    return Math.max(1, height - window.innerHeight);
}

function smoothScrollRange(scroll, start, end) {
    const t = THREE.MathUtils.clamp((scroll - start) / (end - start), 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
}

// Camera framing. Landscape: orbit close, object pushed sideways to clear the text
// columns. Portrait (phones, tablets): orbit further out and stack vertically, the
// object taking the lower half on slides 1 and 3 and the upper half on 2 and 4.
function cameraFrame(scroll) {
    const aspect = sizes.width / sizes.height;
    const portrait = THREE.MathUtils.clamp((1.0 - aspect) / 0.2, 0, 1);
    const separation = getLogoSeparation(scroll);
    const morph = smoothScrollRange(scroll, 0.40, 0.54);
    const landscapeRadius = 4.7 - Math.sin(scroll * Math.PI) * 0.6 + separation * 2.6 + morph * 0.9;
    const portraitRadius = 11.6 - Math.sin(scroll * Math.PI) * 0.4 + separation * 2.0 + morph * 0.4;
    const radius = lerp(landscapeRadius, portraitRadius, portrait);
    // Landscape: shift the object sideways so it never sits under a text block.
    // One weight per chapter, negative pushes the object right (text on the left).
    const ch1 = 1 - smoothScrollRange(scroll, 0.12, 0.24);
    const ch2 = smoothScrollRange(scroll, 0.12, 0.24) - smoothScrollRange(scroll, 0.40, 0.50);
    const ch3 = smoothScrollRange(scroll, 0.52, 0.62) - smoothScrollRange(scroll, 0.74, 0.86);
    const ch4 = smoothScrollRange(scroll, 0.74, 0.86);
    const x = (-1.5 * ch1 + 1.5 * ch2 - 1.8 * ch3 - 1.4 * ch4) * (1 - portrait);
    // Portrait: +1 puts the object low on screen, -1 high; alternates per chapter.
    const stack = 1 - 2 * smoothScrollRange(scroll, 0.16, 0.26)
        + 2 * smoothScrollRange(scroll, 0.44, 0.54)
        - 2 * smoothScrollRange(scroll, 0.72, 0.82);
    const visibleHeight = 2 * radius * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Object centre at 70 % of the height when low, 31 % when high (clear of the header).
    const y = -0.15 + portrait * stack * (stack > 0 ? 0.20 : 0.19) * visibleHeight;
    // Screen-right axis for this orbit position (camera looks at the origin).
    const phi = scroll * Math.PI * 2.0;
    const right = new THREE.Vector3(Math.cos(phi), 0, -Math.sin(phi));
    const lookAt = new THREE.Vector3(0, y, 0).addScaledVector(right, x);
    return { radius, lookAt, portrait };
}

function getLogoSeparation(scroll) {
    return smoothScrollRange(scroll, 0.12, 0.28) * (1 - smoothScrollRange(scroll, 0.40, 0.54));
}

function updateLogoPieces(scroll) {
    const separation = getLogoSeparation(scroll);
    for (const piece of logoPieces) {
        const { mesh, home, offset, twist } = piece;
        mesh.position.copy(home).addScaledVector(offset, separation);
        mesh.rotation.set(twist.x * separation, twist.y * separation, twist.z * separation);
    }
}


function createBackgroundShader() {
    const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uMouse;
        uniform float uScroll;
        uniform float uVelocity;
        uniform float uLight;
        uniform float uGlassPass;
        uniform vec3 uAquaDeep; uniform vec3 uAquaMid; uniform vec3 uAquaPale; uniform vec3 uAquaCyan;
        uniform float uAquaFacets; uniform float uAquaLines;

        mat2 rotate2d(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); }
        float fineLine(float d, float width) {
            return 1.0 - smoothstep(width, width + 1.5 / uResolution.y, abs(d));
        }
        // Five brand colours, one per chapter, set from SITE.palette.
        uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uC4;
        vec3 chapterColor(float progress) {
            if (progress < 0.34) return mix(uC0, uC1, smoothstep(0.02, 0.32, progress));
            if (progress < 0.62) return mix(uC1, uC2, smoothstep(0.36, 0.60, progress));
            if (progress < 1.0) return mix(uC2, uC3, smoothstep(0.66, 0.94, progress));
            return mix(uC3, uC4, smoothstep(1.0, 1.2, progress));
        }
        void main() {
            vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
            float s = uScroll;
            float time = uTime * 0.065;
            vec3 primary = chapterColor(s);
            vec3 secondary = chapterColor(min(1.22, s + 0.18));
            vec3 color = vec3(0.004, 0.007, 0.018);

            // Two restrained volumes supply depth without washing out the black stage.
            vec2 haloUv = (uv - vec2(0.16 + 0.16 * sin(s * 4.0), 0.14)) * vec2(1.20, 1.8);
            float halo = exp(-dot(haloUv, haloUv) * 2.8);
            vec2 lowerUv = (uv + vec2(0.40, 0.30)) * vec2(1.6, 2.6);
            color += primary * halo * 0.13;
            color += secondary * exp(-dot(lowerUv, lowerUv) * 2.0) * 0.04;
            // Light theme: the same composition, inked onto a pale paper.
            vec3 paper = vec3(0.972, 0.958, 0.925);
            vec3 lc = mix(paper, mix(paper, primary, 0.55), halo * 0.30);
            float streak = 0.0;
            lc = mix(lc, mix(paper, secondary, 0.5), exp(-dot(lowerUv, lowerUv) * 2.0) * 0.22);

            vec2 p = rotate2d(-0.24 + s * 0.65) * (uv - vec2(0.06, -0.08));
            p += uMouse * 0.018;
            p.x += 0.15 * sin(p.y * 2.8 + s * 4.8 + time * 0.3);
            p.y += 0.09 * cos(p.x * 3.1 - s * 3.8 - time * 0.2);

            // Three broad sculptural folds, spaced apart, with thin polished edges.
            for (int i = 0; i < 3; i++) {
                float k = float(i);
                vec2 q = p + vec2(0.0, 0.012 * sin(time + k));
                float radius = length(q * vec2(0.90, 1.22));
                float angle = atan(q.y, q.x);
                float contour = 0.34 + k * 0.145
                    + 0.075 * sin(angle * 2.0 + s * 5.0 + k * 0.28)
                    + 0.022 * cos(angle * 3.0 - time);
                float d = radius - contour;
                float arc = smoothstep(-0.65, 0.65, sin(angle + k * 0.55 + s * 3.5));
                vec3 tint = mix(primary, secondary, k * 0.38);
                float body = exp(-pow(d * 25.0, 2.0));
                float shoulder = exp(-pow((d + 0.018) * 13.0, 2.0));
                color += tint * (body * 0.10 + shoulder * 0.025) * arc;
                color += mix(tint, vec3(1.00, 0.86, 0.58), 0.25)
                    * fineLine(d, 0.0008) * arc * (0.16 + uVelocity * 0.06);
                lc = mix(lc, mix(paper, tint, 0.75), (body * 0.30 + shoulder * 0.08) * arc);
                streak += (body * 0.35 + fineLine(d, 0.0016)) * arc;
                lc = mix(lc, tint * 0.8, fineLine(d, 0.0008) * arc * (0.30 + uVelocity * 0.10));
            }

            // A barely visible peripheral lattice: no scanning beam or dotted overlay.
            vec2 gridUv = rotate2d(-0.20 + s * 0.18) * uv + vec2(s * 0.08, s * 0.16);
            vec2 cell = abs(fract(gridUv * 10.0) - 0.5);
            float grid = max(fineLine((0.5 - cell.x) / 10.0, 0.0002), fineLine((0.5 - cell.y) / 10.0, 0.0002));
            float periphery = smoothstep(0.28, 0.80, length(uv));
            color += primary * grid * periphery * 0.025;
            lc = mix(lc, primary, grid * periphery * 0.03);

            float vignette = 1.0 - smoothstep(0.36, 1.20, length(uv * vec2(0.8, 1.0)));
            color *= mix(0.25, 1.0, vignette);
            float textShade = (1.0 - smoothstep(-0.5, 0.1, uv.y)) * (1.0 - smoothstep(-0.25, 0.3, uv.x));
            color *= 1.0 - textShade * 0.38;
            lc *= mix(0.93, 1.0, vignette);
            lc = mix(lc, paper, textShade * 0.55);
            vec3 outColor = mix(color, lc, uLight);
            // Opening chapter, refraction pass only: the glass looks through a bright aqua
            // lightbox, so the object reads as the cyan crystal of the logo's Y.
            float aquaHero = uGlassPass * (1.0 - smoothstep(0.06, 0.22, s));
            if (aquaHero > 0.0) {
                vec2 g = gl_FragCoord.xy / uResolution;
                vec3 aqua = mix(uAquaDeep, uAquaMid, smoothstep(0.02, 0.55, g.y));
                aqua = mix(aqua, uAquaPale, smoothstep(0.55, 1.0, g.y));
                // Faceted panes: the logo glass shows crisp lighter and darker planes.
                float f1 = smoothstep(0.46, 0.54, fract((g.x * 1.3 - g.y * 0.8) * 9.0));
                float f2 = smoothstep(0.46, 0.54, fract((g.x * 0.7 + g.y * 1.1) * 7.0 + 0.3));
                aqua *= 1.0 + uAquaFacets * (f1 * 0.6 + f2 * 0.4 - 0.5);
                // Thin bright cyan seams and fold lines.
                float seams = pow(0.5 + 0.5 * sin((g.x * 1.4 - g.y * 0.9) * 21.0 + uTime * 0.05), 24.0);
                aqua += uAquaCyan * (seams + streak * 0.8) * uAquaLines;
                outColor = mix(outColor, aqua, aquaHero);
            }
            gl_FragColor = vec4(outColor, 1.0);
        }
    `;

    bgMaterial = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: shaderUniforms,
        depthWrite: false,
        depthTest: false
    });

    const bgGeometry = new THREE.PlaneGeometry(30, 30);
    bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    bgMesh.position.set(0.0, 0.0, -8.0);   // local camera space, far behind
    bgMesh.renderOrder = -10;
    // The glass refracts an offscreen copy of the scene (transmission pass): that copy keeps
    // the dark stage, so the object looks the same in both themes; only the screen goes light.
    bgMesh.onBeforeRender = (activeRenderer) => {
        const glassPass = activeRenderer.getRenderTarget() !== null;
        shaderUniforms.uLight.value = glassPass ? 0 : themeLight;
        shaderUniforms.uGlassPass.value = glassPass ? 1 : 0;
        bgMaterial.uniformsNeedUpdate = true;
    };
    camera.add(bgMesh);                    // attach to camera so it always fills view
}

function onWindowResize() {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    if (shaderUniforms) renderer.getDrawingBufferSize(shaderUniforms.uResolution.value);
}

window.addEventListener('mousemove', (event) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
    const cursorInner = document.querySelector('.cursor-inner');
    if (cursorInner) { cursorInner.style.left = `${cursorX}px`; cursorInner.style.top = `${cursorY}px`; }
    if (!RM) {
        targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
        targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;
    }
    lastMouseAt = performance.now();
    document.body.classList.remove('cursor-hidden');
    document.documentElement.classList.add('has-reticle');
});
// Reticle states: expands over links and buttons, becomes a caret over text fields.
document.addEventListener('mouseover', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    document.body.classList.toggle('cursor-hover', Boolean(target && target.closest('a, button, .ct-pill')));
    document.body.classList.toggle('cursor-text', Boolean(target && target.closest('input, textarea')));
});
document.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
let cursorLabelText = '';
function updateCursorLabel() {
    const label = document.querySelector('.cursor-label');
    if (!label) return;
    label.style.left = `${outerCursorX}px`;
    label.style.top = `${outerCursorY}px`;
    const text = targetContact > 0.02 ? 'CONTACT' : String(Math.round(currentScroll * 100)).padStart(3, '0');
    if (text !== cursorLabelText) { label.textContent = text; cursorLabelText = text; }
}
window.addEventListener('resize', () => { onWindowResize(); headerState.chapter = -1; fitTitles(); });

function splitTitlesIntoLines() {
    document.querySelectorAll('.slide-title').forEach(title => {
        const parts = title.innerHTML.split(/(<br\s*\/?>)/i);
        let html = '', line = 0;
        parts.forEach(part => {
            if (part.toLowerCase().startsWith('<br')) { line++; return; }   // lines are blocks
            // Every line after the first is rendered in muted silver.
            html += `<span class="line${line > 0 ? ' muted' : ''}"><span class="line-inner">${part.trim()}</span></span>`;
        });
        title.innerHTML = html;
    });
}

// A title is two lines, never three: lines do not wrap, and a title whose widest line
// would overflow its column shrinks until it fits. Measured with the loaded font,
// again on resize.
function fitTitles() {
    document.querySelectorAll('.slide-title, .contact-title').forEach(title => {
        title.style.fontSize = '';
        const lines = [...title.querySelectorAll('.line-inner')];
        if (!lines.length) return;
        const widest = Math.max(...lines.map(line => {
            const range = document.createRange();
            range.selectNodeContents(line);
            return range.getBoundingClientRect().width;
        }));
        const available = title.clientWidth;
        if (widest > available && available > 0) {
            const size = parseFloat(getComputedStyle(title).fontSize);
            title.style.fontSize = `${Math.floor(size * available / widest * 0.985)}px`;
        }
    });
}

let animationRequest = 0;
let lastFrameAt = 0;
let lastInputAt = performance.now();
for (const event of ['scroll', 'pointermove', 'pointerdown', 'keydown', 'resize']) {
    window.addEventListener(event, () => { lastInputAt = performance.now(); }, { passive: true });
}
document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(animationRequest);
    animationRequest = 0;
    if (!document.hidden) {
        clock.getDelta();
        lastFrameAt = 0;
        lastInputAt = performance.now();
        animationRequest = requestAnimationFrame(animate);
    }
});
function animate(now = performance.now()) {
    if (document.hidden) return;
    animationRequest = requestAnimationFrame(animate);
    const unsettled = Math.abs(THREE.MathUtils.clamp(window.scrollY / stageMaxScroll(), 0, 1) - currentScroll) > 0.0001
        || Math.abs(targetContact - currentContact) > 0.0001;
    const behind = targetContact >= 1 && contactSection && contactSection.getBoundingClientRect().top > sizes.height;
    const fps = behind && now - lastMouseAt > 1500 ? 8 : (unsettled || now - lastInputAt < 1500 ? 60 : 30);
    if (lastFrameAt && now - lastFrameAt < 1000 / fps - 1) return;
    lastFrameAt = now;
    const deltaTime = Math.min(clock.getDelta(), 0.1);
    const damping = factor => 1 - Math.pow(1 - factor, deltaTime * 60);

    // 1. target scroll [0..1] over the stage, then [0..1] into the contact chapter
    const maxScroll = stageMaxScroll();
    const scrollTop = window.scrollY !== undefined ? window.scrollY
        : (window.pageYOffset !== undefined ? window.pageYOffset : document.documentElement.scrollTop);
    const targetScroll = THREE.MathUtils.clamp(scrollTop / maxScroll, 0, 1);
    targetContact = contactSection
        ? THREE.MathUtils.clamp((scrollTop - maxScroll) / window.innerHeight, 0, 1) : 0;

    // smooth physical lerp (inertia); the icon must be whole quickly once the form is reached
    currentScroll = RM ? targetScroll : currentScroll + (targetScroll - currentScroll) * damping(0.025);
    currentContact += (targetContact - currentContact) * damping(0.06);
    if (Math.abs(targetContact - currentContact) < 0.0015) currentContact = targetContact;

    // smooth model rotation lerp
    mouseX += (targetMouseX - mouseX) * damping(0.05);
    mouseY += (targetMouseY - mouseY) * damping(0.05);

    // outer cursor ring lerps toward inner
    outerCursorX += (cursorX - outerCursorX) * damping(0.2);
    outerCursorY += (cursorY - outerCursorY) * damping(0.2);
    const cursorOuter = document.querySelector('.cursor-outer');
    if (cursorOuter) { cursorOuter.style.left = `${outerCursorX}px`; cursorOuter.style.top = `${outerCursorY}px`; }
    updateCursorLabel();

    // gentle interactive model tilt from mouse
    if (modelPivot) {
        // Contact chapter: the icon drifts up and to the left, away from the form,
        // turning slowly on itself and shrinking until it leaves the frame.
        const exit = smoothScrollRange(currentContact, 0, 0.85);
        modelPivot.rotation.y = mouseX * 0.25 + exit * 1.35;
        modelPivot.rotation.x = mouseY * 0.15 - exit * 0.35;
        modelPivot.rotation.z = exit * 0.55;
        modelPivot.position.set(-exit * 3.4, -0.3 + exit * 4.8, -exit * 1.2);
        modelPivot.scale.setScalar(1 - exit * 0.5);
    }

    // 2. sparks physics, accelerated/turbulent on fast scroll
    if (sparkParticles && !RM) {
        const positions = sparkParticles.geometry.attributes.position.array;
        const time = clock.getElapsedTime();
        const scrollVelocity = Math.abs(targetScroll - currentScroll);
        const speedMultiplier = 1.0 + scrollVelocity * 9.0;
        const turbulence = scrollVelocity * 0.8;

        for (let i = 0; i < sparkCount; i++) {
            const idx = i * 3;
            const data = sparkData[i];
            positions[idx]     += data.speedX * deltaTime * speedMultiplier;
            positions[idx + 1] += data.speedY * deltaTime * speedMultiplier;
            positions[idx + 2] += data.speedZ * deltaTime * speedMultiplier;

            const currentSway = data.swayRadius * (1.0 + turbulence * 4.0);
            positions[idx]     += Math.sin(time * data.swaySpeed + data.phase) * currentSway * deltaTime;
            positions[idx + 2] += Math.cos(time * data.swaySpeed + data.phase) * currentSway * deltaTime;

            // recycle when out of bounds
            if (positions[idx + 1] > 3.0 || Math.abs(positions[idx]) > 3.5 || Math.abs(positions[idx + 2]) > 3.5) {
                positions[idx + 1] = -2.5;
                positions[idx]     = (Math.random() - 0.5) * 3.0;
                positions[idx + 2] = (Math.random() - 0.5) * 3.0;
            }
        }
        sparkParticles.geometry.attributes.position.needsUpdate = true;
    }

    // 3. camera orbits the model 360° driven by scroll
    const frame = cameraFrame(currentScroll);
    const phi = currentScroll * Math.PI * 2.0;
    const y = 0.35 + Math.sin(currentScroll * Math.PI) * 0.8;
    const targetPos = new THREE.Vector3(frame.radius * Math.sin(phi), y, frame.radius * Math.cos(phi));
    camera.position.lerp(targetPos, damping(0.025));
    camera.lookAt(frame.lookAt);
    updateGlassCard();

    // background shader uniforms
    if (shaderUniforms) {
        shaderUniforms.uTime.value = clock.getElapsedTime();
        shaderUniforms.uMouse.value.set(mouseX, -mouseY);
        themeLight += (lightTarget - themeLight) * damping(0.08);
        applySceneTheme(themeLight);
        // Opening: clear aqua crystal, almost no violet iridescence; it returns as the scroll moves on.
        shaderUniforms.uScroll.value = currentScroll + currentContact * 0.22;   // past 1: crimson
        shaderUniforms.uVelocity.value += (Math.min(1, Math.abs(targetScroll - currentScroll) * 14) - shaderUniforms.uVelocity.value) * damping(0.06);
    }

    updateLogoPieces(currentScroll);
    updateSlides(currentScroll);
    updateHeader(currentScroll);
    updateContact();
    renderer.render(scene, camera);
}

// Theme: sparks turn to ink on a pale stage (additive white would vanish); the smoked
// glass contact card gives way to its CSS version, which reads better on light.
let appliedLight = -1;
function applySceneTheme(light) {
    if (Math.abs(light - appliedLight) < 0.002) return;
    appliedLight = light;
    if (glassCard) document.body.classList.toggle('has-glass-card', light < 0.5);
    if (sparkParticles) {
        const material = sparkParticles.material;
        const blending = light > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending;
        if (material.blending !== blending) { material.blending = blending; material.needsUpdate = true; }
        material.color.setRGB(1, 1, 1).lerp(new THREE.Color(0.55, 0.38, 0.08), light);
        material.opacity = 0.40 + light * 0.15;
    }
}

// Header: active chapter link, chapter counter, progress hairline.
const headerState = { chapter: -1, progress: '' };
function updateHeader(scroll) {
    const links = document.querySelectorAll('.header-nav .nav-link');
    const chapter = targetContact > 0.02 ? 4 : scroll < 0.20 ? 0 : scroll < 0.48 ? 1 : scroll < 0.76 ? 2 : 3;
    if (chapter !== headerState.chapter) {
        headerState.chapter = chapter;
        links.forEach((link, index) => link.classList.toggle('is-active', index === chapter));
        const counter = document.getElementById('brand-chapter');
        if (counter) counter.textContent = String(chapter + 1).padStart(2, '0');
    }
    const fill = document.getElementById('header-progress-fill');
    if (fill) {
        const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = `${Math.min(100, (window.scrollY / total) * 100).toFixed(2)}%`;
        if (progress !== headerState.progress) { fill.style.width = progress; headerState.progress = progress; }
    }
}

// Chapter windows (smoothed scroll) and hold times so copy never flashes past on a
// fast scroll: a slide stays at least MIN_SHOW ms once shown and lingers LEAVE_HOLD ms
// after the scroll leaves its window, unless the next chapter takes over.
const SLIDE_WINDOWS = [[-0.10, 0.19], [0.24, 0.46], [0.52, 0.74], [0.79, 1.05]];   // sections/chapters : scène de 440vh
const SLIDE_MIN_SHOW = 1500, SLIDE_LEAVE_HOLD = 400;
const slideState = SLIDE_WINDOWS.map(() => ({ active: false, since: 0, left: 0 }));

function updateSlides(scroll) {
    const slides = [1, 2, 3, 4].map(i => document.getElementById(`slide-${i}`));
    for (let i = 1; i <= 4; i++) {
        const fill = document.getElementById(`dash-fill-${i}`);
        if (fill) {
            const start = (i - 1) * 0.25;
            const end = i * 0.25;
            let progress = (scroll - start) / (end - start);
            progress = Math.max(0, Math.min(1, progress));
            fill.style.height = `${progress * 100}%`;
        }
    }

    const now = performance.now();
    const loading = document.body.classList.contains('is-loading');
    const contactOpen = targetContact > 0.02;
    const inside = SLIDE_WINDOWS.map(([start, end]) => !loading && !contactOpen && scroll >= start && scroll <= end);
    const current = inside.indexOf(true);
    const actives = slideState.map((state, index) => {
        if (current === index) {
            if (!state.active) state.since = now;
            state.active = true;
            state.left = 0;
            return true;
        }
        if (state.active && current === -1 && !contactOpen && !loading) {
            if (!state.left) state.left = now;
            if (now - state.since < SLIDE_MIN_SHOW || now - state.left < SLIDE_LEAVE_HOLD) return true;
        }
        state.active = false;
        state.left = 0;
        return false;
    });
    slides.forEach((slide, index) => { if (slide) slide.classList.toggle('active', actives[index]); });
    playFigures(actives[3]);
}

// Slide 4 key figures count up each time the chapter appears.
let figuresPlaying = false, figuresShown = false;
function playFigures(show) {
    const values = document.querySelectorAll('.figure-value');
    if (!values.length || show === figuresShown) return;
    figuresShown = show;
    if (!show) { values.forEach(el => { el.textContent = (0).toFixed(Number(el.dataset.decimals || 0)); }); return; }
    const start = performance.now(), duration = 1400;
    const token = Symbol('figures');
    figuresPlaying = token;
    const frame = now => {
        if (figuresPlaying !== token) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        values.forEach(el => {
            const target = Number(el.dataset.count || 0), decimals = Number(el.dataset.decimals || 0);
            el.textContent = (target * eased).toFixed(decimals);
        });
        if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const targetScrolls = [0.0, 0.34, 0.62, 0.94];
    navLinks.forEach((link, index) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetY = stageMaxScroll() * targetScrolls[index];
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        });
    });
    document.querySelectorAll('.brand, .footer-top').forEach(link => {
        link.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    });
    const contactButton = document.querySelector('.contact-btn');
    if (contactButton && contactSection) {
        contactButton.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: contactSection.offsetTop, behavior: 'smooth' });
        });
    }
}

function updateContact() {
    if (!contactSection) return;
    document.body.classList.toggle('contact-open', targetContact > 0.02);
    contactSection.classList.toggle('is-visible', contactSection.getBoundingClientRect().top < window.innerHeight * 0.75);
}

// The form opens the visitor's mail client with a ready-to-send message.
function buildMailto(form) {
    const data = new FormData(form);
    const field = name => String(data.get(name) || '').trim();
    const name = field('name'), email = field('email'), company = field('company'), project = field('project');
    const to = form.dataset.email;
    const subject = `Demande de projet : ${name}${company ? ` (${company})` : ''}`;
    const body = [`Nom : ${name}`, `E-mail : ${email}`, company ? `Entreprise : ${company}` : null, '', project]
        .filter(line => line !== null).join('\n');
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function setupContactForm() {
    // Handled by the contact section (maquette-3d/sections/contact/script.js): inline validation,
    // WhatsApp or e-mail, confirmation inside the card. Nothing to wire here.
}

// QA hook: jump the smoothed scroll straight to a normalised position (0..1).
window.__glassSite = {
    snap(value) {
        window.scrollTo(0, stageMaxScroll() * value);
        currentScroll = value;
        currentContact = targetContact = 0;
        // Let the camera settle immediately as well.
        const phi = value * Math.PI * 2.0;
        const { radius } = cameraFrame(value);
        if (camera) camera.position.set(radius * Math.sin(phi), 0.35 + Math.sin(value * Math.PI) * 0.8, radius * Math.cos(phi));
    },
    snapContact(value) {
        window.scrollTo(0, stageMaxScroll() + window.innerHeight * value);
        currentScroll = 1;
        currentContact = targetContact = value;
        this.snap(1);
        window.scrollTo(0, stageMaxScroll() + window.innerHeight * value);
        currentContact = targetContact = value;
    },
    mailto() { const form = document.querySelector('#contact-form'); return form ? buildMailto(form) : null; },
    get scroll() { return currentScroll; },
    get contact() { return currentContact; },
    get pieces() { return logoPieces.map(p => ({ name: p.name, metal: p.metal })); }
};

function init() {
    // Until this module (and three) arrive, CSS shows chapter 1 as-is (html:not(.gl-on)).
    // If the preloader is already gone, keep chapter 1 shown: the lines are split inside an
    // active slide, so they appear in their final state with no replay or flash.
    const hero = document.getElementById('slide-1');
    if (hero && !document.body.classList.contains('is-loading')) hero.classList.add('active');
    document.documentElement.classList.add('gl-on');
    splitTitlesIntoLines();
    fitTitles();
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');
    scene.fog = new THREE.FogExp2('#000000', 0.01);

    camera = new THREE.PerspectiveCamera(50, sizes.width / sizes.height, 0.1, 100);
    camera.position.set(0, 0.2, 3.0);
    scene.add(camera);

    createBackgroundShader();   // adds the wave plane as a child of the camera

    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
    });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 2.2;
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.1);
    scene.add(ambientLight);

    // Key light: super-bright white from upper-right, casts shadows
    const keyLight = new THREE.SpotLight('#ffffff', 18.0);
    keyLight.position.set(4, 6, 3);
    keyLight.angle = Math.PI / 4;
    keyLight.penumbra = 0.9;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    // Rim light: cool blue from behind-left, defines the silhouette
    const rimLight = new THREE.DirectionalLight('#fff1d6', 10.0);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Fill light: very faint warm cream from below-front
    const fillLight = new THREE.DirectionalLight('#fff3e6', 0.8);
    fillLight.position.set(-2, -4, 2);
    scene.add(fillLight);

    createSparks();
    createGlassLogo();
    createGlassCard();
    onWindowResize();
    // Compile the card's shader now rather than when the visitor reaches the form.
    if (glassCard) {
        glassCard.visible = true;
        renderer.compile(scene, camera);
        glassCard.visible = false;
    }
    // Commit the hidden letter state before the first reveal.
    document.querySelector('.slide-title').getBoundingClientRect();
    animate();
    setupNavigation();
    setupContactForm();
    // First frame rendered, shaders compiled: release the preloader once fonts are in.
    const release = () => { fitTitles(); if (window.__glassLoader) window.__glassLoader.done(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(release, release); else release();
}
if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init, { once: true });
} else {
    init();
}
