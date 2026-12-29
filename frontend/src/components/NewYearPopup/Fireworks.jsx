import React, { useEffect, useRef } from "react";

const COLORS = ["#ffd166", "#ff6b35", "#ff3d68", "#5ee7ff", "#8cff7a", "#c58cff", "#ffffff"];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export default function Fireworks() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w, h, small, raf;
    let last = performance.now();
    let nextLaunch = 0;
    let rockets = [];
    let sparks = [];
    let flashes = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      small = w < 720;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      // Aim mostly at the sides and top, so content does not hide the burst
      const side = Math.random() < 0.5;
      const x = small ? rand(0.1, 0.9) * w : (side ? rand(0.05, 0.3) : rand(0.7, 0.95)) * w;
      const targetY = rand(0.08, small ? 0.22 : 0.45) * h;
      rockets.push({ x, y: h, vx: rand(-0.4, 0.4), vy: -(h - targetY) / 55, targetY, color: pick() });
    };

    const add = (x, y, angle, speed, color, extra) => {
      sparks.push({
        x, y, color,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: rand(0.012, 0.022),
        width: rand(1.2, 2.4),
        ...extra,
      });
    };

    const explode = ({ x, y, color }) => {
      const type = ["peony", "ring", "willow", "crackle"][Math.floor(Math.random() * 4)];
      const count = small ? 60 : 110;
      const power = small ? 4 : 6;
      const second = pick();

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        if (type === "ring") add(x, y, angle, power * 0.85, color);
        else if (type === "willow") add(x, y, angle, rand(1, power * 0.8), "#ffc45c", { decay: rand(0.007, 0.011) });
        else add(x, y, angle, Math.sqrt(Math.random()) * power, i % 3 ? color : second,
          { crackle: type === "crackle" });
      }
      flashes.push({ x, y, color, life: 1 });
    };

    const line = (x1, y1, x2, y2, color, width, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    observer.observe(canvas);

    const frame = (now) => {
      if (!onScreen) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      // Same speed on 60Hz and 120Hz screens
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;

      // Fade old pixels to leave glowing trails on a transparent canvas
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.22 * dt, 1)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      if (now > nextLaunch) {
        launch();
        if (!small && Math.random() < 0.35) launch();
        nextLaunch = now + rand(450, 900);
      }

      rockets = rockets.filter((r) => {
        const px = r.x, py = r.y;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        line(px, py, r.x, r.y + 8, "#ffe2a8", 2.5, 1);
        if (Math.random() < 0.6) add(r.x, r.y, rand(1.1, 2.0), rand(0.5, 1.5), "#ffb347", { decay: 0.06, width: 1 });
        if (r.y > r.targetY) return true;
        explode(r);
        return false;
      });

      flashes = flashes.filter((f) => {
        const radius = small ? 90 : 160;
        const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
        glow.addColorStop(0, f.color);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = f.life * 0.25;
        ctx.fillStyle = glow;
        ctx.fillRect(f.x - radius, f.y - radius, radius * 2, radius * 2);
        f.life -= 0.12 * dt;
        return f.life > 0;
      });

      sparks = sparks.filter((s) => {
        const px = s.x, py = s.y;
        const drag = Math.pow(0.965, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.06 * dt; // gravity
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;
        if (s.life <= 0) return false;
        line(px, py, s.x, s.y, s.color, s.width, s.life);
        if (s.crackle && s.life < 0.45 && Math.random() < 0.06) {
          line(s.x - 3, s.y, s.x + 3, s.y, "#ffffff", 1.5, 1);
          line(s.x, s.y - 3, s.x, s.y + 3, "#ffffff", 1.5, 1);
        }
        return true;
      });

      raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="ny-canvas" aria-hidden="true" />;
}