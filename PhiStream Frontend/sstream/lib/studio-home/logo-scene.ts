import type * as Three from "three";
import { LOGO_LETTERS, LOGO_STAR } from "./logo";
import { clamp, expoOut, inOut, mix, step } from "./ease";

type ThreeModule = typeof Three;
type Part = { mesh: Three.Mesh; home: Three.Vector3 };

export type LogoScene = {
  resize: () => void;
  /** t: seconds since the scene started. p: 0..1 through the pinned hero. Pointer is -1..1. */
  draw: (t: number, p: number, pointerX: number, pointerY: number) => void;
  dispose: () => void;
};

/** Where each letter flies as the page scrolls: x, y, z, then rotation x, y. */
const AWAY = [
  [-11, 1, 9, 0.5, -1.7],
  [-3, -9, 7, 1.5, 0.3],
  [2.5, -9, 8, 1.7, -0.3],
  [9, -5, 9, 0.6, 1.6],
];
const FOV = 30;
const HALF = Math.tan((FOV * Math.PI) / 360);

/**
 * The extruded logo. The star spins in alone, the letters swing up behind it and
 * the star drops onto the i. Scrolling throws the letters past the camera and
 * grows the star until it fills the screen. Throws if WebGL is unavailable; the
 * caller then shows the still image.
 */
export function createLogoScene(T: ThreeModule, canvas: HTMLCanvasElement): LogoScene {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 100);
  const rig = new T.Group();
  scene.add(rig);

  /* A dark studio with softboxes, so the bevels have something to reflect. */
  const studio = new T.Scene();
  studio.background = new T.Color("#2A201A").multiplyScalar(0.9);
  const softbox = (color: string, power: number, x: number, y: number, z: number, w: number, h: number) => {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  softbox("#fff1dc", 9, -5, 6, 5, 5, 3);
  softbox("#fff1dc", 1.5, 0, 1, 10, 9, 5);
  softbox("#ff9a6a", 7, 8, 1, -2, 2, 7);
  softbox("#ffd9a0", 5, -8, -1, -1, 1.4, 8);
  softbox("#9db4e8", 2.4, 2, -8, 3, 8, 3);
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.03);
  scene.environment = environment.texture;
  pmrem.dispose();
  disposeMeshes(T, studio);

  const key = new T.DirectionalLight("#fff1dc", 1.5);
  const rim = new T.DirectionalLight("#ff8a5a", 2.2);
  rim.position.set(6, 2, -5);
  scene.add(key, rim);

  const ivory = new T.MeshPhysicalMaterial({
    color: "#e2ddcf", roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.62,
  });
  const gold = new T.MeshStandardMaterial({ color: "#d39a35", metalness: 1, roughness: 0.24, envMapIntensity: 1.2 });

  const part = (path: string, material: Three.Material, depth: number): Part => {
    const geometry = new T.ExtrudeGeometry(toShape(T, path), {
      depth, bevelEnabled: true, bevelSize: 0.035, bevelOffset: -0.025, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 5,
    });
    geometry.computeBoundingBox();
    const centre = geometry.boundingBox!.getCenter(new T.Vector3());
    geometry.translate(-centre.x, -centre.y, -centre.z);
    softenNormals(T, geometry, 0.72);
    const mesh = new T.Mesh(geometry, material);
    rig.add(mesh);
    return { mesh, home: new T.Vector3(centre.x, centre.y, 0) };
  };
  const letters = LOGO_LETTERS.map((d) => part(d, ivory, 0.85));
  const star = part(LOGO_STAR, gold, 0.42);

  let distance = 14;
  let lift = 0;
  let px = 0;
  let py = 0;

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const small = w < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    distance = Math.max(7.5 / (2 * HALF * camera.aspect * (small ? 0.88 : 0.56)), 4.9 / (2 * HALF * 0.6));
    lift = small ? 0.5 : 0.62;
    camera.updateProjectionMatrix();
  };
  resize();

  const draw = (t: number, p: number, pointerX: number, pointerY: number) => {
    const turn = inOut(step(0, 0.34, p));
    const scatter = inOut(step(0.2, 0.6, p));
    const approach = step(0.46, 0.8, p);
    px += (pointerX - px) * 0.05;
    py += (pointerY - py) * 0.05;

    const settle = inOut(step(0.9, 2.5, t));
    const calm = 1 - scatter;
    rig.rotation.y = (mix(-0.9, 0, settle) + px * 0.24 + Math.sin(t * 0.5) * 0.05 - turn * 0.5) * calm;
    rig.rotation.x = (py * 0.11 + Math.cos(t * 0.4) * 0.02) * calm;
    rig.position.y = mix((lift * distance) / 14, 0, scatter);

    letters.forEach(({ mesh, home }, i) => {
      const k = expoOut(step(0.95 + i * 0.13, 2.75 + i * 0.13, t));
      const w = AWAY[i] ?? AWAY[AWAY.length - 1];
      mesh.position.set(
        home.x + w[0] * scatter,
        home.y + mix(-5, 0, k) + w[1] * scatter,
        mix(-10, 0, k) + w[2] * scatter,
      );
      mesh.rotation.set(mix(-2, 0, k) + w[3] * scatter, mix(0.8, 0, k) + w[4] * scatter, 0);
      mesh.visible = k > 0.001 && scatter < 0.995;
    });

    /* The star arrives first, spins, then drops onto the i. */
    const arrive = expoOut(step(0.05, 0.9, t));
    const land = inOut(step(0.95, 1.95, t));
    const hit = step(1.95, 2.5, t);
    const bounce = hit > 0 && hit < 1 ? Math.sin(hit * Math.PI * 3) * (1 - hit) * 0.12 : 0;
    const arc = Math.sin(land * Math.PI);
    star.mesh.position.set(
      mix(mix(0, star.home.x, land), 0, scatter),
      mix(mix(-0.5, star.home.y, land) + arc * 1.5 + bounce, 0, scatter),
      mix(arc * 1.6, 1.5, scatter),
    );
    /* Large enough for the star's narrowest part to cover the corners. */
    const fill = ((distance - 1.5) * HALF * Math.hypot(1, camera.aspect)) / 0.2;
    const size = arrive * mix(2.1, 1, land) * mix(1, 1.9, scatter) * mix(1, fill, approach ** 3);
    star.mesh.scale.set(size, size, arrive * mix(1.5, 1, land));
    star.mesh.rotation.set(
      0,
      mix(-Math.PI * 5, 0, expoOut(step(0.05, 2.3, t))) + Math.sin(t * 0.8) * 0.28 * calm + scatter * Math.PI * 2,
      mix(0.6, 0, land) - approach * 0.5,
    );

    key.position.set(mix(-9, -3, settle) + px * 5, 5 - py * 4, 7);
    key.intensity = mix(0.2, 1.5, step(0.6, 2, t)) + (hit > 0 ? 3.5 * (1 - hit) ** 3 : 0) + clamp(approach) * 0.5;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };

  return {
    resize,
    draw,
    dispose: () => {
      for (const { mesh } of [...letters, star]) mesh.geometry.dispose();
      ivory.dispose();
      gold.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}

function disposeMeshes(T: ThreeModule, root: Three.Object3D) {
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      (o.material as Three.Material).dispose();
    }
  });
}

/** SVG path (absolute M, C, L, Z only) to a shape, centred, 100 logo units to one scene unit. */
function toShape(T: ThreeModule, path: string): Three.Shape {
  const shape = new T.Shape();
  const tokens = path.match(/[MCLZ]|-?\d+\.?\d*/g) ?? [];
  let i = 0;
  let command = "";
  const x = () => (Number(tokens[i++]) - 502) / 100;
  const y = () => -(Number(tokens[i++]) - 500) / 100;
  while (i < tokens.length) {
    if (/[MCLZ]/.test(tokens[i])) command = tokens[i++];
    if (command === "Z") break;
    if (command === "M") shape.moveTo(x(), y());
    else if (command === "L") shape.lineTo(x(), y());
    else shape.bezierCurveTo(x(), y(), x(), y(), x(), y());
  }
  return shape;
}

/** Averages normals across soft edges only, so curves read as smooth and corners stay crisp. */
function softenNormals(T: ThreeModule, geometry: Three.BufferGeometry, minCos: number) {
  const p = geometry.attributes.position.array;
  const n = geometry.attributes.normal.array;
  const out = new Float32Array(n.length);
  const shared = new Map<string, number[]>();
  for (let i = 0; i < p.length; i += 3) {
    const id = `${Math.round(p[i] * 2e3)}_${Math.round(p[i + 1] * 2e3)}_${Math.round(p[i + 2] * 2e3)}`;
    const list = shared.get(id);
    if (list) list.push(i);
    else shared.set(id, [i]);
  }
  for (const list of shared.values()) {
    for (const i of list) {
      let x = 0, y = 0, z = 0;
      for (const j of list) {
        if (n[i] * n[j] + n[i + 1] * n[j + 1] + n[i + 2] * n[j + 2] > minCos) {
          x += n[j]; y += n[j + 1]; z += n[j + 2];
        }
      }
      const length = Math.hypot(x, y, z) || 1;
      out[i] = x / length; out[i + 1] = y / length; out[i + 2] = z / length;
    }
  }
  geometry.setAttribute("normal", new T.BufferAttribute(out, 3));
}
