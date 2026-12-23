import React, { useEffect, useRef } from "react";
import { soundSynth } from "../services/soundSynth";

interface AmbientBackgroundProps {
  activeTheme: string; // "gold" | "emerald" | "sapphire" | "ruby"
}

// Map the premium themes to RGB colors
const THEME_COLORS: { [key: string]: { r: number; g: number; b: number; hex: string } } = {
  gold: { r: 245, g: 158, b: 11, hex: "#f59e0b" },
  emerald: { r: 16, g: 185, b: 129, hex: "#10b981" },
  sapphire: { r: 59, g: 130, b: 246, hex: "#3b82f6" },
  ruby: { r: 239, g: 68, b: 68, hex: "#ef4444" },
};

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ activeTheme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keep tracking mouse position
  const mouseRef = useRef({ x: -1000, y: -1000, targetX: -1000, targetY: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Dynamic particles list
    const particles: Particle[] = [];
    const MAX_PARTICLES = 40;

    // Interactive pointer ripples
    const ripples: Ripple[] = [];

    // Initialize particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 0.8,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.4 + 0.2,
      });
    }

    // Handles window resizing properly
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Track mouse movement
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // Catch global clicks to trigger beautiful ripples
    const handleMouseDown = (e: MouseEvent) => {
      // Don't spawn ripples if clicking form buttons directly unless appropriate
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: Math.random() * 100 + 100,
        alpha: 0.6,
        speed: 2.5,
      });
    };
    window.addEventListener("mousedown", handleMouseDown);

    // Catch global keydown events for mechanical typewriter lofi feedback click sounds and visual ripples
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Play satisfactory typewriter resonance click in real time!
      if (soundSynth.isEngineInitialized()) {
        soundSynth.triggerKeyboardClick();
      }

      // 2. Spawn a light keyboard wave at a random center bottom or screen
      const margin = 120;
      const x = Math.random() * (width - margin * 2) + margin;
      const y = height - Math.random() * 200 - 50; // emanates from lower side
      
      ripples.push({
        x,
        y,
        radius: 0,
        maxRadius: Math.random() * 120 + 80,
        alpha: 0.45,
        speed: 3.5,
      });
    };
    window.addEventListener("keydown", handleKeyDown);

    // Active animation drawing loop
    const render = () => {
      // Deep elegant cybernetic background fill
      ctx.fillStyle = "#03070d";
      ctx.fillRect(0, 0, width, height);

      // Fetch dynamic theme specifications
      const currentTheme = THEME_COLORS[activeTheme] || THEME_COLORS.gold;
      const { r, g, b } = currentTheme;

      // Call master audio synthesizer engine
      const currentSoundPressure = soundSynth.getSoundLevel(); // normalized 0.0 to 1.0
      const frequencyBuckets = soundSynth.getFrequencyLevels(); // spectrum bands

      // Easing for mouse coords tracker
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // 1. COMPLEMENTARY GLOWING MOUSE GRADIENT LIGHT
      if (mouse.x > -500) {
        const radius = 220 + currentSoundPressure * 120;
        const gradient = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          radius
        );
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.035 + currentSoundPressure * 0.05})`);
        gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.01)`);
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }

      // 2. SUBTLE PROGRAMMER DIGITAL GRID LAYOUT
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.018 + currentSoundPressure * 0.025})`;
      ctx.lineWidth = 1;
      const gridSize = 45;
      
      // Calculate dynamic warp offsets based on realtime audio wave frequencies
      const warpModifier = currentSoundPressure * 14;

      ctx.beginPath();
      // Vertical grid lines
      for (let x = 0; x < width; x += gridSize) {
        // Warp lines slightly around the mouse or sound pressure
        const xOffset = warpModifier * Math.sin((x + animationFrameId) * 0.004);
        ctx.moveTo(x + xOffset, 0);
        ctx.lineTo(x + xOffset, height);
      }
      // Horizontal grid lines
      for (let y = 0; y < height; y += gridSize) {
        const yOffset = warpModifier * Math.cos((y + animationFrameId) * 0.004);
        ctx.moveTo(0, y + yOffset);
        ctx.lineTo(width, y + yOffset);
      }
      ctx.stroke();

      // 3. AMBIENT DRIFTING STAR PARTICLES
      particles.forEach((p) => {
        // Move particles - float faster if music is loud
        const speedBoost = 1.0 + currentSoundPressure * 2.8;
        p.x += p.speedX * speedBoost;
        p.y += p.speedY * speedBoost;

        // Wrap around borders
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Interactive gravity pull from cursor
        if (mouse.x > -500) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) {
            const pullStrength = (180 - dist) * 0.0001;
            p.x += dx * pullStrength;
            p.y += dy * pullStrength;
          }
        }

        // Draw particle node
        const displayAlpha = p.alpha * (0.6 + currentSoundPressure * 0.4);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${displayAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.0 + currentSoundPressure * 0.8), 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      });

      // 4. REAL-TIME FAINT AUDIO SPEAKER WAVE SPECTRUM (At screen base)
      if (frequencyBuckets.length > 0 && currentSoundPressure > 0.005) {
        ctx.beginPath();
        const barWidth = width / frequencyBuckets.length;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.06)`;
        ctx.lineWidth = 2.5;

        for (let i = 0; i < frequencyBuckets.length; i++) {
          const amplitude = frequencyBuckets[i] * 40 * (0.7 + Math.random() * 0.3);
          const barX = i * barWidth;
          const barY = height - amplitude;

          if (i === 0) {
            ctx.moveTo(barX, height);
            ctx.lineTo(barX, barY);
          } else {
            ctx.lineTo(barX, barY);
          }
        }
        ctx.lineTo(width, height);
        ctx.stroke();
      }

      // 5. INTERACTIVE RIPPLES DRAWING
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += rp.speed;
        rp.alpha -= 0.012; // slowly dissolve

        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        // Draw concentric cyber waves
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${rp.alpha * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.stroke();

        // Inner secondary ring
        if (rp.radius > 20) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${rp.alpha * 0.25})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius - 15, 0, Math.PI * 2);
          ctx.closePath();
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeTheme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-1000"
    />
  );
};
