"use client";
import { useEffect, useRef } from "react";

// Drawing units: a 220 x 210 box with the pole on the left and the flag flying to the right.
const W = 220, H = 210, POLE = 8, TOP = 24, FLAG_H = 122;
const FRAME_MS = 1000 / 30; // enough for cloth, and light on older phones

/** One waving flag. The picture is only shifted up and down in thin columns, never mirrored. */
function WavingFlag({ src, ratio, phase }: { src: string; ratio: number; phase: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const flagW = FLAG_H * ratio;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const img = new Image();
    let cloth: HTMLCanvasElement | null = null;
    let scale = 1, raf = 0, last = 0, visible = false;

    const draw = (ms: number) => {
      if (!cloth) return;
      const t = ms / 1000 + phase;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const step = 2;
      for (let x = 0; x < cloth.width; x += step) {
        const u = x / cloth.width;
        const loose = Math.min(1, u * 1.6); // held still at the pole
        const a = u * 9 - t * 3.2, b = u * 15 - t * 4.6;
        const dy = loose * (6 * Math.sin(a) + 2 * Math.sin(b)) * scale;
        const slope = loose * (Math.cos(a) * 0.75 + Math.cos(b) * 0.25);
        const w = Math.min(step, cloth.width - x);
        const dx = Math.round(POLE * scale) + x, y = TOP * scale + dy;
        ctx.drawImage(cloth, x, 0, w, cloth.height, dx, y, w, cloth.height);
        ctx.fillStyle = slope > 0 ? `rgba(0,0,0,${slope * 0.28})` : `rgba(255,255,255,${-slope * 0.16})`;
        ctx.fillRect(dx, y, w, cloth.height);
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const metal = ctx.createLinearGradient(2, 0, 8, 0);
      metal.addColorStop(0, "#F4F8FC");
      metal.addColorStop(1, "#8FA5BB");
      ctx.fillStyle = metal;
      ctx.fillRect(3, 12, 5, H - 12);
      ctx.beginPath();
      ctx.arc(5.5, 8, 5.5, 0, Math.PI * 2);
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
      if (!cloth) return;
      if (visible && !still.matches) raf = requestAnimationFrame(tick);
      else draw(last);
    };
    const resize = () => {
      if (!img.naturalWidth || !canvas.clientWidth) return;
      scale = (canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)) / W;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      cloth = document.createElement("canvas");
      cloth.width = Math.round(flagW * scale);
      cloth.height = Math.round(FLAG_H * scale);
      const c = cloth.getContext("2d");
      if (c) c.imageSmoothingQuality = "high";
      c?.drawImage(img, 0, 0, cloth.width, cloth.height);
      update();
    };
    const sizes = new ResizeObserver(resize);
    const views = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    img.onload = resize;
    img.src = src;
    sizes.observe(canvas);
    views.observe(canvas);
    still.addEventListener("change", update);
    return () => {
      img.onload = null;
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      still.removeEventListener("change", update);
    };
  }, [src, ratio, phase]);
  return <canvas ref={ref} width={W} height={H} />;
}

/** The Saudi and Bangladeshi flags side by side under the hero text. */
export function HeroFlags({ label }: { label: string }) {
  return (
    <div className="hero-flags" role="img" aria-label={label}>
      <WavingFlag src="/flags/sa.svg" ratio={3 / 2} phase={0} />
      <WavingFlag src="/flags/bd.svg" ratio={5 / 3} phase={1.7} />
    </div>
  );
}
