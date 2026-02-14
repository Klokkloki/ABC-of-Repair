/* ═══════════════════════════════════════════════════
   АзбукаРемонта — Scripts
   Scroll reveals · 3D tilt · Parallax · Counters
   ═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Preloader ──
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');

  if (preloader && preloaderBar) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 25 + 10;
      if (progress > 100) progress = 100;
      preloaderBar.style.width = progress + '%';
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('done');
          document.body.style.overflow = '';
          setTimeout(() => { preloader.remove(); }, 600);
        }, 400);
      }
    }, 200);

    // Safety: force close after 3s
    setTimeout(() => {
      if (!preloader.classList.contains('done')) {
        preloaderBar.style.width = '100%';
        setTimeout(() => {
          preloader.classList.add('done');
          document.body.style.overflow = '';
          setTimeout(() => { preloader.remove(); }, 600);
        }, 200);
      }
    }, 3000);
  }

  // ── Navigation scroll effect ──
  const nav = document.getElementById('nav');
  const navBurger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');

  function handleNavScroll() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Burger menu
  navBurger.addEventListener('click', () => {
    navBurger.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  // Close menu on link click
  navLinks.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      navBurger.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ── Scroll-triggered reveal animations ──
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || '0', 10);
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  // ── Counter animation ──
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-count]').forEach(el => {
    counterObserver.observe(el);
  });

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const start = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = easeOutExpo(progress);
      const current = Math.floor(eased * target);

      if (target >= 1000) {
        el.textContent = current.toLocaleString('ru-RU');
      } else {
        el.textContent = current;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  // ── 3D Tilt effect for cards ──
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });

  // ── Parallax geometric shapes ──
  const geoShapes = document.querySelectorAll('.geo-shape');

  function handleParallax() {
    const scrollY = window.scrollY;
    geoShapes.forEach((shape, i) => {
      const speed = 0.02 + (i * 0.008);
      const yOffset = scrollY * speed;
      const rotation = scrollY * (0.02 + i * 0.005);
      shape.style.transform = `translateY(${-yOffset}px) rotate(${rotation}deg)`;
    });
  }

  // Use requestAnimationFrame for smooth parallax
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        handleParallax();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // ── Reviews slider ──
  const reviewsTrack = document.getElementById('reviewsTrack');
  const reviewsPrev = document.getElementById('reviewsPrev');
  const reviewsNext = document.getElementById('reviewsNext');
  const reviewsDots = document.getElementById('reviewsDots');

  if (reviewsTrack) {
    const cards = reviewsTrack.querySelectorAll('.reviews__card');
    let currentSlide = 0;
    let slidesPerView = 3;
    let totalSlides = 0;

    function calcSlider() {
      const width = window.innerWidth;
      if (width <= 768) {
        slidesPerView = 1;
      } else if (width <= 1024) {
        slidesPerView = 2;
      } else {
        slidesPerView = 3;
      }
      totalSlides = Math.max(1, cards.length - slidesPerView + 1);
      currentSlide = Math.min(currentSlide, totalSlides - 1);
      renderDots();
      goToSlide(currentSlide);
    }

    function goToSlide(index) {
      currentSlide = index;
      const card = cards[0];
      if (!card) return;

      const gap = 24;
      const cardWidth = card.offsetWidth + gap;
      reviewsTrack.style.transform = `translateX(-${currentSlide * cardWidth}px)`;

      // Update dots
      document.querySelectorAll('.reviews__dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    }

    function renderDots() {
      reviewsDots.innerHTML = '';
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.className = 'reviews__dot' + (i === currentSlide ? ' active' : '');
        dot.addEventListener('click', () => goToSlide(i));
        reviewsDots.appendChild(dot);
      }
    }

    reviewsPrev.addEventListener('click', () => {
      goToSlide(Math.max(0, currentSlide - 1));
    });

    reviewsNext.addEventListener('click', () => {
      goToSlide(Math.min(totalSlides - 1, currentSlide + 1));
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    reviewsTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    reviewsTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goToSlide(Math.min(totalSlides - 1, currentSlide + 1));
        } else {
          goToSlide(Math.max(0, currentSlide - 1));
        }
      }
    }, { passive: true });

    calcSlider();
    window.addEventListener('resize', calcSlider);

    // Auto-play
    let autoPlay = setInterval(() => {
      goToSlide((currentSlide + 1) % totalSlides);
    }, 5000);

    reviewsTrack.closest('.reviews__slider').addEventListener('mouseenter', () => {
      clearInterval(autoPlay);
    });

    reviewsTrack.closest('.reviews__slider').addEventListener('mouseleave', () => {
      autoPlay = setInterval(() => {
        goToSlide((currentSlide + 1) % totalSlides);
      }, 5000);
    });
  }

  // ── Device status text cycling ──
  const statusCard = document.getElementById('deviceStatus');
  const statusLabel = document.getElementById('statusLabel');
  const statusSub = document.getElementById('statusSub');
  const statusIcon = document.getElementById('statusIcon');

  if (statusCard && statusLabel && statusSub) {
    const statuses = [
      {
        label: 'Бесплатная диагностика',
        sub: 'Определим точную проблему',
        icon: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="9" stroke="var(--green)" stroke-width="1.5"/><path d="M11 7v4l3 1.5" stroke="var(--green)" stroke-width="1.5" stroke-linecap="round"/></svg>',
      },
      {
        label: 'Диагностика завершена',
        sub: 'Проблема найдена — готовы к ремонту',
        icon: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="9" stroke="var(--green)" stroke-width="1.5"/><path d="M7 11.5l2.5 2.5L15 8.5" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      },
    ];
    let statusIndex = 0;

    setInterval(() => {
      statusCard.style.opacity = '0';
      statusCard.style.transform = 'translateY(6px) scale(0.98)';

      setTimeout(() => {
        statusIndex = (statusIndex + 1) % statuses.length;
        statusLabel.textContent = statuses[statusIndex].label;
        statusSub.textContent = statuses[statusIndex].sub;
        if (statusIcon) statusIcon.innerHTML = statuses[statusIndex].icon;
        statusCard.style.opacity = '1';
        statusCard.style.transform = 'translateY(0) scale(1)';
      }, 400);
    }, 3500);

    statusCard.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  }

  // ── Top banner: swipe to dismiss + scroll hide ──
  const topBanner = document.getElementById('topBanner');
  if (topBanner) {
    let bannerDismissed = false;
    let bannerTouchStartX = 0;
    let bannerTouchCurrentX = 0;
    let bannerSwiping = false;

    topBanner.style.transition = 'transform 0.4s ease, opacity 0.4s ease';

    function dismissBanner(direction) {
      bannerDismissed = true;
      const xOff = direction === 'left' ? '-110%' : '110%';
      topBanner.style.transform = `translateX(${xOff})`;
      topBanner.style.opacity = '0';
      // Shift nav up
      document.getElementById('nav').style.top = '0';
      setTimeout(() => { topBanner.style.display = 'none'; }, 400);
    }

    // Swipe support
    topBanner.addEventListener('touchstart', (e) => {
      bannerTouchStartX = e.touches[0].clientX;
      bannerSwiping = true;
      topBanner.style.transition = 'none';
    }, { passive: true });

    topBanner.addEventListener('touchmove', (e) => {
      if (!bannerSwiping) return;
      bannerTouchCurrentX = e.touches[0].clientX;
      const diff = bannerTouchCurrentX - bannerTouchStartX;
      topBanner.style.transform = `translateX(${diff}px)`;
      topBanner.style.opacity = Math.max(0, 1 - Math.abs(diff) / 200).toString();
    }, { passive: true });

    topBanner.addEventListener('touchend', () => {
      if (!bannerSwiping) return;
      bannerSwiping = false;
      topBanner.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
      const diff = bannerTouchCurrentX - bannerTouchStartX;

      if (Math.abs(diff) > 80) {
        dismissBanner(diff < 0 ? 'left' : 'right');
      } else {
        topBanner.style.transform = 'translateX(0)';
        topBanner.style.opacity = '1';
      }
    }, { passive: true });

    // Scroll hide
    window.addEventListener('scroll', () => {
      if (bannerDismissed) return;
      if (window.scrollY > 100) {
        topBanner.style.transform = 'translateY(-100%)';
        topBanner.style.opacity = '0';
      } else {
        topBanner.style.transform = 'translateY(0)';
        topBanner.style.opacity = '1';
      }
    }, { passive: true });
  }

  // ── Contact form handling ──
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = contactForm.querySelector('.btn--primary');
      const originalHTML = btn.innerHTML;

      btn.innerHTML = '<span>Отправлено ✓</span>';
      btn.style.background = 'var(--green-dark)';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.background = '';
        btn.disabled = false;
        contactForm.reset();
      }, 3000);
    });
  }

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── Active nav link on scroll ──
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    const scrollY = window.scrollY + 100;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav__link[href="#${id}"]`);

      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          link.style.color = 'var(--green)';
        } else {
          link.style.color = '';
        }
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ── Cursor glow effect (desktop only) ──
  if (window.matchMedia('(hover: hover)').matches) {
    const cursorGlow = document.createElement('div');
    cursorGlow.style.cssText = `
      position: fixed;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0, 230, 118, 0.04) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      transition: opacity 0.3s;
    `;
    document.body.appendChild(cursorGlow);

    document.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    });
  }

  // ── Before/After Sliders ──
  document.querySelectorAll('.ba-slider').forEach(slider => {
    const range = slider.querySelector('.ba-slider__range');
    const before = slider.querySelector('.ba-slider__before');
    const line = slider.querySelector('.ba-slider__line');
    const handle = slider.querySelector('.ba-slider__handle');

    if (!range || !before || !line || !handle) return;

    function updateSlider(value) {
      const pct = value + '%';
      before.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
      line.style.left = pct;
      handle.style.left = pct;
    }

    range.addEventListener('input', () => {
      updateSlider(range.value);
    });

    // Touch support
    range.addEventListener('touchmove', () => {
      updateSlider(range.value);
    }, { passive: true });

    updateSlider(50);
  });

  // ── FAQ Accordion ──
  document.querySelectorAll('.faq__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const isOpen = item.classList.contains('active');

      // Close all
      document.querySelectorAll('.faq__item.active').forEach(openItem => {
        openItem.classList.remove('active');
        openItem.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
      });

      // Toggle current
      if (!isOpen) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ── Sticky messenger CTA ──
  const stickyCta = document.getElementById('stickyCta');
  const stickyToggle = document.getElementById('stickyToggle');

  if (stickyCta && stickyToggle) {
    stickyToggle.addEventListener('click', () => {
      stickyCta.classList.toggle('open');
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!stickyCta.contains(e.target)) {
        stickyCta.classList.remove('open');
      }
    });
  }

  // ── Animated price numbers — flip animation on scroll into view ──
  const pricingCards = document.querySelectorAll('.pricing__card');

  const priceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const prices = entry.target.querySelectorAll('.pricing__list li span:last-child');
          prices.forEach((price, i) => {
            setTimeout(() => {
              price.classList.add('price-animate');
              price.style.color = 'var(--green)';
              // Reset after animation
              setTimeout(() => {
                price.style.color = '';
              }, 1200);
            }, i * 80);
          });
          priceObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  pricingCards.forEach(card => priceObserver.observe(card));

  // Hover cascade on pricing cards
  pricingCards.forEach(card => {
    const prices = card.querySelectorAll('.pricing__list li span:last-child');

    card.addEventListener('mouseenter', () => {
      prices.forEach((price, i) => {
        setTimeout(() => {
          price.style.color = 'var(--green)';
          price.style.transform = 'scale(1.08)';
        }, i * 50);
      });
    });

    card.addEventListener('mouseleave', () => {
      prices.forEach((price) => {
        price.style.color = '';
        price.style.transform = '';
      });
    });
  });

  // ── Modals ──
  const modalOverlay = document.getElementById('modalOverlay');
  const modals = document.querySelectorAll('.modal');
  const modalTriggers = document.querySelectorAll('[data-modal]');

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal || !modalOverlay) return;

    modals.forEach(m => m.classList.remove('active'));
    modal.classList.add('active');
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      modals.forEach(m => m.classList.remove('active'));
    }, 350);
  }

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = trigger.dataset.modal;
      openModal(modalId);
    });
  });

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  document.querySelectorAll('.modal__close').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  // Close modal CTA links — also close modal and scroll
  document.querySelectorAll('.modal__cta').forEach(link => {
    link.addEventListener('click', () => {
      closeModal();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ── Phone number format ──
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      let value = this.value.replace(/\D/g, '');

      if (value.startsWith('7') || value.startsWith('8')) {
        value = value.substring(1);
      }

      let formatted = '+7';
      if (value.length > 0) formatted += ' (' + value.substring(0, 3);
      if (value.length >= 3) formatted += ') ' + value.substring(3, 6);
      if (value.length >= 6) formatted += '-' + value.substring(6, 8);
      if (value.length >= 8) formatted += '-' + value.substring(8, 10);

      this.value = formatted;
    });
  }

})();
