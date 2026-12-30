(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const serviceLinks = document.querySelectorAll('.service-link[data-service]');
  const serviceSelect = document.getElementById('enquiry-service');
  const enquiryForm = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  const faqItems = document.querySelectorAll('.faq-item');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sticky header elevation on scroll */
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* Mobile hamburger menu */
  const closeMobileMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.hidden = isExpanded;
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960) {
        closeMobileMenu();
      }
    });
  }

  /* Pre-select clicked service in the Contact form dropdown */
  serviceLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const selected = link.getAttribute('data-service');
      if (serviceSelect && selected) {
        serviceSelect.value = selected;
        const serviceErr = document.getElementById('error-service');
        if (serviceErr) serviceErr.textContent = '';
        serviceSelect.classList.remove('invalid');
      }
    });
  });

  /* Keep FAQ clean: open one item at a time */
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) {
          other.open = false;
        }
      });
    });
  });

  /* Pre-select service from URL query param (e.g., ?service=Google+Ads) */
  if (serviceSelect && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const paramService = params.get('service');
    if (paramService) {
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === paramService.toLowerCase()
      );
      if (match) {
        serviceSelect.value = match.value;
      }
    }
  }

  /* Highlight active section link in navigation */
  const observedSections = document.querySelectorAll('section[id]');
  const hashNavLinks = Array.from(navLinks).filter((link) => {
    const href = link.getAttribute('href') || '';
    return href.startsWith('#');
  });
  if ('IntersectionObserver' in window && observedSections.length && hashNavLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          hashNavLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', matches);
          });
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* Scroll-reveal animation */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* Contact form validation & honest WhatsApp/call handoff */
  if (enquiryForm && formStatus) {
    const nameInput = document.getElementById('enquiry-name');
    const emailInput = document.getElementById('enquiry-email');
    const phoneInput = document.getElementById('enquiry-phone');
    const messageInput = document.getElementById('enquiry-message');
    const termsInput = document.getElementById('enquiry-terms');

    const nameError = document.getElementById('error-name');
    const emailError = document.getElementById('error-email');
    const phoneError = document.getElementById('error-phone');
    const serviceError = document.getElementById('error-service');
    const termsError = document.getElementById('error-terms');

    const clearFieldError = (input, errorEl) => {
      if (input) input.classList.remove('invalid');
      if (errorEl) errorEl.textContent = '';
    };

    nameInput?.addEventListener('input', () => clearFieldError(nameInput, nameError));
    emailInput?.addEventListener('input', () => clearFieldError(emailInput, emailError));
    phoneInput?.addEventListener('input', () => clearFieldError(phoneInput, phoneError));
    serviceSelect?.addEventListener('change', () => clearFieldError(serviceSelect, serviceError));
    termsInput?.addEventListener('change', () => clearFieldError(termsInput, termsError));

    enquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const service = serviceSelect ? serviceSelect.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';
      const digitsOnly = phone.replace(/\D/g, '');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (name.length < 2) {
        nameInput?.classList.add('invalid');
        if (nameError) nameError.textContent = 'Please enter your full name.';
        isValid = false;
      }

      if (!emailOk) {
        emailInput?.classList.add('invalid');
        if (emailError) emailError.textContent = 'Please enter a valid email address.';
        isValid = false;
      }

      if (digitsOnly.length < 10) {
        phoneInput?.classList.add('invalid');
        if (phoneError) phoneError.textContent = 'Please enter a valid 10-digit phone number.';
        isValid = false;
      }

      if (!service) {
        serviceSelect?.classList.add('invalid');
        if (serviceError) serviceError.textContent = 'Please select a service.';
        isValid = false;
      }

      if (termsInput && !termsInput.checked) {
        if (termsError) termsError.textContent = 'Please confirm your agreement to be contacted.';
        isValid = false;
      }

      if (!isValid) {
        formStatus.hidden = true;
        return;
      }

      const summaryLines = [
        'Hello Tejx Digital Solutions,',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Service: ${service}`,
      ];
      if (message) {
        summaryLines.push(`Message: ${message}`);
      }

      const waUrl = `https://wa.me/916374559080?text=${encodeURIComponent(summaryLines.join('\n'))}`;

      formStatus.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = 'Thank you! Your enquiry is ready to send.';

      const body = document.createElement('p');
      body.textContent = 'Tap WhatsApp below to send your details directly to our team, or call +91 63745 59080. We will call you back within one working day.';

      const actions = document.createElement('div');
      actions.className = 'status-actions';

      const waLink = document.createElement('a');
      waLink.href = waUrl;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.className = 'btn btn-whatsapp btn-sm';
      waLink.textContent = 'Send via WhatsApp';

      const callLink = document.createElement('a');
      callLink.href = 'tel:+916374559080';
      callLink.className = 'btn btn-primary btn-sm';
      callLink.textContent = 'Call +91 63745 59080';

      actions.append(waLink, callLink);
      formStatus.append(heading, body, actions);
      formStatus.hidden = false;
      formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* Lightweight Three.js 3D Particle Field in Hero (desktop + reduced-motion safe) */
  const particleCanvas = document.getElementById('hero-3d-canvas');
  if (particleCanvas && !prefersReduced && typeof window.THREE !== 'undefined') {
    try {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({ canvas: particleCanvas, alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
      camera.position.z = 18;

      const count = window.innerWidth >= 1024 ? 110 : 55;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const blue = new THREE.Color(0x0E7CFF);
      const orange = new THREE.Color(0xFF8A1A);

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
        const c = i % 4 === 0 ? orange : blue;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      const resizeCanvas = () => {
        const w = particleCanvas.clientWidth || window.innerWidth;
        const h = particleCanvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });

      let mouseX = 0;
      let mouseY = 0;
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      }, { passive: true });

      const tick = () => {
        points.rotation.y += 0.0007;
        points.rotation.x += 0.0003;
        camera.position.x += (mouseX - camera.position.x) * 0.03;
        camera.position.y += (-mouseY - camera.position.y) * 0.03;
        renderer.render(scene, camera);
        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    } catch {
      /* Graceful fallback if WebGL is unavailable */
    }
  }

  /* Lightweight 3D parallax & card tilt (desktop mouse only, respects reduced motion) */
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHoverFine && !prefersReduced) {
    /* Hero mouse parallax on laptop/rocket depth plane & floating cards */
    const heroSection = document.getElementById('top');
    const depthPlane = document.getElementById('hero-depth-plane');
    const floatCards = document.querySelectorAll('.float-card[data-depth]');

    if (heroSection && depthPlane && floatCards.length) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let rafId = null;

      const animateHero = () => {
        currentX += (targetX - currentX) * 0.085;
        currentY += (targetY - currentY) * 0.085;

        depthPlane.style.setProperty('--scene-x', `${(-currentX * 10).toFixed(2)}px`);
        depthPlane.style.setProperty('--scene-y', `${(-currentY * 7).toFixed(2)}px`);

        floatCards.forEach((card) => {
          const depth = parseFloat(card.getAttribute('data-depth') || '1');
          const moveX = (currentX * 15 * depth).toFixed(2);
          const moveY = (currentY * 11 * depth).toFixed(2);
          const rotY = (currentX * 8).toFixed(2);
          const rotX = (-currentY * 8).toFixed(2);
          card.style.setProperty('--card-x', `${moveX}px`);
          card.style.setProperty('--card-y', `${moveY}px`);
          card.style.setProperty('--card-rx', `${rotX}deg`);
          card.style.setProperty('--card-ry', `${rotY}deg`);
        });

        if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
          rafId = window.requestAnimationFrame(animateHero);
        } else {
          rafId = null;
        }
      };

      const requestHeroTick = () => {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(animateHero);
        }
      };

      heroSection.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || window.innerWidth < 1024) return;
        const rect = heroSection.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        requestHeroTick();
      });

      heroSection.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        requestHeroTick();
      });
    }

    /* Soft 3D hover tilt + specular sheen on service & 3D glass cards */
    const tiltCards = document.querySelectorAll('.service-detail-card, .tilt-3d');
    tiltCards.forEach((card) => {
      const maxAttr = parseFloat(card.getAttribute('data-tilt-max') || '6');
      const maxRy = maxAttr;
      const maxRx = maxAttr * 0.85;

      card.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rotateY = ((px - 0.5) * maxRy).toFixed(2);
        const rotateX = ((0.5 - py) * maxRx).toFixed(2);

        card.style.setProperty('--tilt-rx', `${rotateX}deg`);
        card.style.setProperty('--tilt-ry', `${rotateY}deg`);
        card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-rx', '0deg');
        card.style.setProperty('--tilt-ry', '0deg');
      });
    });
  }

  /* Continuously auto-rotating infinite carousel for Our Projects */
  const portfolioCarousel = document.getElementById('portfolio-carousel');
  const portfolioTrack = document.getElementById('portfolio-track');
  const prevBtn = document.getElementById('portfolio-prev');
  const nextBtn = document.getElementById('portfolio-next');
  const dotsWrap = document.getElementById('portfolio-dots');

  if (portfolioCarousel && portfolioTrack) {
    const originalSlides = Array.from(portfolioTrack.children);
    const total = originalSlides.length;
    const cloneCount = 3;

    if (total > 1) {
      const headClones = originalSlides.slice(0, cloneCount).map((el) => {
        const clone = el.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        return clone;
      });
      const tailClones = originalSlides.slice(-cloneCount).map((el) => {
        const clone = el.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        return clone;
      });

      tailClones.forEach((c) => portfolioTrack.insertBefore(c, portfolioTrack.firstChild));
      headClones.forEach((c) => portfolioTrack.appendChild(c));

      let currentIndex = cloneCount;
      let autoTimer = null;
      let wrapTimer = null;
      let resumeTimer = null;
      let isPaused = false;

      const getVisibleCount = () => {
        if (window.innerWidth >= 1100) return 3;
        if (window.innerWidth >= 720) return 2;
        return 1;
      };

      const updateDots = () => {
        if (!dotsWrap) return;
        const activeReal = ((currentIndex - cloneCount) % total + total) % total;
        dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
          dot.classList.toggle('active', idx === activeReal);
        });
      };

      const applyTransform = (animate) => {
        const pct = (100 / getVisibleCount()) * currentIndex;
        portfolioTrack.style.transition = animate
          ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
          : 'none';
        portfolioTrack.style.transform = `translate3d(-${pct}%, 0, 0)`;
        updateDots();
      };

      const normalizeBounds = () => {
        if (currentIndex >= cloneCount + total) {
          currentIndex = cloneCount + ((currentIndex - cloneCount) % total);
          applyTransform(false);
        } else if (currentIndex < cloneCount) {
          currentIndex = cloneCount + (((currentIndex - cloneCount) % total) + total) % total;
          applyTransform(false);
        }
      };

      const goTo = (nextIdx) => {
        if (wrapTimer !== null) {
          window.clearTimeout(wrapTimer);
          wrapTimer = null;
        }
        /* Snap back into real slide range before advancing if already in clone zone */
        normalizeBounds();
        currentIndex = nextIdx;
        applyTransform(true);
        wrapTimer = window.setTimeout(() => {
          normalizeBounds();
          wrapTimer = null;
        }, 680);
      };

      const stopAuto = () => {
        if (autoTimer !== null) {
          window.clearInterval(autoTimer);
          autoTimer = null;
        }
      };

      const startAuto = () => {
        stopAuto();
        autoTimer = window.setInterval(() => {
          if (!isPaused && !document.hidden) {
            goTo(currentIndex + 1);
          }
        }, 3000);
      };

      prevBtn?.addEventListener('click', () => {
        goTo(currentIndex - 1);
        startAuto();
      });

      nextBtn?.addEventListener('click', () => {
        goTo(currentIndex + 1);
        startAuto();
      });

      dotsWrap?.querySelectorAll('.carousel-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          const targetSlide = parseInt(dot.getAttribute('data-slide') || '0', 10);
          goTo(cloneCount + targetSlide);
          startAuto();
        });
      });

      /* Pause on mouse hover only (never trap touch taps in a permanent hover state) */
      portfolioCarousel.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') isPaused = true;
      });
      portfolioCarousel.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') isPaused = false;
      });

      /* Touch swipe & pause/resume support */
      let touchStartX = 0;
      portfolioCarousel.addEventListener('touchstart', (e) => {
        if (resumeTimer !== null) {
          window.clearTimeout(resumeTimer);
          resumeTimer = null;
        }
        isPaused = true;
        touchStartX = e.touches[0].clientX;
      }, { passive: true });

      const resumeAfterTouch = () => {
        if (resumeTimer !== null) window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(() => {
          isPaused = false;
          startAuto();
          resumeTimer = null;
        }, 1200);
      };

      portfolioCarousel.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
          goTo(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        }
        resumeAfterTouch();
      }, { passive: true });

      portfolioCarousel.addEventListener('touchcancel', resumeAfterTouch, { passive: true });

      window.addEventListener('resize', () => {
        normalizeBounds();
        applyTransform(false);
      });

      applyTransform(false);
      startAuto();
    }
  }
})();
