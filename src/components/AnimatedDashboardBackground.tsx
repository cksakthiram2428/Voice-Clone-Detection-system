import React, { useEffect, useRef } from 'react';

export const AnimatedDashboardBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    const particleCount = Math.min(28, Math.floor(width / 44));
    const colors = [
      'rgba(45, 212, 191, 0.36)',
      'rgba(11, 122, 107, 0.38)',
      'rgba(153, 246, 228, 0.25)',
      'rgba(16, 185, 129, 0.28)'
    ];

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.8 + 1.0,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.015 + Math.random() * 0.02
    }));

    let time = 0;

    const drawFrame = () => {
      time += prefersReduced ? 0.002 : 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseHeight = height * (0.28 + w * 0.24);
        const amplitude = 16 + w * 10;
        const freq = 0.0024 + w * 0.0008;
        const speed = time * (0.7 + w * 0.35);

        ctx.moveTo(0, baseHeight);
        for (let x = 0; x <= width; x += 14) {
          const y = baseHeight + Math.sin(x * freq + speed) * amplitude * Math.cos(time * 0.25 + w);
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle =
          w === 0
            ? 'rgba(45, 212, 191, 0.08)'
            : w === 1
            ? 'rgba(11, 122, 107, 0.07)'
            : 'rgba(153, 246, 228, 0.05)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.14;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(94, 234, 212, ${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.pulseSpeed;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }
        const currentRadius = Math.max(0.6, p.radius + Math.sin(p.phase) * 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      if (!prefersReduced) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 rounded-2xl">
      <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#0B7A6B]/18 blur-[95px]" />
      <div className="absolute -bottom-24 right-0 w-80 h-80 rounded-full bg-[#14B8A6]/10 blur-[90px]" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block opacity-75" />
    </div>
  );
};
