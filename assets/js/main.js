/**
 * SmartHydro — Greenhouse Field Journal UI Controller
 * Group 18 · Sanjivani University
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initSidebarDrawer();
    initScrollProgressAndSpy();
    initGalleryFilter();
    initLightbox();
  });

  function initThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    const root = document.documentElement;
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('smarthydro-journal-theme', next);
      } catch (err) {}
    });
  }

  function initSidebarDrawer() {
    const menuButton = document.getElementById('menuButton');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('backdrop');
    const links = document.querySelectorAll('.chapter-link');

    if (!menuButton || !sidebar || !backdrop) return;

    function setOpen(open) {
      sidebar.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    menuButton.addEventListener('click', () => {
      setOpen(!sidebar.classList.contains('open'));
    });

    backdrop.addEventListener('click', () => setOpen(false));

    links.forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  function initScrollProgressAndSpy() {
    const bar = document.getElementById('progressBar');
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const links = Array.from(document.querySelectorAll('.chapter-link'));

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        bar.style.width = pct.toFixed(2) + '%';
      }

      let activeId = sections[0] ? sections[0].id : 'overview';
      const offset = scrollTop + 140;
      sections.forEach((sec) => {
        if (offset >= sec.offsetTop) {
          activeId = sec.id;
        }
      });

      links.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initGalleryFilter() {
    const buttons = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('#galleryGrid .gallery-item');
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        items.forEach((item) => {
          const match = filter === 'all' || item.getAttribute('data-category') === filter;
          item.style.display = match ? '' : 'none';
        });
      });
    });
  }

  function initLightbox() {
    const modal = document.getElementById('lightbox');
    const imgEl = document.getElementById('lightboxImage');
    const capEl = document.getElementById('lightboxCaption');
    const countEl = document.getElementById('lightboxCount');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    if (!modal || !imgEl || !capEl) return;

    let groupItems = [];
    let currentIndex = 0;

    function render() {
      const entry = groupItems[currentIndex];
      if (!entry) return;
      imgEl.src = entry.src;
      imgEl.alt = entry.caption || 'Enlarged figure';
      capEl.textContent = entry.caption || '';
      if (countEl) {
        countEl.textContent = groupItems.length > 1 ? `${currentIndex + 1} / ${groupItems.length}` : '';
      }
      if (prevBtn) prevBtn.style.display = groupItems.length > 1 ? 'inline-flex' : 'none';
      if (nextBtn) nextBtn.style.display = groupItems.length > 1 ? 'inline-flex' : 'none';
    }

    function openItems(items, index) {
      groupItems = items;
      currentIndex = Math.max(0, Math.min(index, items.length - 1));
      render();
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    function step(delta) {
      if (groupItems.length <= 1) return;
      currentIndex = (currentIndex + delta + groupItems.length) % groupItems.length;
      render();
    }

    document.querySelectorAll('[data-zoom]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const container = el.closest('[data-zoom-group]');
        const peers = container
          ? Array.from(container.querySelectorAll('[data-zoom]')).filter(
              (node) => node.style.display !== 'none'
            )
          : [el];
        const items = peers.map((node) => ({
          src: node.getAttribute('data-zoom'),
          caption: node.getAttribute('data-caption') || ''
        }));
        const idx = Math.max(0, peers.indexOf(el));
        openItems(items, idx);
      });
    });

    window.openLightbox = function (src, caption) {
      openItems([{ src, caption: caption || '' }], 0);
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); step(1); });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
  }
})();
