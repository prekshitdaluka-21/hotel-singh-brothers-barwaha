/* ==========================================================================
   Hotel Singh Brothers — Vanilla JS Interactions, Filters, Map & Parallax
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollReveals();
  initHeroParallax();
  initMenuFilters();
  initBookingModal();
  initGalleryLightbox();
  initLeafletMap();
  initContactForm();
});

function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header || header.classList.contains('site-header--solid')) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMobileNav() {
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (!toggle || !drawer) return;

  const closeDrawer = () => {
    toggle.classList.remove('is-open');
    drawer.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  drawer.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });
}

function initScrollReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

function initHeroParallax() {
  const heroImg = document.querySelector('.hero-bg-img');
  if (!heroImg) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.25, 160);
          heroImg.style.transform = `translateY(${offset}px) scale(1.04)`;
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
}

function initMenuFilters() {
  const categoryBtns = document.querySelectorAll('[data-filter-category]');
  const dietaryBtns = document.querySelectorAll('[data-filter-diet]');
  const cards = document.querySelectorAll('.dish-card');
  if (!cards.length) return;

  let state = { category: 'all', jainOnly: false, chefOnly: false };
  try {
    const saved = localStorage.getItem('hsb_menu_prefs');
    if (saved) {
      const parsed = JSON.parse(saved);
      state.jainOnly = Boolean(parsed.jainOnly);
      state.chefOnly = Boolean(parsed.chefOnly);
    }
  } catch (_) {}

  const applyFilters = () => {
    categoryBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filterCategory === state.category);
    });
    dietaryBtns.forEach((btn) => {
      if (btn.dataset.filterDiet === 'jain') {
        btn.classList.toggle('is-active', state.jainOnly);
      }
      if (btn.dataset.filterDiet === 'chef') {
        btn.classList.toggle('is-active', state.chefOnly);
      }
    });

    cards.forEach((card) => {
      const cat = card.dataset.category || '';
      const isJain = card.dataset.jain === 'true';
      const isChef = card.dataset.chef === 'true';

      const matchCat = state.category === 'all' || cat === state.category;
      const matchJain = !state.jainOnly || isJain;
      const matchChef = !state.chefOnly || isChef;

      card.classList.toggle('is-hidden', !(matchCat && matchJain && matchChef));
    });

    try {
      localStorage.setItem(
        'hsb_menu_prefs',
        JSON.stringify({ jainOnly: state.jainOnly, chefOnly: state.chefOnly })
      );
    } catch (_) {}
  };

  categoryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.filterCategory;
      applyFilters();
    });
  });

  dietaryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.filterDiet === 'jain') state.jainOnly = !state.jainOnly;
      if (btn.dataset.filterDiet === 'chef') state.chefOnly = !state.chefOnly;
      applyFilters();
    });
  });

  applyFilters();
}

function initBookingModal() {
  const modal = document.getElementById('bookingModal');
  const openBtns = document.querySelectorAll('[data-open-booking]');
  const closeBtn = document.getElementById('closeBookingModal');
  const form = document.getElementById('bookingForm');
  if (!modal) return;

  const open = () => {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  openBtns.forEach((b) => b.addEventListener('click', open));
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="guestName"]')?.value.trim() || 'Guest';
      const guests = form.querySelector('[name="guests"]')?.value || '4';
      close();
      form.reset();
      showToast(`Table request received for ${name} (${guests} guests). Call +91 98265 16532 for immediate highway stops.`);
    });
  }
}

function initGalleryLightbox() {
  const modal = document.getElementById('lightboxModal');
  const imgEl = document.getElementById('lightboxImg');
  const capEl = document.getElementById('lightboxCap');
  const closeBtn = document.getElementById('closeLightbox');
  const cards = document.querySelectorAll('.gallery-card');
  if (!modal || !cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const cap = card.querySelector('.gallery-caption');
      if (img && imgEl) {
        imgEl.src = img.src;
        imgEl.alt = img.alt;
      }
      if (capEl) capEl.textContent = cap ? cap.textContent : '';
      modal.classList.add('is-open');
    });
  });

  const close = () => modal.classList.remove('is-open');
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
}

function initLeafletMap() {
  const mapEl = document.getElementById('dhaba-map');
  if (!mapEl || typeof L === 'undefined') return;

  const coords = [22.254, 76.045];
  const map = L.map('dhaba-map', { scrollWheelZoom: false }).setView(coords, 14);

  L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19,
    }
  ).addTo(map);

  const marker = L.marker(coords).addTo(map);
  marker
    .bindPopup(
      '<strong>Hotel Singh Brothers</strong><br>Omkareshwar Road, Opp. ANCOPS Office,<br>Near Nahar, Barwaha, MP 451115'
    )
    .openPopup();
}

function initContactForm() {
  const form = document.querySelector('form[data-contact-form]');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value.trim() || 'Guest';
    form.reset();
    showToast(`Thank you, ${name}! Your message has been noted. We look forward to hosting you on Omkareshwar Road.`);
  });
}

function showToast(message) {
  let toast = document.getElementById('siteToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'siteToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-shown');
  clearTimeout(window.__hsbToastTimer);
  window.__hsbToastTimer = setTimeout(() => {
    toast.classList.remove('is-shown');
  }, 4500);
}
