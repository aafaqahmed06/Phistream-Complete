import Lenis from "lenis";
import { createGlobe } from "./globe";
import { createLogoScene, type LogoScene } from "./logo-scene";
import { clamp, expoOut, inOut, step } from "./ease";

const STORE = "phi-motion";
/** The second of the idle sway that is shown when motion is off: the star catches the light. */
const STILL_POSE = 13.35;

function savedChoice(): string | null {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
}

/**
 * Runs every animation on the home page from one frame loop, and returns a
 * function that removes all of it. The page is complete without this: text and
 * links are server-rendered, and nothing is hidden until the "js" class is set.
 *
 * "still" is the calm version: no smooth scrolling, no pinned scenes. It is on
 * for visitors who prefer reduced motion, and the buttons in the hero and the
 * footer switch it either way.
 */
export function startHomeMotion(root: HTMLElement): () => void {
  const one = <E extends Element = HTMLElement>(q: string, from: ParentNode = root) => from.querySelector<E>(q)!;
  const all = <E extends Element = HTMLElement>(q: string, from: ParentNode = root) => [...from.querySelectorAll<E>(q)];

  const controller = new AbortController();
  const { signal } = controller;
  const cleanups: (() => void)[] = [];

  const hero = one(".hero");
  const flood = one(".flood");
  const side = one(".hero .side");
  const where = one(".where");
  const bar = one(".bar");
  const barStar = one<SVGPathElement>(".bar .star");
  const list = one(".list");
  const peek = one(".peek");
  const button = one(".go");
  const tape = one(".tape");
  const end = one(".end");
  const canvas = one<HTMLCanvasElement>(".gl");
  const globe = createGlobe(one<HTMLCanvasElement>(".globe"));
  const headline = all("h1 .exit");
  const statement = all(".m>span", flood);
  const city = all(".xl .m>span", where);
  const panels = all(".pan").map((el) => ({
    el, inner: one(".in", el), letters: all(".xl .m>span", el), shade: one(".shade", el),
  }));
  const pictures = all(".pic").map((el) => ({ el, inner: one(".px", el) }));
  const tones = all("[data-bg]");
  const toggles = all<HTMLButtonElement>("[data-motion]");

  let still = false;
  let dirty = true;
  let lenis: Lenis | null = null;
  let scene: LogoScene | null = null;
  let sceneStart = -1;
  let start = -1;
  let now = 0;
  let W = innerWidth, H = innerHeight;
  let lastY = scrollY, headerY = scrollY;
  let tapeX = 0;
  let raf = 0;
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  const trail = { x: 0, y: 0, on: false };

  root.classList.add("js");

  /* ---------------------------- motion on or off --------------------------- */
  const clearInline = () => {
    for (const el of [...headline, ...statement, ...city, ...panels.flatMap((p) => [p.inner, ...p.letters]), tape, ...pictures.map((p) => p.inner)]) {
      el.style.transform = "";
    }
    for (const p of panels) p.shade.style.opacity = "0";
    side.style.opacity = flood.style.opacity = flood.style.visibility = "";
  };
  const setStill = (value: boolean) => {
    still = value;
    dirty = true;
    root.classList.toggle("still", still);
    for (const b of toggles) b.textContent = still ? "Turn motion on" : "Pause motion";
    lenis?.destroy();
    lenis = still ? null : new Lenis({ lerp: 0.09 });
    if (still) clearInline();
  };
  const saved = savedChoice();
  setStill(saved ? saved === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches);
  for (const b of toggles) {
    b.addEventListener("click", () => {
      setStill(!still);
      try {
        localStorage.setItem(STORE, still ? "off" : "on");
      } catch {
        /* private mode: the choice lasts for this visit only */
      }
    }, { signal });
  }

  /* --------------------------------- logo --------------------------------- */
  const showPoster = () => root.classList.add("flat");
  let stopped = false;
  import("three")
    .then((T) => {
      if (stopped) return;
      scene = createLogoScene(T, canvas);
      sceneStart = now;
      dirty = true;
    })
    .catch(showPoster); // no WebGL, or the chunk failed to load
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    scene = null;
    showPoster();
  }, { signal });

  /* ------------------------------- reveals -------------------------------- */
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const target = e.target as HTMLElement;
      (target.matches(".lift-text") ? target : one(".pic", target)).classList.add("seen");
      reveal.unobserve(target);
    }
  }, { threshold: 0.12 });
  for (const el of all(".lift-text")) reveal.observe(el);
  // A fully clipped picture never counts as visible, so its parent is watched.
  for (const { el } of pictures) reveal.observe(el.parentElement!);
  cleanups.push(() => reveal.disconnect());

  /* ------------------------------- pointer -------------------------------- */
  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / W) * 2 - 1;
    pointer.y = (e.clientY / H) * 2 - 1;
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
  }, { passive: true, signal });

  const shots = all("[data-shot]", peek);
  for (const row of all("[data-image]", list)) {
    row.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      for (const shot of shots) {
        const match = shot.dataset.shot === row.dataset.image;
        shot.classList.remove("on");
        if (match) {
          void shot.offsetWidth; // restart the wipe
          shot.classList.add("on");
        }
      }
      if (!trail.on) {
        trail.x = e.clientX;
        trail.y = e.clientY;
      }
      trail.on = true;
      peek.classList.add("on");
    }, { signal });
  }
  list.addEventListener("pointerleave", () => {
    trail.on = false;
    peek.classList.remove("on");
  }, { signal });
  button.addEventListener("pointerenter", (e) => {
    const r = button.getBoundingClientRect();
    button.style.setProperty("--x", `${e.clientX - r.left}px`);
    button.style.setProperty("--y", `${e.clientY - r.top}px`);
  }, { signal });

  /* In-page links glide; the address bar still gets the hash. */
  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const target = a && document.getElementById(a.hash.slice(1));
    if (!lenis || !target) return;
    e.preventDefault();
    history.pushState(null, "", a.hash);
    lenis.scrollTo(target, { duration: 1.8, force: true });
  }, { signal });

  /* --------------------------------- clock -------------------------------- */
  const clock = one(".clock");
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const tick = () => { clock.textContent = time.format(new Date()); };
  tick();
  const clockTimer = setInterval(tick, 1000);
  cleanups.push(() => clearInterval(clockTimer));

  /* --------------------------------- frame -------------------------------- */
  const resize = () => {
    W = innerWidth;
    H = innerHeight;
    globe.resize();
    scene?.resize();
    dirty = true;
  };
  addEventListener("resize", resize, { signal });

  const raise = (els: HTMLElement[], k: number) => {
    els.forEach((el, i) => {
      const y = (1 - expoOut(clamp(k * 1.6 - (i * 0.6) / els.length))) * 135;
      el.style.transform = `translateY(${y}%)`;
    });
  };

  const paintHeader = (y: number) => {
    let under = tones[0];
    for (const el of tones) {
      const r = el.getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) under = el;
    }
    const f = flood.getBoundingClientRect();
    const gold = under === hero && (still ? f.top <= 36 && f.bottom > 36 : Number(flood.style.opacity) > 0.5);
    const bg = gold ? "#C89B3B" : under.dataset.bg!;
    bar.style.setProperty("--tb", bg);
    bar.style.setProperty("--tc", gold ? "#2A201A" : under.dataset.fg!);
    barStar.style.fill = bg === "#C89B3B" ? "#964C37" : "";
    if (Math.abs(y - headerY) > 4) {
      bar.classList.toggle("hide", y > headerY && y > H * 0.5 && !bar.classList.contains("open"));
      headerY = y;
    }
    bar.classList.toggle("solid", y > H * 0.5 && under !== hero);
  };

  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (start < 0) start = ms;
    now = (ms - start) / 1000;
    lenis?.raf(ms);
    const y = scrollY;
    const speed = Math.abs(y - lastY);
    lastY = y;

    const h = hero.getBoundingClientRect();
    if (h.bottom > 0 && (!still || dirty)) {
      const p = still ? 0 : clamp(-h.top / (h.height - H));
      scene?.draw(still ? STILL_POSE : now - sceneStart, p, pointer.x, pointer.y);
      if (!still) {
        headline.forEach((el, i) => {
          el.style.transform = `translateY(${inOut(step(0.03 + i * 0.02, 0.17 + i * 0.02, p)) * -135}%)`;
        });
        side.style.opacity = String(1 - step(0.03, 0.12, p));
        const fill = step(0.735, 0.8, p);
        flood.style.opacity = String(fill);
        flood.style.visibility = fill > 0 ? "visible" : "hidden";
        raise(statement, step(0.78, 0.96, p));
      }
    }

    if (!still) {
      panels.forEach((panel, i) => {
        const r = panel.el.getBoundingClientRect();
        if (r.top >= H || r.bottom <= 0) return;
        raise(panel.letters, step(0.72, 0.02, r.top / H));
        const next = panels[i + 1]?.el.getBoundingClientRect().top ?? Infinity;
        const covered = clamp(1 - next / H);
        panel.inner.style.transform = `translateY(${covered * -7}%) scale(${1 - covered * 0.08})`;
        panel.shade.style.opacity = String(covered * 0.55);
      });
      for (const { el, inner } of pictures) {
        const r = el.getBoundingClientRect();
        if (r.top < H && r.bottom > 0) {
          inner.style.transform = `translateY(${((r.top + r.height / 2) / H - 0.5) * -9}%) scale(1.02)`;
        }
      }
      if (trail.on) {
        const w = peek.offsetWidth, ph = peek.offsetHeight, dx = pointer.cx - trail.x;
        trail.x += dx * 0.11;
        trail.y += (pointer.cy - trail.y) * 0.11;
        const tx = clamp(trail.x + 30, 0, W - w - 10);
        const ty = clamp(trail.y - ph / 2, 10, H - ph - 10);
        peek.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${clamp(dx * 0.035, -9, 9)}deg)`;
      }
      if (end.getBoundingClientRect().top < H) {
        tapeX = (tapeX + 1.2 + speed * 0.5) % (tape.scrollWidth / 4);
        tape.style.transform = `translate3d(${-tapeX}px,0,0)`;
      }
    }

    const g = where.getBoundingClientRect();
    if (g.top < H && g.bottom > 0 && (!still || dirty)) {
      const q = still ? 1 : clamp((H * 0.6 - g.top) / (g.height - H * 0.4));
      globe.draw(q, still ? 0 : now, still);
      if (!still) raise(city, step(0.42, 0.8, q));
      dirty = false;
    }
    paintHeader(y);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    controller.abort();
    lenis?.destroy();
    scene?.dispose();
    for (const fn of cleanups) fn();
  };
}
