"""Remplace l'objet en verre (Y + fragments + morph) par le monogramme YA en métal or / argent.

    python -X utf8 maquette-3d/charte-or/patch_app.py nouvelle-charte/js/app.js
"""
import re
import sys
import pathlib

p = pathlib.Path(sys.argv[1])
s = p.read_text(encoding='utf-8')


def cut(src, start_marker, end_marker, new):
    i = src.index(start_marker)
    j = src.index(end_marker, i)
    return src[:i] + new + src[j:]


def swap(src, old, new):
    if old not in src:
        raise SystemExit(f'introuvable : {old[:70]!r}')
    return src.replace(old, new)


# 1. Config : forme YA, palette de la charte (or, bleu lagon, coucher de soleil, argent, bronze).
s = swap(s, "shapes: ['./assets/shapes/shape.svg'],", "shapes: ['./assets/shapes/ya.svg'],")
s = swap(s, "palette: ['#19c4f5', '#8f52f5', '#fa579e', '#ff9438', '#99123a'],",
         "palette: ['#f2b632', '#1f5fbf', '#ff9a2e', '#c9ced6', '#8a5a12'],")

# 2. Réglages de l'objet.
s = cut(s, '// ---- Tunables', 'const canvas = document.querySelector', '''// ---- Tunables ---------------------------------------------------------------
// The YA monogram: one extruded metal piece per <path> of the SVG (data-metal="gold|silver").
// The pieces drift apart along the scroll and come back together, like the logo assembling.
const LOGO_WIDTH = 3.7;                               // monogram width, world units
const LOGO_DEPTH = 0.30;
const LOGO_BEVEL = { size: 0.016, thickness: 0.03 };  // kept inside the outline (bevelOffset)
const FRONT_PIECES = { 'y-bras': 0.05, 'arc': 0.08 };   // layering of the logo: arm and swoosh in front

''')

# 3. Plus d'objet en verre.
s = swap(s, "let logoGlass;   // the object's glass, tuned per chapter (aqua crystal at the opening)",
         "let logoGlass = null;   // no glass object any more: the monogram is metal (see METALS)")
s = swap(s, '''let wholeBody;     // the opening shape, whole, while it is still assembled
let glassIcon;     // single final prism: the whole final shape
let iconOutline = [];                    // final outline, world units, centred
let iconHoles = [];                      // its holes, punched once the fragments merge
let lastLogoMorph = -1;
''', '')

# 4. Environnement : panneaux chauds (l'or vit de reflets crème et ambre) + une touche froide pour l'argent.
env_old = re.search(r"const panels = \[[\s\S]*?\];", s).group(0)
s = s.replace(env_old, '''const panels = [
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
    ];''')

s = swap(s, "studio.background = new THREE.Color('#080b10');", "studio.background = new THREE.Color('#1c1610');")

# 5. Supprime les aides du morph et le constructeur de l'ancien objet, ajoute le monogramme.
s = cut(s, '// Sutherland-Hodgman clipping', '// Local contour around the bounding-box centre', '')
s = cut(s, '// Final shape: outline plus its holes', '// ---- Liquid glass card', '''function makePrism(points, depth, bevelSize, bevelThickness) {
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


''')

# 6. Mise à jour par image : écartement seul (plus de morph).
s = cut(s, 'function cachedGeometry(owner, key, build)', 'function createBackgroundShader()', '''function updateLogoPieces(scroll) {
    const separation = getLogoSeparation(scroll);
    for (const piece of logoPieces) {
        const { mesh, home, offset, twist } = piece;
        mesh.position.copy(home).addScaledVector(offset, separation);
        mesh.rotation.set(twist.x * separation, twist.y * separation, twist.z * separation);
    }
}


''')
s = swap(s, "get pieces() { return logoPieces.map(p => ({ name: p.name, points: p.correspondence.length })); }",
         "get pieces() { return logoPieces.map(p => ({ name: p.name, metal: p.metal })); }")

# 7. Fond : base bleu nuit, papier ivoire, filets dorés.
s = swap(s, 'vec3 color = vec3(0.003, 0.005, 0.010);', 'vec3 color = vec3(0.004, 0.007, 0.018);')
s = swap(s, 'vec3 paper = vec3(0.953, 0.961, 0.980);', 'vec3 paper = vec3(0.972, 0.958, 0.925);')
s = swap(s, 'mix(tint, vec3(0.72, 0.82, 0.94), 0.20)', 'mix(tint, vec3(1.00, 0.86, 0.58), 0.25)')

# 8. Poussière d'or, lumière de contour chaude.
s = swap(s, '''            // cold white glass dust
            colors[i * 3] = 0.82 + Math.random() * 0.18;
            colors[i * 3 + 1] = 0.90 + Math.random() * 0.10;
            colors[i * 3 + 2] = 1.0;''', '''            // warm white dust
            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.92 + Math.random() * 0.08;
            colors[i * 3 + 2] = 0.78 + Math.random() * 0.12;''')
s = swap(s, '''            // soft violet-pink accents (matches the background palette)
            colors[i * 3] = 0.78 + Math.random() * 0.12;
            colors[i * 3 + 1] = 0.50 + Math.random() * 0.15;
            colors[i * 3 + 2] = 1.0;''', '''            // gold flecks (matches the monogram)
            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.70 + Math.random() * 0.12;
            colors[i * 3 + 2] = 0.22 + Math.random() * 0.12;''')
s = swap(s, 'material.color.setRGB(1, 1, 1).lerp(new THREE.Color(0.18, 0.24, 0.42), light);',
         'material.color.setRGB(1, 1, 1).lerp(new THREE.Color(0.55, 0.38, 0.08), light);')
s = swap(s, "const rimLight = new THREE.DirectionalLight('#e3f2ff', 10.0);",
         "const rimLight = new THREE.DirectionalLight('#fff1d6', 10.0);")
s = swap(s, "        if (logoGlass) logoGlass.iridescence = THREE.MathUtils.lerp(AQUA.iridescence, 0.60, smoothScrollRange(currentScroll, 0.06, 0.22));\n", '')
p.write_text(s, encoding='utf-8')
print('ok', len(s))
