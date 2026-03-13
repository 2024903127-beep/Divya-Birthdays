/* =============================================
   landing.js — Landing Page Interactions
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- NAV scroll behavior ----
  const nav = document.getElementById('siteNav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Staggered entrance animations ----
  const animEls = document.querySelectorAll('[data-animate]');
  animEls.forEach(el => {
    const delay = parseInt(el.dataset.delay || '0');
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.8s ${delay}ms cubic-bezier(0.22,1,0.36,1),
                           transform 0.8s ${delay}ms cubic-bezier(0.22,1,0.36,1)`;
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 100 + delay);
  });

  // ---- SURPRISE BOX ----
  const box       = document.getElementById('surpriseBox');
  const backdrop  = document.getElementById('modalBackdrop');
  const modalClose= document.getElementById('modalClose');
  const stayBtn   = document.getElementById('stayBtn');

  if (box && backdrop) {
    const openModal = () => {
      box.classList.add('opening');
      backdrop.classList.add('open');
      setTimeout(() => {
        if (window.Confetti) window.Confetti.burst();
      }, 300);
    };

    box.addEventListener('click', openModal);
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); }
    });

    const closeModal = () => {
      backdrop.classList.remove('open');
      box.classList.remove('opening');
    };

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (stayBtn)    stayBtn.addEventListener('click', closeModal);

    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });

    // ESC key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  // ---- Scroll-triggered animations (IntersectionObserver) ----
  const scrollEls = document.querySelectorAll('.cta-card, .teaser-strip');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  scrollEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.7s ${i * 100}ms cubic-bezier(0.22,1,0.36,1),
                           transform 0.7s ${i * 100}ms cubic-bezier(0.22,1,0.36,1)`;
    io.observe(el);
  });

  // ---- Floating photo parallax (subtle) ----
  const floatCards = document.querySelectorAll('.float-card');
  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    floatCards.forEach((card, i) => {
      const depth = (i % 2 === 0) ? 10 : 6;
      const tx = dx * depth;
      const ty = dy * depth;
      card.style.transform = `rotate(${card.style.getPropertyValue('--rot') || 0}) translate(${tx}px, ${ty}px)`;
    });
  }, { passive: true });

});
