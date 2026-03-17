/**
 * AURUM ESTATES — Main JavaScript
 * Features: Nav scroll, mobile menu, dark mode, property filters,
 *           testimonial slider, scroll animations, counter animation,
 *           form validation, load more, back-to-top
 */

'use strict';

/* ============================================================
   UTILITY HELPERS
   ============================================================ */
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

/* ============================================================
   1. NAVBAR — scroll effect
   ============================================================ */
const navbar = $('#navbar');

const handleNavScroll = () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', handleNavScroll, { passive: true });

/* ============================================================
   2. MOBILE MENU — hamburger toggle
   ============================================================ */
const hamburger = $('#hamburger');
const navLinks  = $('#navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close nav when a link is clicked
$$('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close nav on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }
});

/* ============================================================
   3. DARK / LIGHT MODE TOGGLE
   ============================================================ */
const themeToggle = $('#themeToggle');
const htmlEl = document.documentElement;

// Load saved preference
const savedTheme = localStorage.getItem('aurum-theme') || 'light';
htmlEl.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  htmlEl.setAttribute('data-theme', next);
  localStorage.setItem('aurum-theme', next);
});

/* ============================================================
   4. SCROLL REVEAL — fade-in / slide-up via IntersectionObserver
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger cards in a grid
      const siblings = entry.target.parentElement
        ? $$('.reveal', entry.target.parentElement).filter(el => !el.classList.contains('visible'))
        : [];
      const delay = entry.target.closest('.property-grid, .services-grid')
        ? siblings.indexOf(entry.target) * 80
        : 0;

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);

      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Trigger hero reveals immediately on load
window.addEventListener('load', () => {
  $$('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 150);
  });

  // Observe all other reveals
  $$('.reveal:not(.hero .reveal)').forEach(el => revealObserver.observe(el));
});

/* ============================================================
   5. COUNTER ANIMATION — hero stats
   ============================================================ */
const animateCounter = (el) => {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;

  const tick = () => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current).toLocaleString();
    if (current < target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Fire counters when stats section becomes visible
const statsSection = $('.hero-stats');
if (statsSection) {
  const counterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      $$('.stat-num').forEach(animateCounter);
      counterObserver.disconnect();
    }
  }, { threshold: 0.5 });
  counterObserver.observe(statsSection);
}

/* ============================================================
   6. PROPERTY FILTER
   ============================================================ */
const filterBtns = $$('.filter-btn');
const propertyCards = $$('.property-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    propertyCards.forEach(card => {
      const categories = card.dataset.category || '';
      const matches = filter === 'all' || categories.includes(filter);

      if (matches) {
        card.classList.remove('hidden');
        // Re-trigger reveal
        if (!card.classList.contains('visible')) {
          setTimeout(() => card.classList.add('visible'), 50);
        }
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ============================================================
   7. LOAD MORE — simulate loading extra cards
   ============================================================ */
const loadMoreBtn = $('#loadMoreBtn');
const extraProperties = [
  {
    price: '$3,200,000',
    title: 'Oceanfront Condo',
    location: '📍 Miami Beach, FL',
    specs: '🛏 3 Beds · 🚿 3 Baths · 📐 2,900 sqft',
    category: 'sale luxury',
    badge: 'For Sale',
    img: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80'
  },
  {
    price: '$9,500 / mo',
    title: 'Downtown Loft',
    location: '📍 Chicago, IL',
    specs: '🛏 2 Beds · 🚿 2 Baths · 📐 1,800 sqft',
    category: 'rent',
    badge: 'For Rent',
    badgeClass: 'badge-rent',
    img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80'
  },
  {
    price: '$6,750,000',
    title: 'Cliffside Retreat',
    location: '📍 Newport, RI',
    specs: '🛏 7 Beds · 🚿 6 Baths · 📐 9,000 sqft',
    category: 'sale luxury new',
    badge: 'For Sale',
    badge2: 'New', badge2Class: 'badge-new',
    img: 'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800&q=80'
  }
];

if (loadMoreBtn) {
  loadMoreBtn.addEventListener('click', () => {
    const grid = $('#propertyGrid');
    loadMoreBtn.textContent = 'Loading…';
    loadMoreBtn.disabled = true;

    setTimeout(() => {
      extraProperties.forEach(prop => {
        const card = document.createElement('article');
        card.className = 'property-card reveal';
        card.dataset.category = prop.category;
        card.innerHTML = `
          <div class="card-image">
            <img src="${prop.img}" alt="${prop.title}" loading="lazy" />
            <span class="card-badge ${prop.badgeClass || ''}">${prop.badge}</span>
            ${prop.badge2 ? `<span class="card-badge ${prop.badge2Class || ''}">${prop.badge2}</span>` : ''}
            <div class="card-overlay">
              <button class="card-cta">View Details</button>
            </div>
          </div>
          <div class="card-body">
            <p class="card-price">${prop.price}</p>
            <h3 class="card-title">${prop.title}</h3>
            <p class="card-location">${prop.location}</p>
            <div class="card-specs"><span>${prop.specs}</span></div>
          </div>
        `;
        grid.appendChild(card);
        // Trigger reveal animation
        requestAnimationFrame(() => {
          revealObserver.observe(card);
        });
      });

      loadMoreBtn.textContent = 'All Properties Loaded';
      loadMoreBtn.disabled = true;
      loadMoreBtn.style.opacity = '0.5';
    }, 800);
  });
}

/* ============================================================
   8. TESTIMONIAL SLIDER
   ============================================================ */
const slides      = $$('.slide');
const dotsWrap    = $('#sliderDots');
const prevBtn     = $('#prevBtn');
const nextBtn     = $('#nextBtn');
let currentSlide  = 0;
let autoSlide;

// Build dots
slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Slide ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsWrap.appendChild(dot);
});

const goToSlide = (index) => {
  slides[currentSlide].classList.remove('active');
  $$('.dot')[currentSlide].classList.remove('active');

  currentSlide = (index + slides.length) % slides.length;

  slides[currentSlide].classList.add('active');
  $$('.dot')[currentSlide].classList.add('active');
};

prevBtn && prevBtn.addEventListener('click', () => {
  goToSlide(currentSlide - 1);
  resetAutoSlide();
});
nextBtn && nextBtn.addEventListener('click', () => {
  goToSlide(currentSlide + 1);
  resetAutoSlide();
});

const startAutoSlide = () => {
  autoSlide = setInterval(() => goToSlide(currentSlide + 1), 6000);
};
const resetAutoSlide = () => {
  clearInterval(autoSlide);
  startAutoSlide();
};

startAutoSlide();

// Pause on hover
const sliderWrap = $('.slider-wrap');
if (sliderWrap) {
  sliderWrap.addEventListener('mouseenter', () => clearInterval(autoSlide));
  sliderWrap.addEventListener('mouseleave', startAutoSlide);
}

// Swipe / drag support
let touchStartX = 0;
const slider = $('#testimonialSlider');
if (slider) {
  slider.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  slider.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? goToSlide(currentSlide + 1) : goToSlide(currentSlide - 1);
  }, { passive: true });
}

/* ============================================================
   9. CONTACT FORM — validation & submission
   ============================================================ */
const contactForm   = $('#contactForm');
const formSuccess   = $('#formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl    = $('#name');
    const emailEl   = $('#email');
    const messageEl = $('#message');
    let valid = true;

    // Reset errors
    ['name', 'email', 'message'].forEach(id => {
      $('#' + id).classList.remove('error');
      $('#' + id + 'Error').textContent = '';
    });

    // Validate name
    if (!nameEl.value.trim()) {
      nameEl.classList.add('error');
      $('#nameError').textContent = 'Please enter your name.';
      valid = false;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailEl.value.trim() || !emailRegex.test(emailEl.value)) {
      emailEl.classList.add('error');
      $('#emailError').textContent = 'Please enter a valid email address.';
      valid = false;
    }

    // Validate message
    if (!messageEl.value.trim() || messageEl.value.trim().length < 10) {
      messageEl.classList.add('error');
      $('#messageError').textContent = 'Please enter a message (min. 10 characters).';
      valid = false;
    }

    if (valid) {
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      // Simulate API call
      setTimeout(() => {
        contactForm.reset();
        btn.textContent = 'Send Message';
        btn.disabled = false;
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      }, 1500);
    }
  });
}

/* ============================================================
   10. BACK TO TOP
   ============================================================ */
const backToTopBtn = $('#backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 500) {
    backToTopBtn.classList.add('show');
  } else {
    backToTopBtn.classList.remove('show');
  }
}, { passive: true });

backToTopBtn && backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   11. SMOOTH SCROLL for anchor links (fallback for older browsers)
   ============================================================ */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = $(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72);
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  });
});

/* ============================================================
   12. LAZY LOAD IMAGE FALLBACK (native loading="lazy" + observer)
   ============================================================ */
if ('loading' in HTMLImageElement.prototype === false) {
  // Polyfill for browsers that don't support native lazy loading
  const lazyImages = $$('img[loading="lazy"]');
  const lazyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        lazyObserver.unobserve(img);
      }
    });
  });
  lazyImages.forEach(img => lazyObserver.observe(img));
}

/* ============================================================
   13. SEARCH BAR — visual feedback
   ============================================================ */
const searchBtn = $('.search-btn');
if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    const location = $('.search-field input')?.value?.trim();
    const original = searchBtn.textContent;
    searchBtn.textContent = 'Searching…';
    setTimeout(() => {
      searchBtn.textContent = original;
      // Scroll to properties section
      const props = $('#properties');
      if (props) {
        const offset = props.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    }, 700);
  });
}

/* ============================================================
   INIT LOG
   ============================================================ */
console.log('%cAURUM ESTATES', 'font-family: Georgia, serif; font-size: 20px; color: #b8965a;');
console.log('%cLuxury Real Estate — v1.0', 'font-size: 11px; color: #888;');
