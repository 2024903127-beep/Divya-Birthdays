/* =============================================
   wishes.js — Birthday Wishes Page
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Launch confetti on arrival ----
  setTimeout(() => {
    if (window.Confetti) window.Confetti.burst();
  }, 600);

  // ---- Scroll-triggered verse animations ----
  const verses = document.querySelectorAll('[data-verse]');
  const verseObserver = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 120);
        verseObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  verses.forEach(v => verseObserver.observe(v));

  // ---- Floating hearts ----
  const heartsContainer = document.getElementById('floatingHearts');
  const HEARTS = ['🌸', '💖', '✨', '💕', '🌺', '💗', '⭐', '🌷'];

  function spawnHeart() {
    if (!heartsContainer) return;
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = (Math.random() * 14 + 10) + 'px';
    const duration = Math.random() * 6 + 6;
    heart.style.animationDuration = duration + 's';
    heart.style.animationDelay    = Math.random() * 2 + 's';
    heartsContainer.appendChild(heart);
    setTimeout(() => heart.remove(), (duration + 2) * 1000);
  }

  // Spawn hearts continuously
  setInterval(spawnHeart, 800);
  // Initial burst
  for (let i = 0; i < 6; i++) {
    setTimeout(spawnHeart, i * 200);
  }

  // ---- Nav scroll ----
  const nav = document.getElementById('siteNav');
  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // ---- Wishes headline shimmer on hover ----
  const headline = document.querySelector('.wishes-headline');
  if (headline) {
    headline.addEventListener('mouseenter', () => {
      if (window.Confetti) window.Confetti.launch({ count: 30 });
    });
  }

});
