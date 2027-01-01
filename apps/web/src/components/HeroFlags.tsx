"use client";
import { useEffect, useRef } from "react";

// Drawing units: two bowed poles rise from one base in the middle and lean apart.
const W = 470, H = 262, MID = W / 2;
const FLAG_H = 104, PAD = 14; // PAD: room for the wave above and below the cloth
const FRAME_MS = 1000 / 30; // enough for cloth, and light on older phones

// A pole as a curve, measured outwards from the middle: foot, bend, top.
const FOOT = [3, 252], BEND = [10, 128], TIP = [52, 18];
const pole = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * FOOT[i] + 2 * t * (1 - t) * BEND[i] + t * t * TIP[i]);
const HEM = pole(0.52); // where the cloth's lower corner meets the pole
const LEAN = Math.atan2(TIP[0] - HEM[0], HEM[1] - TIP[1]);

// Saudi Arabia always flies to the right and Bangladesh to the left, in every language. The Saudi flag
// carries the shahada, so its picture is never mirrored. Bangladesh's disc sits nearer its own pole.
const FLAGS = [
  { src: "/flags/sa.svg", ratio: 3 / 2, side: 1, phase: 0 },
  { src: "/flags/bd.svg", ratio: 5 / 3, side: -1, phase: 1.7 },
] as const;

/** The Saudi and Bangladeshi flags waving on two bowed poles that grow from one base. */
export function HeroFlags({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wave = document.createElement("canvas");
    const wctx = wave.getContext("2d");
    if (!wctx) return;
    const images = FLAGS.map(() => new Image());
    let cloths: (HTMLCanvasElement | null)[] = FLAGS.map(() => null);
    let scale = 1, raf = 0, last = 0, visible = false;

    const drawFlag = (i: number, ms: number) => {
      const cloth = cloths[i];
      if (!cloth) return;
      const { side, phase } = FLAGS[i];
      const t = ms / 1000 + phase, pad = PAD * scale, step = 2;
      // Wave the cloth upright first, then lay it against the leaning pole in one piece (no seams).
      wave.width = cloth.width;
      wave.height = Math.round(cloth.height + pad * 2);
      for (let x = 0; x < cloth.width; x += step) {
        const w = Math.min(step, cloth.width - x);
        const u = (side > 0 ? x : cloth.width - x) / cloth.width; // distance from the pole
        const loose = Math.min(1, u * 1.6);
        const a = u * 9 - t * 3.2, b = u * 15 - t * 4.6;
        const y = pad + loose * (6 * Math.sin(a) + 2 * Math.sin(b)) * scale;
        const slope = loose * (Math.cos(a) * 0.75 + Math.cos(b) * 0.25);
        wctx.drawImage(cloth, x, 0, w, cloth.height, x, y, w, cloth.height);
        wctx.fillStyle = slope > 0 ? `rgba(0,0,0,${slope * 0.28})` : `rgba(255,255,255,${-slope * 0.16})`;
        wctx.fillRect(x, y, w, cloth.height);
      }
      ctx.setTransform(1, 0, 0, 1, (MID + side * TIP[0]) * scale, TIP[1] * scale);
      ctx.rotate(side * LEAN);
      ctx.drawImage(wave, side > 0 ? 0 : -wave.width, 4 * scale - pad);
    };

    const draw = (ms: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      FLAGS.forEach((_, i) => drawFlag(i, ms));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.lineCap = "round";
      for (const { side } of FLAGS) {
        const at = ([x, y]: number[]) => [MID + side * x, y] as [number, number];
        for (const [color, width, shift] of [["#8FA5BB", 5.5, 0], ["#F4F8FC", 2.4, -1]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          const [fx, fy] = at(FOOT), [bx, by] = at(BEND), [tx, ty] = at(TIP);
          ctx.moveTo(fx + shift, fy);
          ctx.quadraticCurveTo(bx + shift, by, tx + shift, ty);
          ctx.stroke();
        }
        ctx.fillStyle = "#F4F8FC";
        ctx.beginPath();
        ctx.arc(...at([TIP[0] + 2, TIP[1] - 6]), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const stone = ctx.createLinearGradient(0, H - 22, 0, H);
      stone.addColorStop(0, "#F4F8FC");
      stone.addColorStop(1, "#8FA5BB");
      ctx.fillStyle = stone;
      ctx.beginPath();
      ctx.ellipse(MID, H - 4, 22, 17, 0, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(MID - 34, H - 6, 68, 6, 3);
      ctx.fill();
    };
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      if (ms - last < FRAME_MS - 2) return;
      last = ms;
      draw(ms);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      if (visible && !still.matches) raf = requestAnimationFrame(tick);
      else draw(last);
    };
    const resize = () => {
      if (!canvas.clientWidth) return;
      scale = (canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)) / W;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      cloths = FLAGS.map(({ ratio, side }, i) => {
        if (!images[i].naturalWidth) return null;
        const c = document.createElement("canvas");
        c.width = Math.round(FLAG_H * ratio * scale);
        c.height = Math.round(FLAG_H * scale);
        const cctx = c.getContext("2d");
        if (cctx) cctx.imageSmoothingQuality = "high";
        if (side < 0) cctx?.setTransform(-1, 0, 0, 1, c.width, 0); // only Bangladesh: pole on the right
        cctx?.drawImage(images[i], 0, 0, c.width, c.height);
        return c;
      });
      update();
    };
    const sizes = new ResizeObserver(resize);
    const views = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    images.forEach((img, i) => { img.onload = resize; img.src = FLAGS[i].src; });
    sizes.observe(canvas);
    views.observe(canvas);
    still.addEventListener("change", update);
    return () => {
      images.forEach((img) => { img.onload = null; });
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);
  return <canvas ref={ref} className="hero-flags" width={W} height={H} role="img" aria-label={label} />;
}
