/* =============================================
   particles.js — Floating particle canvas
   ============================================= */
(function() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];

  const COLORS = [
    'rgba(255,95,160,',
    'rgba(255,209,102,',
    'rgba(180,143,239,',
    'rgba(114,239,221,',
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      size: Math.random() * 2.5 + 0.5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.1,
      life: 0,
      maxLife: Math.random() * 400 + 200,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, createParticle);
    // Stagger initial lifetimes
    particles.forEach(p => { p.life = Math.random() * p.maxLife; });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach((p, i) => {
      p.life++;
      if (p.life >= p.maxLife) {
        particles[i] = createParticle();
        return;
      }

      const progress = p.life / p.maxLife;
      const fade = progress < 0.1 ? progress / 0.1
                 : progress > 0.8 ? (1 - progress) / 0.2
                 : 1;

      p.x += p.vx;
      p.y += p.vy;

      // Gentle oscillation
      p.x += Math.sin(p.life * 0.02) * 0.3;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color + (p.alpha * fade) + ')';
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  init();
  draw();
  window.addEventListener('resize', resize);
})();
