/* ==========================================================================
   ALAA SALEH — Portfolio Interactivity (Pure Vanilla JS)
   Zero dependencies · Zero console errors · Full RTL support
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '201009669516';

  /* ------------------------------------------------------------------------
     1. Sticky Navbar & Active Link Highlight
  ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const handleNavbarScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  };

  handleNavbarScroll();
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Mobile Hamburger Menu
  ------------------------------------------------------------------------ */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navLinks');

  const closeMobileMenu = () => {
    if (!hamburger || !navMenu) return;
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'فتح القائمة');
  };

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.classList.contains('open')) return;
      if (navMenu.contains(event.target) || hamburger.contains(event.target)) return;
      closeMobileMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileMenu();
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations (IntersectionObserver)
  ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
  }

  /* ------------------------------------------------------------------------
     4. Interactive Services Horizontal Slider (RTL-Safe)
  ------------------------------------------------------------------------ */
  const servicesTrack = document.getElementById('servicesTrack');
  const servicePrev = document.getElementById('servicePrev');
  const serviceNext = document.getElementById('serviceNext');
  const serviceDots = Array.from(document.querySelectorAll('#serviceDots .dot'));
  const serviceCards = servicesTrack
    ? Array.from(servicesTrack.querySelectorAll('.service-card'))
    : [];

  let activeServiceIndex = 0;

  const setActiveDot = (index) => {
    activeServiceIndex = Math.max(0, Math.min(index, serviceCards.length - 1));
    serviceDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === activeServiceIndex);
      dot.setAttribute('aria-current', i === activeServiceIndex ? 'true' : 'false');
    });
  };

  const scrollToServiceCard = (index) => {
    if (!servicesTrack || !serviceCards.length) return;
    const targetIndex = (index + serviceCards.length) % serviceCards.length;
    const card = serviceCards[targetIndex];
    const trackRect = servicesTrack.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    // Compute horizontal delta using visual coordinates (safe across all RTL scrollLeft implementations)
    const delta = cardRect.right - trackRect.right;
    servicesTrack.scrollBy({ left: delta, behavior: 'smooth' });
    setActiveDot(targetIndex);
  };

  if (servicePrev && serviceNext && servicesTrack && serviceCards.length) {
    servicePrev.addEventListener('click', () => {
      scrollToServiceCard(activeServiceIndex - 1);
    });

    serviceNext.addEventListener('click', () => {
      scrollToServiceCard(activeServiceIndex + 1);
    });

    serviceDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.dot);
        if (!Number.isNaN(idx)) scrollToServiceCard(idx);
      });
    });

    // Update active dot on manual scroll / swipe
    let scrollTimer;
    servicesTrack.addEventListener(
      'scroll',
      () => {
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          const trackRight = servicesTrack.getBoundingClientRect().right;
          let closestIndex = 0;
          let closestDist = Infinity;

          serviceCards.forEach((card, index) => {
            const dist = Math.abs(card.getBoundingClientRect().right - trackRight);
            if (dist < closestDist) {
              closestDist = dist;
              closestIndex = index;
            }
          });

          setActiveDot(closestIndex);
        }, 70);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Pre-select Service Dropdown when clicking Service CTA
  ------------------------------------------------------------------------ */
  const serviceSelect = document.getElementById('serviceType');

  document.querySelectorAll('[data-select-service]').forEach((cta) => {
    cta.addEventListener('click', () => {
      const value = cta.getAttribute('data-select-service');
      if (serviceSelect && value) {
        serviceSelect.value = value;
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Animated Impact Counters
  ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.stats-number[data-target]');

  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    const prefix = el.dataset.prefix || '';
    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target}`;
      }
    };

    window.requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.45 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach((counter) => {
      counter.textContent = `${counter.dataset.prefix || ''}${counter.dataset.target}`;
    });
  }

  /* ------------------------------------------------------------------------
     7. Portfolio Category Filter Tabs
  ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const portfolioCards = Array.from(document.querySelectorAll('.portfolio-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      portfolioCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-item', !matches);
        if (matches) {
          card.classList.add('in-view');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Direct WhatsApp Consultation Form
  ------------------------------------------------------------------------ */
  const whatsappForm = document.getElementById('whatsappForm');
  const formFeedback = document.getElementById('formFeedback');

  const showFeedback = (message, isError = false) => {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.classList.toggle('error', isError);
  };

  if (whatsappForm) {
    whatsappForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const clientName = document.getElementById('clientName')?.value.trim() || '';
      const brandName = document.getElementById('brandName')?.value.trim() || '';
      const serviceType = document.getElementById('serviceType')?.value.trim() || '';
      const projectDetails = document.getElementById('projectDetails')?.value.trim() || '';

      if (!clientName || !brandName || !serviceType || !projectDetails) {
        showFeedback('يرجى تعبئة جميع الحقول المطلوبة لإرسال طلب الاستشارة.', true);
        return;
      }

      const message = [
        'مرحباً ألاء صالح، أرغب في حجز استشارة لمشروعي:',
        '',
        `• الاسم: ${clientName}`,
        `• اسم النشاط / البراند: ${brandName}`,
        `• الخدمة المطلوبة: ${serviceType}`,
        `• تفاصيل المشروع: ${projectDetails}`,
      ].join('\n');

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      showFeedback('تم تجهيز رسالتك بنجاح! جاري فتح واتساب الآن...');

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
