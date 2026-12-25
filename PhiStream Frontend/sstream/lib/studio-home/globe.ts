import { LAND_BITS } from "./land";
import { LOGO_STAR } from "./logo";
import { clamp, expoOut, inOut, mix, step } from "./ease";

const RAD = Math.PI / 180;
const ISLAMABAD = { lat: 33.68, lon: 73.05 };
/** Far to near. */
const SHADES = ["#5f4d3e", "#85745f", "#A69376", "#c9b999"];

function landDots(): [number, number, number][] {
  const bytes = atob(LAND_BITS);
  const dots: [number, number, number][] = [];
  let i = 0;
  for (let lat = -56; lat <= 80; lat += 2) {
    const count = Math.round(180 * Math.cos(lat * RAD));
    for (let k = 0; k < count; k++, i++) {
      if (!((bytes.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
      const f = lat * RAD;
      const l = (-180 + (360 * k) / count) * RAD;
      dots.push([Math.cos(f) * Math.sin(l), Math.sin(f), Math.cos(f) * Math.cos(l)]);
    }
  }
  return dots;
}

/** A dotted globe on a 2D canvas that turns until Islamabad is in the middle. */
export function createGlobe(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d");
  const dots = landDots();
  const star = new Path2D(LOGO_STAR);
  let w = 0, h = 0, dpr = 1;

  const resize = () => {
    dpr = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  };
  resize();

  /** p: 0..1 through the turn. t: seconds, for the idle drift and the pulse. */
  const draw = (p: number, t: number, still: boolean) => {
    if (!g) return;
    const e = inOut(clamp(p * 1.25));
    const small = w < 760;
    const lon = mix(-75, ISLAMABAD.lon, e) * RAD + (1 - e) * t * 0.04;
    const lat = mix(5, ISLAMABAD.lat, e) * RAD;
    const R = Math.min(w * (small ? 0.46 : 0.3), h * 0.4) * mix(0.86, small ? 1.35 : 1.75, e);
    const cx = w * (small ? 0.5 : 0.64);
    const cy = h * (small ? 0.5 : 0.47) + mix(0, R * 0.06, e);
    const sinLon = Math.sin(lon), cosLon = Math.cos(lon), sinLat = Math.sin(lat), cosLat = Math.cos(lat);

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const halo = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    halo.addColorStop(0, "#5a3022");
    halo.addColorStop(1, "#33251d");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();

    SHADES.forEach((shade, band) => {
      g.fillStyle = shade;
      g.beginPath();
      for (const [dx, dy, dz] of dots) {
        const depth = dx * sinLon + dz * cosLon;
        const z = dy * sinLat + depth * cosLat;
        if (z < 0.02 || Math.min(3, Math.floor(z * 4)) !== band) continue;
        const x = cx + (dx * cosLon - dz * sinLon) * R;
        const y = cy - (dy * cosLat - depth * sinLat) * R;
        const r = R * 0.0125 * (0.55 + 0.45 * z);
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, Math.PI * 2);
      }
      g.fill();
    });

    const landed = still ? 1 : expoOut(step(0.6, 0.86, p));
    if (landed <= 0) return;
    if (!still) {
      const wave = (t * 0.55) % 1;
      g.strokeStyle = `rgba(200,155,59,${(1 - wave) * 0.8 * landed})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, R * (0.09 + 0.26 * wave), 0, Math.PI * 2);
      g.stroke();
    }
    const scale = R * 0.002 * landed * mix(3.2, 1, landed);
    g.save();
    g.translate(cx, cy);
    g.rotate((1 - landed) * 4);
    g.scale(scale, scale);
    g.translate(-805.4, -357); // the star's centre in logo units
    g.fillStyle = "#C89B3B";
    g.fill(star);
    g.restore();
  };

  return { resize, draw };
}
