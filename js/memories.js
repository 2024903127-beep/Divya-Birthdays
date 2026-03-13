/* =============================================
   memories.js — Story Viewer Controller
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  const cards      = document.querySelectorAll('.story-card');
  const endCard    = document.getElementById('storyEndCard');
  const track      = document.getElementById('progressTrack');
  const thumbStrip = document.getElementById('thumbStrip');
  const countEl    = document.getElementById('currentMemoryNum');
  const total      = cards.length;

  let current = 0;

  // ---- Build progress pips ----
  for (let i = 0; i < total; i++) {
    const pip = document.createElement('div');
    pip.className = 'progress-pip';
    pip.setAttribute('data-index', i);
    pip.title = `Memory ${i + 1}`;
    pip.addEventListener('click', () => goTo(i));
    track.appendChild(pip);
  }

  // ---- Build thumbnail strip ----
  cards.forEach((card, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.setAttribute('data-index', i);
    thumb.setAttribute('title', `Memory ${i + 1}`);

    const img = card.querySelector('img');
    if (img) {
      const tImg = document.createElement('img');
      tImg.src = img.src;
      tImg.alt = '';
      thumb.appendChild(tImg);
    } else {
      const type = card.dataset.type;
      thumb.textContent = type === 'video' ? '🎬' : '📸';
    }

    thumb.addEventListener('click', () => goTo(i));
    thumbStrip.appendChild(thumb);
  });

  // ---- Core navigation ----
  function goTo(index) {
    // Bounds
    if (index < 0 || index >= total) return;

    // Hide all cards
    cards.forEach(c => c.classList.remove('active'));
    if (endCard) endCard.classList.remove('active');

    // Show target
    cards[index].classList.add('active');
    current = index;

    // Update counter
    if (countEl) countEl.textContent = index + 1;

    // Update pips
    const pips = track.querySelectorAll('.progress-pip');
    pips.forEach((p, i) => {
      p.className = 'progress-pip' +
        (i < index  ? ' done'    :
         i === index ? ' current' : '');
    });

    // Update thumbnails
    const thumbs = thumbStrip.querySelectorAll('.thumb');
    thumbs.forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });

    // Scroll card into view smoothly
    cards[index].scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Pause any playing videos on the old card
    document.querySelectorAll('.story-card video').forEach(v => v.pause());
  }

  function goToEnd() {
    cards.forEach(c => c.classList.remove('active'));
    if (endCard) {
      endCard.classList.add('active');
      endCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // All pips done
    const pips = track.querySelectorAll('.progress-pip');
    pips.forEach(p => p.className = 'progress-pip done');

    // Confetti
    if (window.Confetti) window.Confetti.burst();
  }

  function restartStories() {
    goTo(0);
  }

  // ---- Expose globally for onclick in HTML ----
  window.nextStory = () => {
    if (current < total - 1) goTo(current + 1);
  };
  window.prevStory = () => {
    if (current > 0) goTo(current - 1);
  };
  window.goToEnd   = goToEnd;
  window.restartStories = restartStories;

  // ---- Keyboard navigation ----
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') window.nextStory();
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp'  ) window.prevStory();
  });

  // ---- Swipe support ----
  let touchStartX = 0;
  document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? window.nextStory() : window.prevStory();
    }
  }, { passive: true });

  // ---- Nav scroll ----
  const nav = document.getElementById('siteNav');
  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // ---- Init ----
  goTo(0);
});
