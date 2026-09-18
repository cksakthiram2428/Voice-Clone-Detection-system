import React, { useEffect, useRef } from 'react';

export const AnimatedDashboardBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Neural particle nodes for cyber audio lattice
    const particleCount = Math.min(36, Math.floor(width / 35));
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      phase: number;
      pulseSpeed: number;
    }> = [];

    const colors = [
      'rgba(59, 130, 246, 0.45)', // Blue
      'rgba(99, 102, 241, 0.40)', // Indigo
      'rgba(168, 85, 247, 0.35)', // Purple
      'rgba(14, 165, 233, 0.40)', // Sky
      'rgba(16, 185, 129, 0.35)', // Emerald
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03
      });
    }

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw flowing acoustic wave ribs in background
      const waveCount = 3;
      for (let w = 0; w < waveCount; w++) {
        ctx.beginPath();
        const baseHeight = height * (0.28 + w * 0.24);
        const amplitude = 18 + w * 12;
        const freq = 0.002 + w * 0.001;
        const speed = time * (0.8 + w * 0.4);

        ctx.moveTo(0, baseHeight);
        for (let x = 0; x <= width; x += 12) {
          const y = baseHeight + Math.sin(x * freq + speed) * amplitude * Math.cos(time * 0.3 + w);
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = w === 0 
          ? 'rgba(56, 189, 248, 0.05)' 
          : w === 1 
          ? 'rgba(99, 102, 241, 0.04)' 
          : 'rgba(236, 72, 153, 0.03)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 2. Connect nearby particles with subtle neural filament lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.18;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(147, 197, 253, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // 3. Update & render particles with pulsating soft glow
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.pulseSpeed;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const currentRadius = p.radius + Math.sin(p.phase) * 0.8;

        // Particle Core
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, currentRadius), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 rounded-2xl">
      {/* Dynamic Ambient Aura Orbs (CSS Keyframe Floaters) */}
      <div 
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/15 blur-[90px] animate-pulse duration-1000"
        style={{ animationDuration: '6s' }}
      />
      <div 
        className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-indigo-600/12 blur-[80px] animate-pulse"
        style={{ animationDuration: '8s', animationDelay: '1.5s' }}
      />
      <div 
        className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-purple-600/10 blur-[100px] animate-pulse"
        style={{ animationDuration: '7s', animationDelay: '3s' }}
      />
      <div 
        className="absolute bottom-10 right-1/3 w-72 h-72 rounded-full bg-emerald-600/10 blur-[85px] animate-pulse"
        style={{ animationDuration: '9s', animationDelay: '4.5s' }}
      />

      {/* Cyber Acoustic Mesh Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Real-time HTML5 Canvas Particle Engine */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full block opacity-75"
      />
    </div>
  );
};
