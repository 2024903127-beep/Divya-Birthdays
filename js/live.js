/* =============================================
   live.js — Live Memories Page Controller
   Uses: Supabase Storage + Realtime
   ============================================= */

document.addEventListener('DOMContentLoaded', async () => {

  // ---- Init Supabase ----
  const db = window.SupabaseDB;
  const client = db.init();
  updateConnectionStatus(!!client);

  if (db.isConfigured()) {
    document.getElementById('configBanner').style.display = 'none';
  }

  // ---- Define all slots ----
  const SLOTS = [
    { id: 'photo-1', type: 'photo', label: 'Photo 1' },
    { id: 'photo-2', type: 'photo', label: 'Photo 2' },
    { id: 'photo-3', type: 'photo', label: 'Photo 3' },
    { id: 'photo-4', type: 'photo', label: 'Photo 4' },
    { id: 'photo-5', type: 'photo', label: 'Photo 5' },
    { id: 'video-1', type: 'video', label: 'Video 1' },
    { id: 'video-2', type: 'video', label: 'Video 2' },
  ];

  // Track filled state
  const filledSlots = new Set();

  // ---- Build decorative QR patterns (visual only) ----
  SLOTS.forEach(slot => {
    buildQRPattern(`qr-${slot.id}`);
  });

  // ---- Load existing memories from Supabase ----
  if (client) {
    const memories = await db.fetchAll();
    memories.forEach(m => fillCell(m.slot_id, m.public_url, m.type));

    // Real-time subscription
    db.subscribe((row, event) => {
      if (row && row.slot_id) {
        fillCell(row.slot_id, row.public_url, row.type);
        showToast(`✨ New ${row.type} uploaded to ${row.slot_id}!`, 'success');
      }
    });

    updateConnectionStatus(true);
  }

  // ---- Hidden file inputs ----
  SLOTS.forEach(slot => {
    const input = document.createElement('input');
    input.type = 'file';
    input.id = `input-${slot.id}`;
    input.accept = slot.type === 'photo' ? 'image/*' : 'video/*';
    input.style.display = 'none';
    input.setAttribute('capture', 'environment'); // Open camera on mobile
    document.body.appendChild(input);

    input.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      await handleUpload(slot.id, slot.type, file);
      input.value = ''; // reset
    });
  });

  // ---- Trigger upload ----
  window.triggerUpload = function(slotId) {
    document.getElementById(`input-${slotId}`)?.click();
  };

  // ---- Handle upload ----
  async function handleUpload(slotId, type, file) {
    const cell = document.getElementById(`cell-${slotId}`);
    if (!cell) return;

    // Show uploading state
    cell.classList.add('uploading');
    updateConnectionStatus(true, true);
    showToast(`⏳ Uploading ${type}…`, 'info');

    let url;

    if (client && db.isConfigured()) {
      // Upload to Supabase
      const result = await db.upload(file, slotId, type);
      if (result.error) {
        cell.classList.remove('uploading');
        updateConnectionStatus(true, false);
        showToast(`❌ Upload failed: ${result.error.message}`, 'error');
        return;
      }
      url = result.url;
    } else {
      // Demo mode: use local object URL
      url = URL.createObjectURL(file);
      await new Promise(r => setTimeout(r, 800)); // fake loading
    }

    cell.classList.remove('uploading');
    fillCell(slotId, url, type);
    updateConnectionStatus(true, false);
    showToast(`✅ ${type === 'photo' ? 'Photo' : 'Video'} uploaded! 🎉`, 'success');

    if (window.Confetti) {
      const rect = cell.getBoundingClientRect();
      window.Confetti.launch({
        count: 50,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
  }

  // ---- Fill a cell with media ----
  function fillCell(slotId, url, type) {
    const cell = document.getElementById(`cell-${slotId}`);
    if (!cell || filledSlots.has(slotId)) {
      // If already filled, just update the src
      if (cell) {
        const existing = cell.querySelector('img, video');
        if (existing) existing.src = url;
      }
      return;
    }

    filledSlots.add(slotId);
    cell.classList.add('filled');

    // Remove QR state
    const qrState = cell.querySelector('.cell-qr-state');
    if (qrState) qrState.style.display = 'none';

    // Create media element
    let mediaEl;
    if (type === 'photo') {
      mediaEl = document.createElement('img');
      mediaEl.alt = slotId;
      mediaEl.loading = 'lazy';
    } else {
      mediaEl = document.createElement('video');
      mediaEl.controls = true;
      mediaEl.playsInline = true;
    }
    mediaEl.src = url;
    cell.appendChild(mediaEl);

    // Re-trigger click for replacement
    cell.addEventListener('click', () => {
      document.getElementById(`input-${slotId}`)?.click();
    });

    updateFilledCount();
  }

  // ---- Count update ----
  function updateFilledCount() {
    const count = filledSlots.size;
    document.getElementById('filledCount').textContent = count;
    document.getElementById('saveNote').textContent = `${count} of 7 slots filled`;
    const pct = (count / 7) * 100;
    document.getElementById('saveProgressFill').style.width = pct + '%';
  }

  // ---- Connection status ----
  function updateConnectionStatus(connected, uploading = false) {
    const pill = document.getElementById('connectionStatus');
    const text = document.getElementById('statusText');
    if (!pill || !text) return;

    pill.className = 'status-pill ' + (uploading ? 'uploading' : connected ? 'connected' : '');
    text.textContent = uploading    ? 'Uploading…'
                     : connected   ? (db.isConfigured() ? 'Supabase connected ✓' : 'Demo mode (no Supabase key)')
                     :               'Not connected';
  }

  // ---- Build decorative QR dot pattern ----
  function buildQRPattern(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    // Generate pseudo-random but seeded pattern
    const seed = containerId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    let s = seed;
    const rand = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };

    for (let i = 0; i < 25; i++) {
      const px = document.createElement('div');
      px.className = 'qr-px ' + (rand() > 0.45 ? 'on' : 'off');
      el.appendChild(px);
    }
  }

  // ---- Toast system ----
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  // ---- Save memories ----
  window.saveAllMemories = function() {
    if (filledSlots.size === 0) {
      showToast('Upload some memories first! 📸', 'error');
      return;
    }

    // Download all filled photos/videos
    filledSlots.forEach(slotId => {
      const cell = document.getElementById(`cell-${slotId}`);
      const img  = cell?.querySelector('img');
      const vid  = cell?.querySelector('video');

      if (img && img.src.startsWith('blob:')) {
        const a = document.createElement('a');
        a.href = img.src;
        a.download = `diya-birthday-${slotId}.jpg`;
        a.click();
      }
    });

    showToast(`💾 Saving ${filledSlots.size} memories…`, 'success');

    setTimeout(() => {
      window.location.href = 'wishes.html';
    }, 1800);
  };

  // ---- Nav scroll ----
  const nav = document.getElementById('siteNav');
  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

});
