/* ═══════════════════════════════════════════════════════
   NUESTRO TRATO — script.js
   Lógica interactiva completa
═══════════════════════════════════════════════════════ */

/* ── Estado global ── */
const state = {
  alemAccepted: false,
  maleAccepted: false,
  noMsgIndex:   0,
  confettiActive: false,
};

/* ── Mensajes del botón "No acepta" en bucle ── */
const noMessages = [
  '¿Seguraaa? 😼💕',
  '¿Pero segurísima? 😭',
  'Piénsalo bien 😈',
  'Eso dolería mucho 😿',
  'Última oportunidad 😼',
  'No hay escapatoria 😽💕',
];

/* ══════════════════════════════════════════════
   AUDIO: Reproducción automática con interacción
══════════════════════════════════════════════ */
const music   = document.getElementById('bg-music');
const muteBtn = document.getElementById('mute-btn');

// Los navegadores bloquean autoplay; arrancamos al primer click del usuario
function tryPlayMusic() {
  music.volume = 0.5;
  music.play().catch(() => {
    // Si falla, esperamos la primera interacción
    document.addEventListener('click', () => music.play(), { once: true });
  });
}
tryPlayMusic();

// Botón mute/unmute
muteBtn.addEventListener('click', () => {
  music.muted = !music.muted;
  muteBtn.textContent = music.muted ? '🔇' : '🎵';
});

/* ══════════════════════════════════════════════
   SCROLL: Botón "Abrir Contrato"
══════════════════════════════════════════════ */
document.getElementById('open-btn').addEventListener('click', () => {
  document.getElementById('contract').scrollIntoView({ behavior: 'smooth' });
});

/* ══════════════════════════════════════════════
   BOTONES DE ACEPTACIÓN
══════════════════════════════════════════════ */
document.getElementById('btn-alem').addEventListener('click', acceptAlem);
document.getElementById('btn-male').addEventListener('click', acceptMale);
document.getElementById('btn-no').addEventListener('click', rejectContract);

function acceptAlem() {
  if (state.alemAccepted) return;
  state.alemAccepted = true;

  const btn = document.getElementById('btn-alem');
  btn.textContent  = '💕 Alem aceptó';
  btn.classList.add('accepted');
  btn.disabled = true;

  // Pequeño efecto de corazones locales
  spawnHeartBurst(btn);
  checkBothAccepted();
}

function acceptMale() {
  if (state.maleAccepted) return;
  state.maleAccepted = true;

  const btn = document.getElementById('btn-male');
  btn.textContent  = '😽 Male aceptó';
  btn.classList.add('accepted');
  btn.disabled = true;

  spawnHeartBurst(btn);
  checkBothAccepted();
}

/* ── Verificar si ambos aceptaron ── */
function checkBothAccepted() {
  if (state.alemAccepted && state.maleAccepted) {
    setTimeout(showCelebration, 900);
  }
}

/* ══════════════════════════════════════════════
   MODAL "NO ACEPTA"
══════════════════════════════════════════════ */
function rejectContract() {
  const overlay = document.getElementById('modal-overlay');
  const msgEl   = document.getElementById('modal-msg');

  // Mostrar mensaje actual en bucle
  msgEl.textContent = noMessages[state.noMsgIndex];
  state.noMsgIndex  = (state.noMsgIndex + 1) % noMessages.length;

  overlay.classList.remove('hidden');

  // Animar emoji
  const emoji = overlay.querySelector('.modal-emoji');
  emoji.style.animation = 'none';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      emoji.style.animation = '';
    });
  });
}

document.getElementById('modal-close').addEventListener('click', closeModal);

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// Cerrar modal al hacer click fuera
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

/* ══════════════════════════════════════════════
   CELEBRACIÓN FINAL
══════════════════════════════════════════════ */
function showCelebration() {
  const section = document.getElementById('celebration');
  section.classList.remove('hidden');
  section.scrollIntoView({ behavior: 'smooth' });

  // Activar firmas con animación
  setTimeout(() => {
    document.querySelectorAll('.sig-line').forEach(line => line.classList.add('signed'));
  }, 800);

  // Arrancar confetti romántico
  startConfetti();
}

/* ══════════════════════════════════════════════
   CONFETTI ROMÁNTICO (corazones + estrellas)
══════════════════════════════════════════════ */
function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  state.confettiActive = true;

  // Ajustar tamaño al viewport
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Partículas
  const particles = [];
  const symbols   = ['❤️', '💕', '💖', '💗', '💝', '✨', '🌸', '⭐'];
  const colors    = ['#f472b6', '#a855f7', '#fb7185', '#e879f9', '#f9a8d4', '#fff'];

  for (let i = 0; i < 120; i++) {
    particles.push(createConfettiParticle(canvas, symbols, colors));
  }

  function loop() {
    if (!state.confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, idx) => {
      p.y    += p.vy;
      p.x    += p.vx;
      p.rot  += p.rotSpeed;
      p.life -= 0.004;

      if (p.life <= 0 || p.y > canvas.height + 40) {
        particles[idx] = createConfettiParticle(canvas, symbols, colors);
        return;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(p.life * 2, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.isEmoji) {
        ctx.font      = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.symbol, 0, 0);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }

      ctx.restore();
    });

    requestAnimationFrame(loop);
  }
  loop();
}

function createConfettiParticle(canvas, symbols, colors) {
  const isEmoji = Math.random() > 0.45;
  return {
    x:        Math.random() * canvas.width,
    y:        -20 - Math.random() * 200,
    vx:       (Math.random() - 0.5) * 2.5,
    vy:       1.5 + Math.random() * 3,
    rot:      Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.12,
    size:     isEmoji ? 18 + Math.random() * 22 : 8 + Math.random() * 10,
    color:    colors[Math.floor(Math.random() * colors.length)],
    symbol:   symbols[Math.floor(Math.random() * symbols.length)],
    isEmoji,
    life:     0.7 + Math.random() * 0.3,
  };
}

/* ══════════════════════════════════════════════
   PARTÍCULAS FLOTANTES DE FONDO (corazones)
══════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const hearts = [];
  const count  = 28;

  for (let i = 0; i < count; i++) {
    hearts.push(createHeart(true));
  }

  function createHeart(randomY = false) {
    return {
      x:     Math.random() * canvas.width,
      y:     randomY ? Math.random() * canvas.height : canvas.height + 20,
      size:  8 + Math.random() * 16,
      speed: 0.3 + Math.random() * 0.6,
      drift: (Math.random() - 0.5) * 0.5,
      alpha: 0.15 + Math.random() * 0.35,
      rot:   Math.random() * Math.PI * 2,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    hearts.forEach((h, i) => {
      h.y   -= h.speed;
      h.x   += h.drift;
      h.rot += 0.008;

      if (h.y < -30) hearts[i] = createHeart(false);

      ctx.save();
      ctx.globalAlpha = h.alpha;
      ctx.font        = `${h.size}px serif`;
      ctx.textAlign   = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      ctx.fillText('❤️', 0, 0);
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

/* ══════════════════════════════════════════════
   BURST DE CORAZONES AL ACEPTAR
══════════════════════════════════════════════ */
function spawnHeartBurst(btnEl) {
  const rect  = btnEl.getBoundingClientRect();
  const cx    = rect.left + rect.width  / 2;
  const cy    = rect.top  + rect.height / 2;
  const count = 14;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    const angle = (i / count) * Math.PI * 2;
    const dist  = 60 + Math.random() * 60;
    const tx    = Math.cos(angle) * dist;
    const ty    = Math.sin(angle) * dist;

    Object.assign(el.style, {
      position:  'fixed',
      left:      `${cx}px`,
      top:       `${cy}px`,
      fontSize:  `${16 + Math.random() * 14}px`,
      zIndex:    '9999',
      pointerEvents: 'none',
      transform: 'translate(-50%,-50%)',
      transition: `transform ${0.6 + Math.random() * 0.4}s ease, opacity 0.6s ease`,
      opacity:   '1',
    });
    el.textContent = ['❤️', '💕', '💖', '✨'][Math.floor(Math.random() * 4)];
    document.body.appendChild(el);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.2)`;
        el.style.opacity   = '0';
      });
    });

    setTimeout(() => el.remove(), 1100);
  }
}

/* ══════════════════════════════════════════════
   INTERSECTION OBSERVER: Animación de entrada
   para la sección de contrato
══════════════════════════════════════════════ */
const observerOptions = { threshold: 0.15 };

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity  = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observar tarjetas
document.querySelectorAll('.person-card, .contract-card').forEach(el => {
  el.style.opacity   = '0';
  el.style.transform = 'translateY(40px)';
  el.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
  observer.observe(el);
});
