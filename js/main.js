// ============================================================
// Matale Village Geo-Portal — shared front-end behaviour
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* Navbar shadow on scroll */
  const nav = document.querySelector('.navbar-matale');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
  }

  /* Highlight active nav link */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-matale .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path) link.classList.add('active');
  });

  /* Scroll reveal via IntersectionObserver */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-reveal-delay') || 0;
          setTimeout(() => entry.target.classList.add('is-visible'), delay);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* Animated stat counters */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      let cur = 0;
      const step = Math.max(1, Math.round(target / 60));
      const iv = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(iv); }
        el.textContent = cur.toLocaleString() + suffix;
      }, 22);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, obs) => {
        entries.forEach(e => { if (e.isIntersecting) { run(); obs.disconnect(); } });
      }, { threshold: 0.4 }).observe(el);
    } else { run(); }
  });

  /* ---------------- Hero background image carousel (3 shifting images) ---------------- */
  const heroBgCarousel = document.getElementById('heroBgCarousel');
  if (heroBgCarousel) {
    /* Auto-recover any slide image that fails to load (e.g. a missing
       local file path) by swapping in its data-fallback URL, so the
       carousel never shows a blank/broken slide. */
    heroBgCarousel.querySelectorAll('.hero-bg-slide img').forEach(img => {
      img.addEventListener('error', function onError() {
        const fallback = img.getAttribute('data-fallback');
        if (fallback && img.src !== fallback) {
          img.src = fallback;
        }
        img.removeEventListener('error', onError);
      });
    });

    const slides = heroBgCarousel.querySelectorAll('.hero-bg-slide');
    const dots = document.querySelectorAll('.hero-bg-dot');
    let active = 0;
    const INTERVAL_MS = 5000;

    const goTo = (index) => {
      slides[active].classList.remove('is-active');
      if (dots.length) dots[active].classList.remove('is-active');
      active = index % slides.length;
      slides[active].classList.add('is-active');
      if (dots.length) dots[active].classList.add('is-active');
    };

    let timer = setInterval(() => goTo(active + 1), INTERVAL_MS);

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        clearInterval(timer);
        goTo(i);
        timer = setInterval(() => goTo(active + 1), INTERVAL_MS);
      });
    });
  }

  /* ---------------- Gallery: filter + lightbox ---------------- */
  const galleryGrid = document.getElementById('galleryGrid');
  if (galleryGrid) {
    const pills = document.querySelectorAll('.filter-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.getAttribute('data-filter');
        document.querySelectorAll('.gallery-item').forEach(item => {
          const cat = item.getAttribute('data-cat');
          item.parentElement.style.display = (filter === 'all' || filter === cat) ? '' : 'none';
        });
      });
    });

    const overlay = document.getElementById('lightboxOverlay');
    const overlayImg = document.getElementById('lightboxImg');
    const overlayCap = document.getElementById('lightboxCaption');
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        overlayImg.src = img.src;
        overlayImg.alt = img.alt;
        overlayCap.textContent = img.alt;
        overlay.classList.add('open');
      });
    });
    const closeBtn = document.getElementById('lightboxClose');
    if (closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
    if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });
  }

  /* ---------------- Community comments (stored locally in this browser) ---------------- */
  const commentForm = document.getElementById('commentForm');
  const commentList = document.getElementById('commentList');
  const STORAGE_KEY = 'matale_village_comments';

  const loadComments = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  };
  const saveComments = (list) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list));

  const renderComments = () => {
    if (!commentList) return;
    const list = loadComments();
    const seed = [
      { name: 'Nadeesha K.', text: 'Would love to see the cinnamon peeling demonstration times listed on the Geo-Portal page for visitors planning a day trip.', date: '2 days ago' },
      { name: 'Ruwan P.', text: 'Great initiative! Can we get a layer showing the bus routes from Kandy to the village centre?', date: '5 days ago' }
    ];
    const all = [...list, ...seed];
    commentList.innerHTML = all.map(c => `
      <div class="comment-card" data-reveal>
        <div class="d-flex justify-content-between">
          <strong>${escapeHtml(c.name)}</strong>
          <span class="comment-meta">${escapeHtml(c.date)}</span>
        </div>
        <p class="mb-0 mt-1">${escapeHtml(c.text)}</p>
      </div>
    `).join('');
  };

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  if (commentForm) {
    renderComments();
    commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('commentName').value.trim();
      const text = document.getElementById('commentText').value.trim();
      if (!name || !text) return;
      const list = loadComments();
      list.unshift({ name, text, date: 'just now' });
      saveComments(list);
      commentForm.reset();
      renderComments();
      const toast = document.getElementById('commentToast');
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
      }
    });
  }

  /* Contact form (front-end only demo) */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = document.getElementById('contactStatus');
      status.textContent = 'Thank you — your message has been noted. Our village council will respond within 2–3 days.';
      status.classList.remove('d-none');
      contactForm.reset();
    });
  }

  /* Newsletter form */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = document.getElementById('newsletterStatus');
      if (status) {
        status.textContent = 'Subscribed! Look out for the village newsletter in your inbox.';
        status.classList.remove('d-none');
      }
      newsletterForm.reset();
    });
  }

});


/* =========================================
   CULTURE IMAGE AUTO SLIDER
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const slides = document.querySelectorAll(".culture-slide");
    const dots = document.querySelectorAll(".slider-dot");

    if (slides.length === 0) return;

    let currentSlide = 0;

    function showSlide(index) {

        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle("active", i === index);
        });

    }

    function nextSlide() {

        currentSlide++;

        if (currentSlide >= slides.length) {
            currentSlide = 0;
        }

        showSlide(currentSlide);

    }

    // Auto change every 5 seconds
    setInterval(nextSlide, 5000);

    // Allow users to click dots
    dots.forEach((dot, index) => {

        dot.addEventListener("click", function () {

            currentSlide = index;
            showSlide(currentSlide);

        });

    });

});