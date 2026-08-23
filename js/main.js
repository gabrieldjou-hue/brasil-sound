// ============================================
//  BRASIL SOUND — Main JS (UI, Scroll, 3D Init)
// ============================================

// Mark JS as active (enables reveal animations; content stays visible without JS)
document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

// ================= NAVBAR =================
(function setupNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('nav-hamburger');
  const menu = document.getElementById('nav-menu');

  window.addEventListener('scroll', debounce(() => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, 10));

  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    menu.classList.toggle('open');
  });

  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      menu?.classList.remove('open');
    });
  });

  // Active link on scroll
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-link[href^="#"]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        active?.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

// ================= SCROLL REVEAL =================
(function setupReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

// ================= ANIMATED COUNTERS =================
(function setupCounters() {
  document.querySelectorAll('[data-counter]').forEach(el => {
    onEnterViewport(el, () => {
      const target = parseInt(el.dataset.counter, 10);
      const suffix = el.dataset.suffix || '+';
      animateCounter(el, target, 2000, suffix);
    });
  });
})();

// ================= PORTFOLIO FILTER =================
(function setupPortfolioFilter() {
  const btns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      items.forEach(item => {
        const cat = item.dataset.category;
        const show = filter === 'all' || cat === filter;
        item.style.opacity = show ? '1' : '0.2';
        item.style.transform = show ? 'scale(1)' : 'scale(0.95)';
        item.style.pointerEvents = show ? 'auto' : 'none';
        item.style.transition = 'all 0.4s ease';
      });
    });
  });
})();

// ================= TESTIMONIALS CAROUSEL =================
(function setupCarousel() {
  const track = document.querySelector('.testimonials-track');
  if (!track) return;
  const cards = track.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.carousel-dot');
  let current = 0;

  function goTo(index) {
    current = Math.max(0, Math.min(index, cards.length - 1));
    const cardWidth = cards[0].offsetWidth + 16;
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  document.getElementById('carousel-prev')?.addEventListener('click', () => goTo(current - 1));
  document.getElementById('carousel-next')?.addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Auto-advance
  setInterval(() => goTo((current + 1) % cards.length), 5000);

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 50) goTo(dx > 0 ? current + 1 : current - 1);
  }, { passive: true });
})();

// ================= WHATSAPP CENTRALIZADO =================
// Substitui o número fixo em todos os links de WhatsApp/telefone do HTML
// pela constante WHATSAPP (js/utils.js). Edite só em um lugar.
(function setupWhatsAppCentral() {
  document.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (h.startsWith('https://wa.me/')) {
      const qIndex = h.indexOf('?');
      const params = qIndex >= 0 ? h.slice(qIndex) : '';
      a.setAttribute('href', `https://wa.me/${WHATSAPP}${params}`);
    } else if (h.startsWith('tel:')) {
      a.setAttribute('href', `tel:+${WHATSAPP}`);
    }
  });
})();

// ================= SIMULADOR DE ORÇAMENTO (Global Functions) =================
function simuladorNext(stepNumber) {
  // Update step indicators
  document.querySelectorAll('.step-item').forEach(el => {
    const step = parseInt(el.dataset.stepIndicator, 10);
    el.classList.toggle('active', step <= stepNumber);
  });

  // Update panels
  document.querySelectorAll('.simulador-step-panel').forEach(panel => {
    const step = parseInt(panel.dataset.step, 10);
    panel.classList.toggle('active', step === stepNumber);
  });
}

function enviarSimulacaoWhatsApp() {
  const getSelectedRadio = (name) => {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : '';
  };

  const tipo = getSelectedRadio('sim-tipo');
  const porte = getSelectedRadio('sim-porte');

  const eqSelected = [];
  document.querySelectorAll('input[name="sim-eq"]:checked').forEach(cb => {
    eqSelected.push(`- ${cb.value}`);
  });

  const cidade = document.getElementById('sim-cidade')?.value.trim() || 'Não informada';
  const data = document.getElementById('sim-data')?.value.trim() || 'A definir';

  const lines = [
    '🎯 *SOLICITAÇÃO DE ORÇAMENTO — BRASIL SOUND*',
    '----------------------------------------',
    `📍 *Tipo de Evento:* ${tipo}`,
    `👥 *Porte / Público:* ${porte}`,
    `📍 *Cidade:* ${cidade}`,
    `📅 *Data do Evento:* ${data}`,
    '',
    '⚙️ *Equipamentos e Estruturas Selecionadas:*',
    eqSelected.length > 0 ? eqSelected.join('\n') : '- A definir na consultoria',
    '----------------------------------------',
    'Gostaria de receber a cotação prévia e disponibilidade da equipe técnica!'
  ];

  const text = encodeURIComponent(lines.join('\n'));
  const url = `https://wa.me/${WHATSAPP}?text=${text}`;
  window.open(url, '_blank', 'noopener');
}

// ================= CONTACT FORM (WhatsApp) =================
(function setupContactForm() {
  const form = document.getElementById('contato-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const getName = (id) => document.getElementById(id)?.value.trim() || '';
    const name = getName('form-name');
    const phone = getName('form-phone');
    const date = getName('form-date');
    const city = getName('form-city');
    const message = getName('form-message');

    const eventSelect = document.getElementById('form-event');
    const eventLabel = eventSelect?.selectedIndex > 0
      ? eventSelect.options[eventSelect.selectedIndex].text
      : '';

    const lines = ['Olá! Gostaria de um orçamento para meu evento.'];
    if (name) lines.push(`Nome: ${name}`);
    if (phone) lines.push(`WhatsApp: ${phone}`);
    if (eventLabel) lines.push(`Tipo de evento: ${eventLabel}`);
    if (date) lines.push(`Data: ${date}`);
    if (city) lines.push(`Cidade: ${city}`);
    if (message) lines.push(`Mensagem: ${message}`);

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });
})();

// ================= WHATSAPP WIDGET POPOVER =================
(function setupWhatsappWidget() {
  const floatBtn = document.getElementById('whatsapp-float');
  const popover  = document.getElementById('whatsapp-popover');
  const badge    = document.querySelector('.widget-badge');
  if (!floatBtn || !popover) return;

  // Start hidden
  popover.style.display = 'none';
  let isOpen = false;

  // Toggle on click
  floatBtn.addEventListener('click', (e) => {
    e.preventDefault();
    isOpen = !isOpen;
    popover.style.display = isOpen ? 'flex' : 'none';
    if (badge) badge.style.display = isOpen ? 'none' : 'flex';
    if (isOpen) popover.style.animation = 'fadeIn 0.3s ease';
  });

  // Auto-show popover after 4 seconds (only once)
  setTimeout(() => {
    if (!isOpen) {
      popover.style.display = 'flex';
      isOpen = true;
      if (badge) badge.style.display = 'none';
    }
  }, 4000);
})();

// ================= INIT ALL 3D ELEMENTS =================
document.addEventListener('DOMContentLoaded', () => {
  // Background halftone (always on)
  initHalftone('halftone-canvas');

  // Halftone local da seção Sobre (pausa fora da tela)
  if (document.getElementById('sobre-halftone-canvas')) {
    new HalftonePattern('sobre-halftone-canvas', { fitParent: true, spacing: 30 });
  }

  // Hero equalizer
  initHeroEqualizer('hero-canvas');

  // Speaker (lazy — init when section is visible)
  onEnterViewport(document.getElementById('sobre'), () => {
    initSpeaker('speaker-canvas');
  }, { threshold: 0.1 });

  // Service cards 3D
  onEnterViewport(document.getElementById('servicos'), () => {
    initServiceCards();
  }, { threshold: 0.05 });

  // Globe com mapa (lazy — init quando a seção aparece)
  onEnterViewport(document.getElementById('atuacao'), () => {
    initGlobe('globe-canvas');
  }, { threshold: 0.1 });
});