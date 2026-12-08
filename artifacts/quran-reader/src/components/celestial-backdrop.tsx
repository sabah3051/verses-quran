import { useEffect, useRef } from "react";

interface StarParticle {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
  isSpiked?: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

export function CelestialBackdrop({ paused = false }: { paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const palette = [
      "251, 248, 241", // warm starlight cream
      "245, 214, 168", // golden cosmic dust
      "225, 173, 193", // rose-mauve nebula
      "174, 214, 248", // blue giant starlight
      "189, 232, 216", // ionized emerald
    ];

    const maxR = Math.hypot(width, height) * 0.72;
    const stars: StarParticle[] = [];
    for (let i = 0; i < 240; i++) {
      const arm = i % 3;
      const distNorm = Math.pow(Math.random(), 0.75);
      const radius = 40 + distNorm * maxR;
      const spiralOffset = distNorm * 4.1 + (arm * Math.PI * 2) / 3;
      const scatter = (Math.random() - 0.5) * (0.65 + distNorm * 1.15);
      stars.push({
        angle: spiralOffset + scatter,
        radius,
        speed: (0.00014 + (1 - distNorm) * 0.00038) * (0.7 + Math.random() * 0.6),
        size: Math.random() < 0.06 ? 2.0 + Math.random() * 1.3 : 0.55 + Math.random() * 1.3,
        alpha: 0.25 + Math.random() * 0.75,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)],
        isSpiked: i < 6,
      });
    }

    const meteors: Meteor[] = [];
    let tick = 0;
    let orbitT = 0.65; // deterministic starting orbital phase so celestial bodies are immediately visible

    const drawJWSTSpike = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.lineWidth = 0.8;
      const len = r * 7.2;
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 3);
        const grad = ctx.createLinearGradient(-len, 0, len, 0);
        grad.addColorStop(0, `rgba(${color}, 0)`);
        grad.addColorStop(0.5, `rgba(${color}, ${alpha})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
        ctx.restore();
      }
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.4);
      glow.addColorStop(0, `rgba(255, 252, 244, ${alpha})`);
      glow.addColorStop(0.42, `rgba(${color}, ${alpha * 0.45})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawRingedPlanet = (x: number, y: number, radius: number, moonAngle: number) => {
      ctx.save();
      ctx.translate(x, y);

      // Soft planetary atmospheric halo
      const halo = ctx.createRadialGradient(0, 0, radius * 0.6, 0, 0, radius * 2.5);
      halo.addColorStop(0, "rgba(245, 214, 168, 0.22)");
      halo.addColorStop(0.55, "rgba(143, 90, 110, 0.12)");
      halo.addColorStop(1, "rgba(143, 90, 110, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Back half of tilted rings
      ctx.save();
      ctx.rotate(-0.34);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.35, radius * 0.56, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = "rgba(245, 214, 168, 0.36)";
      ctx.lineWidth = radius * 0.26;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.9, radius * 0.44, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = "rgba(225, 173, 193, 0.28)";
      ctx.lineWidth = radius * 0.12;
      ctx.stroke();
      ctx.restore();

      // Planet sphere (lit upper-left crescent + deep shadow side)
      const sphere = ctx.createRadialGradient(
        -radius * 0.38,
        -radius * 0.35,
        radius * 0.1,
        0,
        0,
        radius * 1.15,
      );
      sphere.addColorStop(0, "#F6E2C4");
      sphere.addColorStop(0.38, "#B98574");
      sphere.addColorStop(0.72, "#4F2838");
      sphere.addColorStop(1, "#120E1D");
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Front half of tilted rings (passing in front of planet)
      ctx.save();
      ctx.rotate(-0.34);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.35, radius * 0.56, 0, 0, Math.PI);
      ctx.strokeStyle = "rgba(248, 224, 184, 0.52)";
      ctx.lineWidth = radius * 0.26;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.9, radius * 0.44, 0, 0, Math.PI);
      ctx.strokeStyle = "rgba(251, 248, 241, 0.34)";
      ctx.lineWidth = radius * 0.08;
      ctx.stroke();
      ctx.restore();

      // Orbiting moon around the ringed planet
      const mx = Math.cos(moonAngle) * radius * 3.1;
      const my = Math.sin(moonAngle) * radius * 1.05;
      ctx.fillStyle = "rgba(251, 248, 241, 0.9)";
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(2.2, radius * 0.12), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawCrescentPlanet = (x: number, y: number, radius: number, satelliteAngle: number) => {
      ctx.save();
      ctx.translate(x, y);

      // Subtle atmospheric aura
      const glow = ctx.createRadialGradient(-radius * 0.4, -radius * 0.2, radius * 0.2, 0, 0, radius * 2.2);
      glow.addColorStop(0, "rgba(174, 214, 248, 0.24)");
      glow.addColorStop(0.6, "rgba(174, 214, 248, 0.06)");
      glow.addColorStop(1, "rgba(174, 214, 248, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Planet disc with backlit sapphire-silver crescent rim
      const body = ctx.createRadialGradient(
        -radius * 0.45,
        -radius * 0.35,
        radius * 0.08,
        radius * 0.15,
        radius * 0.15,
        radius * 1.15,
      );
      body.addColorStop(0, "#EBF4FF");
      body.addColorStop(0.28, "#8FB4D8");
      body.addColorStop(0.64, "#1E2B48");
      body.addColorStop(1, "#090D1A");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Faint hairline orbital ring for its small moon
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.85, radius * 0.72, 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 248, 241, 0.12)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      const sx = Math.cos(satelliteAngle) * radius * 1.85;
      const sy = Math.sin(satelliteAngle) * radius * 0.72;
      const rx = sx * Math.cos(0.35) - sy * Math.sin(0.35);
      const ry = sx * Math.sin(0.35) + sy * Math.cos(0.35);
      ctx.fillStyle = "rgba(245, 214, 168, 0.9)";
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.54;
      const cy = height * 0.46;

      if (!paused) {
        tick += 1;
        orbitT += 0.0014;
      }

      // Faint grand celestial orbital tracks across the sky
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.strokeStyle = "rgba(251, 248, 241, 0.065)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, width * 0.42, height * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, width * 0.31, height * 0.24, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbiting stars & spiral cosmic dust
      for (const s of stars) {
        if (!paused) {
          s.angle += s.speed;
          s.twinklePhase += s.twinkleSpeed;
        }
        const x = cx + Math.cos(s.angle) * s.radius;
        const y = cy + Math.sin(s.angle) * s.radius * 0.62;
        if (x < -30 || x > width + 30 || y < -30 || y > height + 30) continue;

        const twinkle = 0.56 + 0.44 * Math.sin(s.twinklePhase);
        const a = Math.min(1, s.alpha * twinkle);
        if (s.isSpiked) {
          drawJWSTSpike(x, y, s.size, a, s.color);
        } else {
          ctx.fillStyle = `rgba(${s.color}, ${a})`;
          ctx.beginPath();
          ctx.arc(x, y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Celestial Body 1: Ringed gas giant slowly gliding along outer celestial arc
      const p1Angle = -0.58 + Math.sin(orbitT * 0.45) * 0.22;
      const p1X = cx + Math.cos(p1Angle) * Math.min(width * 0.42, 540);
      const p1Y = cy + Math.sin(p1Angle) * Math.min(height * 0.34, 270);
      drawRingedPlanet(p1X, p1Y, Math.min(width * 0.028, 34), orbitT * 2.2);

      // Celestial Body 2: Sapphire crescent planet & moon drifting on lower-left orbital arc
      const p2Angle = 2.68 + Math.cos(orbitT * 0.38) * 0.18;
      const p2X = cx + Math.cos(p2Angle) * Math.min(width * 0.43, 550);
      const p2Y = cy + Math.sin(p2Angle) * Math.min(height * 0.34, 270);
      drawCrescentPlanet(p2X, p2Y, Math.min(width * 0.02, 24), -orbitT * 2.8);

      // Occasional delicate meteor streak
      if (!paused && tick % 240 === 60 && meteors.length < 2) {
        meteors.push({
          x: width * (0.12 + Math.random() * 0.58),
          y: height * (0.04 + Math.random() * 0.24),
          vx: 4.4 + Math.random() * 2.4,
          vy: 1.7 + Math.random() * 1.4,
          length: 82 + Math.random() * 55,
          life: 0,
          maxLife: 48,
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        if (!paused) {
          m.x += m.vx;
          m.y += m.vy;
          m.life += 1;
        }
        const progress = m.life / m.maxLife;
        const opacity = Math.sin(progress * Math.PI) * 0.72;
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * (m.length / 6),
          m.y - m.vy * (m.length / 6),
        );
        grad.addColorStop(0, `rgba(251, 248, 241, ${opacity})`);
        grad.addColorStop(0.4, `rgba(225, 173, 193, ${opacity * 0.55})`);
        grad.addColorStop(1, "rgba(251, 248, 241, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * (m.length / 6), m.y - m.vy * (m.length / 6));
        ctx.stroke();

        if (m.life >= m.maxLife) {
          meteors.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [paused]);

  const galaxySrc = `${import.meta.env.BASE_URL}nasa-galaxy-nebula.png`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#050710] pointer-events-none"
    >
      <img
        src={galaxySrc}
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-88"
        style={{
          animation: paused ? "none" : "versesGalaxyDrift 56s ease-in-out infinite",
          filter: "saturate(1.1) contrast(1.06)",
        }}
      />
      <img
        src={galaxySrc}
        alt=""
        className="absolute inset-0 w-full h-full object-cover mix-blend-screen"
        style={{
          animation: paused ? "none" : "versesNebulaOrbit 82s ease-in-out infinite",
          filter: "hue-rotate(-10deg) blur(10px)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 54% 38%, rgba(5, 7, 16, 0.14) 0%, rgba(5, 7, 16, 0.54) 68%, rgba(4, 6, 14, 0.8) 100%)",
        }}
      />
    </div>
  );
}
