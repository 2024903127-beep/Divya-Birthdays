/* =============================================
   confetti.js — Celebration confetti system
   ============================================= */

window.Confetti = (function() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return { launch: () => {} };

  const ctx = canvas.getContext('2d');
  let pieces = [];
  let running = false;

  const SHAPES = ['rect', 'circle', 'star'];
  const COLORS = [
    '#ff5fa0', '#ffd166', '#b48fef',
    '#72efdd', '#ff9966', '#ffffff',
    '#ff99cc', '#ffe066',
  ];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createPiece(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 8 + 3;
    return {
      x, y,
      vx: Math.cos(angle) * speed * (0.5 + Math.random()),
      vy: Math.sin(angle) * speed - 6,
      gravity: 0.25,
      size: Math.random() * 8 + 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 12,
      opacity: 1,
      decay: Math.random() * 0.008 + 0.005,
    };
  }

  function drawStar(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function animate() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces = pieces.filter(p => p.opacity > 0.01);

    pieces.forEach(p => {
      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rot += p.rotSpeed;
      p.opacity -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.5);
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawStar(ctx, p.size / 2);
        ctx.fill();
      }

      ctx.restore();
    });

    if (pieces.length > 0) {
      requestAnimationFrame(animate);
    } else {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function launch(options = {}) {
    const {
      count = 100,
      x = canvas.width / 2,
      y = canvas.height / 3,
    } = options;

    for (let i = 0; i < count; i++) {
      const jx = x + (Math.random() - 0.5) * 80;
      const jy = y + (Math.random() - 0.5) * 40;
      pieces.push(createPiece(jx, jy));
    }

    if (!running) {
      running = true;
      requestAnimationFrame(animate);
    }
  }

  // Burst from multiple points
  function burst() {
    launch({ count: 60, x: canvas.width * 0.25, y: canvas.height * 0.3 });
    setTimeout(() => launch({ count: 60, x: canvas.width * 0.75, y: canvas.height * 0.25 }), 150);
    setTimeout(() => launch({ count: 40, x: canvas.width * 0.5,  y: canvas.height * 0.2  }), 300);
  }

  return { launch, burst };
})();
