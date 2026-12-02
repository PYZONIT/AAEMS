/* ==========================================================================
   AAEMS — Site interactions and motion
   Behaviour (navigation, gallery, lightbox) is plain JavaScript working on the
   server-rendered markup. Motion is layered on top with GSAP + ScrollTrigger
   and Lenis. If the visitor prefers reduced motion, the page stays fully
   usable and static: nothing is hidden by default.

   Pages are separate documents (links are ordinary <a> elements), so this runs
   exactly once per page load — see components/SiteScripts.tsx. React components
   that need the shared scroller or scroll lock read them from `site`.
   ========================================================================== */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/** Shared state for React components (campus explorer, forms). */
export const site = {
  ready: false,
  motion: false,
  lenis: null,
  lockScroll: () => {},
  scrollTo: (target) => target.scrollIntoView(),
  refresh: () => {},
};

export function initSite() {
  if (site.ready) return;
  site.ready = true;

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktopNav = window.matchMedia('(min-width: 1180px)');

  const motion = !reduceMotion;
  site.motion = motion;
  site.refresh = () => { if (motion) ScrollTrigger.refresh(); };
  if (motion) {
    root.classList.add('has-motion');
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power3.out', duration: 1 });
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* ---- Smooth scrolling ------------------------------------------------ */
  let lenis = null;
  if (motion) {
    lenis = new Lenis({ lerp: 0.1 });
    site.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  let scrollLocks = 0;
  const lockScroll = (lock) => {
    scrollLocks = Math.max(0, scrollLocks + (lock ? 1 : -1));
    root.style.overflow = scrollLocks ? 'hidden' : '';
    if (lenis) { if (scrollLocks) lenis.stop(); else lenis.start(); }
  };

  site.lockScroll = lockScroll;

  const header = $('[data-header]');
  const scrollToTarget = (target) => {
    const offset = -((header ? header.offsetHeight : 0) + 12);
    if (lenis) {
      // Measure where the target will rest, ignoring any reveal offset it still carries
      const pending = parseFloat(gsap.getProperty(target, 'y')) || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - pending + offset;
      lenis.scrollTo(Math.max(0, top), { duration: 1.5 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  site.scrollTo = scrollToTarget;

  /* ---- Current page marker in the navigation ---------------------------- */
  const norm = (path) => path.replace(/\/+$/, '') || '/';
  const here = norm(window.location.pathname);
  $$('.nav-link, .menu__link').forEach((a) => {
    const url = new URL(a.href, window.location.href);
    if (norm(url.pathname) === here && !url.hash) a.setAttribute('aria-current', 'page');
  });
  const parent = { '/campus-life': 'campus', '/calendar': 'academics', '/book-a-visit': 'admissions' }[here];
  if (parent) $$(`.nav-link[data-nav="${parent}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));

  /* ---- Header state + scroll progress ---------------------------------- */
  const progress = $('[data-progress]');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (progress) {
      const max = root.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0})`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- Text splitting -------------------------------------------------- */
  // Wraps each word of an element (keeping <em>, <br> and links intact).
  const wrapWords = (el, build) => {
    let index = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
            else frag.appendChild(build(part, index++));
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
  };

  if (motion) {
    // Headings: each word rises out of its own mask
    $$('[data-split]').forEach((el) => {
      wrapWords(el, (word) => {
        const outer = document.createElement('span');
        outer.className = 'w';
        const inner = document.createElement('span');
        inner.className = 'w__i';
        inner.textContent = word;
        outer.appendChild(inner);
        return outer;
      });
    });
    // Hero headline: letter by letter
    $$('[data-hero-title] .hero__line').forEach((line) => {
      wrapWords(line, (word) => {
        const outer = document.createElement('span');
        outer.className = 'hero__word';
        Array.from(word).forEach((letter) => {
          const ch = document.createElement('span');
          ch.className = 'ch';
          ch.textContent = letter;
          outer.appendChild(ch);
        });
        return outer;
      });
    });
    // Motto: word by word
    $$('[data-motto-text]').forEach((el) => {
      wrapWords(el, (word) => {
        const span = document.createElement('span');
        span.className = 'sw';
        span.textContent = word;
        return span;
      });
    });
  }

  /* ---- Navigation ------------------------------------------------------ */
  const burger = $('[data-burger]');
  const setNav = (open) => {
    if (!burger || root.classList.contains('nav-open') === open) return;
    root.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    lockScroll(open);
  };
  if (burger) {
    burger.addEventListener('click', () => setNav(!root.classList.contains('nav-open')));
    desktopNav.addEventListener('change', (e) => { if (e.matches) setNav(false); });
    $$('.primary-nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
  }

  $$('.nav-item.has-menu').forEach((item) => {
    const toggle = $('.nav-toggle', item);
    const setOpen = (open) => {
      item.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      $$('.nav-item.has-menu.is-open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          $('.nav-toggle', other).setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.remove('is-dismissed');
      setOpen(open);
    });
    item.addEventListener('mouseleave', () => {
      item.classList.remove('is-dismissed');
      if (desktopNav.matches) setOpen(false);
    });
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) {
        item.classList.remove('is-dismissed');
        if (desktopNav.matches) setOpen(false);
      }
    });
    item.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !desktopNav.matches) return;
      setOpen(false);
      item.classList.add('is-dismissed');
      $('.nav-link', item).focus();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) {
      setNav(false);
      burger.focus();
    }
  });

  /* ---- Hero slideshow -------------------------------------------------- */
  const hero = $('[data-hero]');
  let startHero = () => {};
  if (hero) {
    const slides = $$('.hero__slide', hero);
    const dots = $$('.hero__dots button', hero);
    const indexEl = $('[data-hero-index]', hero);
    const captionEl = $('[data-hero-caption]', hero);
    const INTERVAL = 7000;
    let current = 0;
    let timer = null;

    hero.style.setProperty('--hero-interval', `${INTERVAL}ms`);

    const hydrate = (slide) => {
      const img = $('img[data-src]', slide);
      if (!img) return;
      img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    };

    const goTo = (next) => {
      next = (next + slides.length) % slides.length;
      hydrate(slides[next]);
      hydrate(slides[(next + 1) % slides.length]);
      slides.forEach((s, i) => s.classList.toggle('is-active', i === next));
      dots.forEach((d, i) => {
        d.classList.remove('is-active');
        if (i === next) { void d.offsetWidth; d.classList.add('is-active'); } // restart progress
      });
      indexEl.textContent = String(next + 1).padStart(2, '0');
      captionEl.textContent = dots[next].dataset.caption;
      current = next;
    };

    const play = () => {
      window.clearInterval(timer);
      if (reduceMotion) return;
      timer = window.setInterval(() => goTo(current + 1), INTERVAL);
    };

    dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); play(); }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearInterval(timer); else play();
    });

    startHero = () => {
      if (reduceMotion) { hero.classList.add('is-paused'); return; }
      goTo(0);
      play();
    };
  }

  /* ---- Philosophy triptych --------------------------------------------- */
  const trip = $('[data-trip]');
  if (trip) {
    const panels = $$('.trip__panel', trip);
    const activate = (panel) => {
      if (panel.classList.contains('is-active')) return;
      panels.forEach((p) => {
        const on = p === panel;
        p.classList.toggle('is-active', on);
        $('.trip__toggle', p).setAttribute('aria-expanded', String(on));
      });
    };
    panels.forEach((panel) => {
      panel.addEventListener('click', () => activate(panel));
      panel.addEventListener('focusin', () => activate(panel));
      if (finePointer) panel.addEventListener('mouseenter', () => activate(panel));
    });
  }

  /* ---- Marquees --------------------------------------------------------- */
  const marquees = $$('[data-marquee]').map((el) => {
    const track = $('.marquee__track', el);
    const copies = Math.ceil(window.innerWidth / Math.max(track.offsetWidth, 1)) + 2;
    for (let i = 1; i < copies; i += 1) el.appendChild(track.cloneNode(true));
    return { el, dir: parseFloat(el.dataset.marquee) || -1, tween: null };
  });

  /* ---- Gallery: filters + lightbox ------------------------------------- */
  const gallery = $('[data-gallery]');
  if (gallery) {
    const items = $$('.g-item', gallery);
    const filters = $$('[data-filter]');
    const visible = () => items.filter((item) => !item.hidden);

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('is-active')) return;
        filters.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        const cat = btn.dataset.filter;
        const apply = () => {
          items.forEach((item) => { item.hidden = cat !== 'all' && item.dataset.cat !== cat; });
          gallery.classList.remove('is-switching');
          if (motion) {
            gsap.killTweensOf(items);
            gsap.fromTo(visible(),
              { autoAlpha: 0, y: 30, scale: 0.96 },
              { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.04, overwrite: true });
            ScrollTrigger.refresh();
          }
        };
        if (!motion) { apply(); return; }
        gallery.classList.add('is-switching');
        window.setTimeout(apply, 360);
      });
    });

    const box = $('[data-lightbox]');
    if (box) {
      const img = $('[data-lightbox-img]', box);
      const caption = $('[data-lightbox-caption]', box);
      const count = $('[data-lightbox-count]', box);
      const closeBtn = $('[data-lightbox-close]', box);
      const controls = [closeBtn, $('[data-lightbox-prev]', box), $('[data-lightbox-next]', box)];
      let set = [];
      let at = 0;
      let opener = null;

      box.hidden = false;

      const show = (i) => {
        at = (i + set.length) % set.length;
        const item = set[at];
        img.classList.remove('is-ready');
        const next = new Image();
        next.onload = () => {
          img.src = next.src;
          img.alt = $('img', item).alt;
          window.requestAnimationFrame(() => img.classList.add('is-ready'));
        };
        next.src = item.href;
        caption.textContent = item.dataset.caption;
        count.textContent = `${String(at + 1).padStart(2, '0')} / ${String(set.length).padStart(2, '0')}`;
      };
      const open = (item) => {
        set = visible();
        opener = item;
        box.classList.add('is-open');
        lockScroll(true);
        show(set.indexOf(item));
        closeBtn.focus();
      };
      const close = () => {
        box.classList.remove('is-open');
        lockScroll(false);
        if (opener) opener.focus({ preventScroll: true });
      };

      items.forEach((item) => item.addEventListener('click', (e) => { e.preventDefault(); open(item); }));
      closeBtn.addEventListener('click', close);
      controls[1].addEventListener('click', () => show(at - 1));
      controls[2].addEventListener('click', () => show(at + 1));
      box.addEventListener('click', (e) => { if (e.target.classList.contains('lightbox__stage')) close(); });

      document.addEventListener('keydown', (e) => {
        if (!box.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
        if (e.key === 'Tab') {
          const i = controls.indexOf(document.activeElement);
          e.preventDefault();
          controls[(i + (e.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
        }
      });

      let touchX = null;
      box.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
        touchX = null;
      }, { passive: true });
    }
  }

  /* ---- "Book a visit" links switch the enquiry form (a React component) -- */
  $$('[data-visit]').forEach((link) => link.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('aaems:visit'));
  }));

  /* ---- In-page anchors and page-to-page transition --------------------- */
  const loader = $('[data-loader]');
  const samePage = (url) => norm(url.pathname) === here;

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, window.location.href);
    if (!/^https?:$/.test(url.protocol) || url.origin !== window.location.origin) return;
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files (images, documents) open normally

    if (samePage(url)) {
      if (!url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
      window.history.replaceState(null, '', url.hash);
      return;
    }

    if (!motion || !loader) return;
    e.preventDefault();
    $('[data-loader-count]', loader).textContent = '';
    gsap.set(loader, { autoAlpha: 1 });
    gsap.fromTo(loader, { yPercent: 100 }, {
      yPercent: 0,
      duration: 0.7,
      ease: 'expo.inOut',
      onComplete: () => { window.location.href = url.href; },
    });
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && motion && loader) gsap.set(loader, { yPercent: -100 });
  });

  /* ---- Footer year ----------------------------------------------------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ======================================================================
     MOTION
     ====================================================================== */
  const whenLoaded = new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
    window.setTimeout(resolve, 3000);
  });

  if (!motion) {
    root.classList.add('is-loaded');
    startHero();
    return;
  }

  /* ---- Cursor ----------------------------------------------------------- */
  const cursor = $('[data-cursor-el]');
  if (cursor && finePointer) {
    const label = $('[data-cursor-label]', cursor);
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
    window.addEventListener('mousemove', (e) => {
      cursor.classList.remove('is-hidden');
      moveX(e.clientX);
      moveY(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('mouseover', (e) => {
      const labelled = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, label, [role="tab"], .trip__panel');
      cursor.classList.toggle('is-active', Boolean(labelled));
      cursor.classList.toggle('is-link', Boolean(link) && !labelled);
      if (labelled) label.textContent = labelled.dataset.cursor;
    });
  }

  /* ---- Magnetic buttons -------------------------------------------------- */
  if (finePointer) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - (r.left + r.width / 2)) * 0.28,
          y: (e.clientY - (r.top + r.height / 2)) * 0.4,
          duration: 0.5,
          overwrite: 'auto',
        });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      });
    });
  }

  /* ---- Marquee motion: speed and direction follow the scroll ------------ */
  marquees.forEach((m) => {
    const tracks = $$('.marquee__track', m.el);
    m.tween = gsap.fromTo(tracks,
      { xPercent: m.dir < 0 ? 0 : -100 },
      { xPercent: m.dir < 0 ? -100 : 0, duration: 26, ease: 'none', repeat: -1 });
    m.tween.totalTime(m.tween.duration() * 500); // room to run backwards
  });
  if (marquees.length) {
    let settle = null;
    ScrollTrigger.create({
      onUpdate(self) {
        const boost = clamp(Math.abs(self.getVelocity()) / 300, 0, 7);
        const sign = self.direction < 0 ? -1 : 1;
        marquees.forEach((m) => gsap.to(m.tween, { timeScale: sign * (1 + boost), duration: 0.25, overwrite: true }));
        if (settle) settle.kill();
        settle = gsap.delayedCall(0.25, () => {
          marquees.forEach((m) => gsap.to(m.tween, { timeScale: sign, duration: 1.2, overwrite: true }));
        });
      },
    });
  }

  /* ---- Hero: intro, then the arch opens as you scroll ------------------- */
  const intro = gsap.timeline({ paused: true });
  intro.from('.site-header', { yPercent: -100, duration: 1.1, ease: 'expo.out', clearProps: 'transform' }, 0.25);

  // Inner pages: the page hero plays once the curtain lifts
  const pageHero = $('[data-page-hero]');
  if (pageHero) {
    const words = $$('[data-split] .w__i', pageHero);
    if (words.length) intro.from(words, { yPercent: 120, rotate: 5, duration: 1.25, ease: 'expo.out', stagger: 0.05 }, 0.1);
    const items = $$('[data-intro]', pageHero);
    if (items.length) intro.from(items, { autoAlpha: 0, y: 30, duration: 1, stagger: 0.09 }, 0.45);
    $$('[data-intro-wipe]', pageHero).forEach((el, i) => {
      intro.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1 + i * 0.15);
      const img = $('img', el);
      if (img) intro.from(img, { scale: 1.35, duration: 2.2, ease: 'expo.out' }, 0.1 + i * 0.15);
    });
  }

  if (hero) {
    const win = $('[data-hero-window]', hero);
    const media = $('[data-hero-media]', hero);
    const copy = $('[data-hero-copy]', hero);
    const shade = $('[data-hero-shade]', hero);
    const motto = $('[data-hero-motto]', hero);
    const mottoWords = $$('.sw', motto);
    const extras = [$('[data-hero-badge]', hero), $('[data-hero-pager]', hero), $('[data-hero-scroll]', hero), $('.hero__lattice', hero)];

    intro
      .from($$('.hero__title .ch', hero), { yPercent: 125, rotate: 6, duration: 1.3, ease: 'expo.out', stagger: 0.024 }, 0.1)
      .from('.hero__eyebrow', { autoAlpha: 0, y: 20, duration: 0.9 }, 0.2)
      .from('.hero__visual', { autoAlpha: 0, yPercent: 14, duration: 1.6, ease: 'expo.out' }, 0.15)
      .from('.hero__slide img', { filter: 'blur(14px)', duration: 1.4, ease: 'power2.out', clearProps: 'filter' }, 0.15)
      .from('.hero__lead', { autoAlpha: 0, y: 30, duration: 1 }, 0.75)
      .from('.hero__actions > *', { autoAlpha: 0, y: 30, duration: 0.9, stagger: 0.1 }, 0.9)
      .from('.hero__badge-disc', { scale: 0, rotate: -160, duration: 1.4, ease: 'back.out(1.5)' }, 0.95)
      .from('.hero__pager, .hero__scroll', { autoAlpha: 0, y: 12, duration: 0.8 }, 1.25);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (min-height: 600px)', () => {
      const ARCH = 'inset(15vh 6vw 10vh 62vw round 16vw 16vw 0vw 0vw)';
      const FULL = 'inset(0vh 0vw 0vh 0vw round 0vw 0vw 0vw 0vw)';
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(win, { clipPath: ARCH }, { clipPath: FULL, duration: 0.62, ease: 'power2.inOut' }, 0)
        .fromTo(media, { x: () => window.innerWidth * 0.28, scale: 1.12 }, { x: 0, scale: 1, duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(copy, { yPercent: -14, autoAlpha: 0, duration: 0.26 }, 0)
        .to(extras, { autoAlpha: 0, duration: 0.2 }, 0)
        .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.38)
        .fromTo($('.eyebrow', motto), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.52)
        .fromTo(mottoWords, { autoAlpha: 0, yPercent: 60, rotate: 4 }, { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 0.16, stagger: 0.03, ease: 'power2.out' }, 0.55)
        .fromTo($('.hero__motto-sub', motto), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.86)
        .to({}, { duration: 0.08 });
    });

    mm.add('(max-width: 899px), (max-height: 599px)', () => {
      gsap.fromTo(media, { yPercent: -4 }, {
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: win, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.fromTo(mottoWords, { opacity: 0.14 }, {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: motto, start: 'top 92%', end: 'top 38%', scrub: true },
      });
    });
  }

  /* ---- Reusable scroll effects ------------------------------------------ */
  const delayOf = (el) => (parseFloat(el.style.getPropertyValue('--d')) || 0) / 1000;

  const applyEffects = (scope) => {
    // The page hero has its own intro (above); only its parallax is scroll-driven
    if (scope.hasAttribute('data-page-hero')) {
      $$('[data-hero-drift]', scope).forEach((el) => {
        gsap.to(el, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom top', scrub: true } });
      });
      return;
    }
    $$('[data-split]', scope).forEach((el) => {
      gsap.from($$('.w__i', el), {
        yPercent: 120,
        rotate: 5,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.055,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    $$('[data-reveal]', scope).forEach((el) => {
      const type = el.dataset.reveal;
      const st = { trigger: type === 'wipe' ? el.parentElement : el, start: 'top 88%', once: true };
      if (type === 'wipe') {
        gsap.fromTo(el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: delayOf(el), scrollTrigger: st, clearProps: 'clipPath' });
        const img = $('img', el);
        if (img) gsap.from(img, { scale: 1.4, duration: 2.1, ease: 'expo.out', delay: delayOf(el), scrollTrigger: st });
      } else {
        gsap.from(el, {
          autoAlpha: 0,
          y: type === 'fade' ? 0 : 44,
          duration: 1.1,
          delay: delayOf(el),
          scrollTrigger: st,
        });
      }
    });

    $$('[data-stagger]', scope).forEach((el) => {
      gsap.from(el.children, {
        autoAlpha: 0,
        y: 36,
        duration: 0.9,
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    $$('.draw', scope).forEach((svg) => {
      gsap.fromTo($$('[pathLength]', svg),
        { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.18, scrollTrigger: { trigger: svg, start: 'top 90%', once: true } });
    });

    $$('[data-count]', scope).forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const state = { v: 0 };
      el.textContent = '0';
      gsap.to(state, {
        v: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(state.v); },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    });

    $$('[data-parallax-img]', scope).forEach((img) => {
      const frame = img.parentElement;
      gsap.fromTo(img, { y: 0 }, {
        y: () => -(img.offsetHeight - frame.offsetHeight),
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    });

    $$('[data-drift]', scope).forEach((el) => {
      const dir = parseFloat(el.dataset.drift) || 1;
      gsap.fromTo(el, { xPercent: -14 * dir }, {
        xPercent: 14 * dir,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });

    $$('[data-rotate]', scope).forEach((el) => {
      gsap.fromTo(el, { rotate: 0 }, {
        rotate: 90,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });

    $$('ol.thread', scope).forEach((el) => {
      gsap.fromTo(el, { '--p': 0 }, {
        '--p': 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 55%', scrub: 0.5 },
      });
      gsap.from(el.children, {
        autoAlpha: 0,
        x: 30,
        duration: 0.9,
        stagger: 0.18,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
    });
  };

  /* ---- Section-specific effects ----------------------------------------- */
  const sectionEffects = {
    // Opening scene: the name hangs in cloud; scrolling parts the cloud over the wide
    // aerial, moves in on the campus and brings the headline up.
    cinema(scope) {
      const stage = $('.cinema__stage', scope);
      const wide = $('[data-cinema-wide]', scope);
      const fog = $('[data-cinema-fog]', scope);
      const name = $('[data-cinema-name]', scope);
      const copy = $('[data-cinema-copy]', scope);
      const welcome = $('[data-cinema-welcome]', scope);
      const people = $('[data-cinema-people] img', scope);
      const hint = $('[data-cinema-scroll]', scope);
      const clouds = $$('[data-cloud]', scope);
      const lines = $$('.cinema__title span', scope);

      // Behind the moving photograph sits a still copy of it (the file the browser already
      // chose, so nothing more is downloaded). Some screens, interactive boards especially,
      // now and then fail to paint part of a moving picture in time; where that happens the
      // visitor sees the campus there instead of a block of background colour.
      const wideImg = wide && $('img', wide);
      if (stage && wideImg) {
        const backdrop = () => {
          if (wideImg.currentSrc) stage.style.backgroundImage = `url("${wideImg.currentSrc}")`;
        };
        if (wideImg.complete) backdrop();
        else wideImg.addEventListener('load', backdrop, { once: true });
      }

      // A lighter scene where the full one is more than the device can paint in time
      // (ultra-wide and 4K screens, interactive boards, modest graphics): fewer clouds, no
      // cloud shadows, and the clouds grow less as they part (cinema.css ".cinema.is-lite").
      // Otherwise the browser skips painting patches of the scene and it flickers.
      // Screen size counts in real pixels: a 4K board scaled to 150% still paints 4K.
      const dpr = window.devicePixelRatio || 1;
      const screenPixels = window.innerWidth * window.innerHeight * dpr * dpr;
      const modestDevice = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
      let lite = screenPixels > 4.5e6 || window.innerWidth >= 1800 || Boolean(modestDevice);
      scope.classList.toggle('is-lite', lite);
      if (!lite) {
        // ...and a check while the name arrives: if frames keep coming late, go light
        let frames = 0;
        let late = 0;
        let last = performance.now();
        const sample = (now) => {
          if (now - last > 34) late++;
          last = now;
          frames++;
          if (frames < 90) requestAnimationFrame(sample);
          else if (late > 15) {
            lite = true;
            scope.classList.add('is-lite');
            ScrollTrigger.refresh();
          }
        };
        requestAnimationFrame(sample);
      }

      // Clouds drift a little on their own, so the still frame is alive
      clouds.forEach((cloud, i) => {
        gsap.to(cloud, { xPercent: i % 2 ? 3 : -3, yPercent: i % 3 ? -2 : 2, duration: 9 + i * 1.3, ease: 'sine.inOut', repeat: -1, yoyo: true });
      });

      // Arriving: the name resolves out of the cloud
      intro
        .from([...name.children].filter((el) => el.tagName === 'P'), { autoAlpha: 0, y: 34, filter: 'blur(14px)', duration: 1.8, ease: 'power3.out', stagger: 0.16, clearProps: 'filter' }, 0.2)
        .from(hint, { autoAlpha: 0, duration: 1 }, 1.4);

      // ...then the IB seal: it turns in, a gold ring draws round it, the PYP ribbon
      // unfurls from behind it and the hairlines run out to either side.
      const ib = $('[data-ib]', name);
      if (ib) {
        intro
          .from($('[data-ib-seal]', ib), { autoAlpha: 0, scale: 0.35, rotation: -140, duration: 1.3, ease: 'back.out(1.5)' }, 1.0)
          .fromTo($('[data-ib-trace]', ib), { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: 1.4, ease: 'power2.inOut' }, 1.35)
          .fromTo($('[data-ib-ribbon] img', ib), { clipPath: 'inset(0% 100% 0% 0%)', x: -24 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 1.1, ease: 'power3.out', clearProps: 'clipPath' }, 1.7)
          .from($$('[data-ib-line]', ib), { scaleX: 0, duration: 1.2, ease: 'power3.out' }, 1.9)
          .from($('[data-ib-note]', ib), { autoAlpha: 0, y: 12, letterSpacing: '0.5em', duration: 1.2, ease: 'power3.out' }, 2.05);
      }

      const syncHeader = (self) => {
        // Once the visitor starts scrolling, the "Scroll" cue goes, even if its fade-in is still running
        scope.classList.toggle('is-moved', self.progress > 0.01);
        if (!header) return;
        // See-through only over the clouds and the aerial view, not over the light welcome page
        const inHero = self.scroll() < self.end - 1 && self.progress < 0.58;
        header.classList.toggle('is-cinema', inHero);
        header.classList.toggle('is-cloud', inHero && self.progress < 0.2);
      };
      // Before the trigger is measured: see-through only if the page opens at the top
      if (header && window.scrollY < 10) header.classList.add('is-cinema', 'is-cloud');

      gsap.set(copy, { autoAlpha: 0 });
      gsap.set(welcome, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(lines, { yPercent: 70, autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: () => `+=${window.innerHeight * (window.innerWidth < 700 ? 2 : 2.8)}`,
          pin: stage,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // The see-through header belongs to the hero only. Read the real scroll position each
          // time, so a reload mid-page or a #section link never leaves it switched on below.
          onUpdate: syncHeader,
          onToggle: syncHeader,
          onRefresh: syncHeader,
        },
      });
      tl.fromTo(wide, { scale: 1.32 }, { scale: 1.06, duration: 0.5, ease: 'power1.out' }, 0)
        .to(fog, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.02)
        .to(name, { autoAlpha: 0, scale: 1.22, yPercent: -6, duration: 0.22, ease: 'power1.in' }, 0)
        .to(hint, { autoAlpha: 0, duration: 0.06 }, 0);
      clouds.forEach((cloud, i) => {
        const [dx, dy] = cloud.dataset.cloud.split(',').map(Number);
        tl.to(cloud, { x: () => dx * window.innerWidth * 0.75, y: () => dy * window.innerHeight * 0.7, scale: () => (lite ? 1.15 : 1.5), duration: 0.42, ease: 'power1.in' }, 0.02 + i * 0.012)
          .to(cloud, { opacity: 0, duration: 0.2 }, 0.26 + i * 0.012);
      });
      // One photograph throughout: once the clouds have gone the view keeps flying in on
      // the campus (no second photo cross-fading over it, which read as a double exposure)
      tl.to(wide, { scale: 1.2, duration: 0.2, ease: 'power1.inOut' }, 0.5)
        // ...then the light welcome page wipes up over it, its photo settling as it comes
        .to(welcome, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.16, ease: 'power3.inOut' }, 0.54)
        .fromTo(people, { scale: 1.18 }, { scale: 1, duration: 0.3, ease: 'power2.out' }, 0.54)
        .to(copy, { autoAlpha: 1, duration: 0.05 }, 0.64)
        .to(lines, { yPercent: 0, autoAlpha: 1, duration: 0.16, ease: 'power3.out', stagger: 0.04 }, 0.64)
        .from($$('.eyebrow, .cinema__lead, .cinema__status, .cinema__actions', copy), { autoAlpha: 0, y: 24, duration: 0.12, ease: 'power2.out', stagger: 0.03 }, 0.72)
        .to({}, { duration: 0.12 });
    },

    // Full-screen chapters: each photograph wipes up over the last
    chapters(scope) {
      const stage = $('.chapters__stage', scope);
      const slides = $$('[data-chapter]', scope);
      const bar = $('[data-chapters-bar]', scope);
      if (slides.length < 2) return;
      slides.forEach((slide, i) => { slide.style.zIndex = String(i + 1); });
      gsap.set(slides.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: () => `+=${window.innerHeight * (slides.length - 1) * 0.95}`,
          pin: stage,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => { bar.style.transform = `scaleX(${self.progress.toFixed(4)})`; },
        },
      });
      slides.forEach((slide, i) => {
        if (!i) return;
        const at = i - 1;
        tl.to(slide, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, at)
          .fromTo($('img', slide), { scale: 1.3 }, { scale: 1, duration: 1, ease: 'power2.out' }, at)
          .to($('img', slides[i - 1]), { scale: 1.12, yPercent: -6, duration: 1 }, at)
          .from($$('.chapter__text > *', slide), { autoAlpha: 0, y: 60, duration: 0.45, stagger: 0.07, ease: 'power3.out' }, at + 0.5);
      });
      // First chapter arrives as the section scrolls in
      gsap.from($$('.chapter__text > *', slides[0]), {
        autoAlpha: 0, y: 60, duration: 1, stagger: 0.1,
        scrollTrigger: { trigger: scope, start: 'top 55%', once: true },
      });
    },

    // Vision → Mission. Large screens: the stage pins, the mission photograph wipes up
    // over the vision one and the statements trade places. Elsewhere: each panel reveals.
    vm(scope) {
      const stage = $('.vm__stage', scope);
      const panels = $$('[data-vm-panel]', scope);
      if (panels.length !== 2) return;
      const media = panels.map((p) => $('[data-vm-media]', p));
      const imgs = media.map((m) => $('img', m));
      const nums = media.map((m) => $('.vm__num', m));
      const copy = panels.map((p) => $('[data-vm-copy]', p).children);
      const steps = $$('[data-vm-step]', scope);
      const bar = $('[data-vm-progress]', scope);
      const setStep = (i) => steps.forEach((s, n) => s.classList.toggle('is-active', n === i));

      const mm = gsap.matchMedia();

      mm.add('(min-width: 960px) and (min-height: 700px)', () => {
        // Set before any trigger below is measured, so they see the pinned layout
        scope.classList.add('is-pinned');

        // Arriving: the first photograph opens and the vision statement rises in
        gsap.timeline({ scrollTrigger: { trigger: scope, start: 'top 70%', once: true } })
          .fromTo(media[0], { clipPath: 'inset(18% 12% 18% 12% round 1.75rem)' },
            { clipPath: 'inset(0% 0% 0% 0% round 1.75rem)', duration: 1.5, ease: 'expo.inOut' }, 0)
          .from(imgs[0], { scale: 1.3, duration: 2, ease: 'expo.out' }, 0)
          .from(nums[0], { autoAlpha: 0, yPercent: 60, duration: 1 }, 0.6)
          .from(copy[0], { autoAlpha: 0, y: 40, duration: 1, stagger: 0.08 }, 0.35);

        gsap.set(media[1], { clipPath: 'inset(100% 0% 0% 0% round 1.75rem)' });
        gsap.set(copy[1], { autoAlpha: 0, y: 60 });
        gsap.set(nums[1], { autoAlpha: 0, yPercent: 60 });

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: scope,
            start: 'top top',
            end: () => `+=${window.innerHeight * 1.6}`,
            pin: stage,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar) bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              setStep(self.progress > 0.5 ? 1 : 0);
            },
          },
        });
        // Explicit start values: the arrival above animates the same elements, and a lazily
        // recorded start could catch it half-way and leave the vision hidden on the way back.
        const settled = { immediateRender: false };
        tl.fromTo(imgs[0], { yPercent: 0 }, { yPercent: -7, duration: 1, ...settled }, 0)
          .fromTo(copy[0], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -50, duration: 0.22, stagger: 0.03, ease: 'power2.in', ...settled }, 0.3)
          .fromTo(nums[0], { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, duration: 0.15, ...settled }, 0.35)
          .to(media[1], { clipPath: 'inset(0% 0% 0% 0% round 1.75rem)', duration: 0.38, ease: 'power2.inOut' }, 0.34)
          .fromTo(imgs[1], { scale: 1.3 }, { scale: 1.04, duration: 0.66, ease: 'power2.out' }, 0.34)
          .to(nums[1], { autoAlpha: 1, yPercent: 0, duration: 0.15, ease: 'power3.out' }, 0.62)
          .to(copy[1], { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.035, ease: 'power3.out' }, 0.52);

        return () => {
          scope.classList.remove('is-pinned');
          gsap.set([media[1], ...copy[1], nums[1]], { clearProps: 'all' });
          setStep(0);
        };
      });

      mm.add('(max-width: 959px), (max-height: 699px)', () => {
        panels.forEach((panel, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 78%', once: true } });
          tl.fromTo(media[i], { clipPath: 'inset(100% 0% 0% 0% round 1.75rem)' },
            { clipPath: 'inset(0% 0% 0% 0% round 1.75rem)', duration: 1.4, ease: 'expo.inOut' }, 0)
            .from(imgs[i], { scale: 1.3, duration: 1.9, ease: 'expo.out' }, 0)
            .from(copy[i], { autoAlpha: 0, y: 36, duration: 0.9, stagger: 0.07 }, 0.3);
        });
      });
    },

    pillars(scope) {
      gsap.from($$('.trip__panel', scope), {
        autoAlpha: 0,
        y: 90,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: $('.trip', scope), start: 'top 85%', once: true },
      });
    },

    academics(scope) {
      if (!$('.stages', scope)) return; // the home section's cards now reveal via data-reveal
      gsap.from($$('.stage__list li', scope), {
        autoAlpha: 0,
        x: -24,
        duration: 0.7,
        stagger: 0.06,
        scrollTrigger: { trigger: $('.stages', scope), start: 'top 65%', once: true },
      });
    },

    // The campus section pins and vertical scroll drives the row sideways
    campus(scope) {
      const pin = $('[data-hscroll]', scope);
      const track = $('[data-hscroll-track]', scope);
      const bar = $('[data-hscroll-bar]', scope);
      const ghost = $('[data-hscroll-ghost]', scope);
      const count = $('[data-hscroll-count]', scope);
      const cards = $$('.hcard', track);
      const counted = cards.filter((c) => !c.classList.contains('hcard--end')).length;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 960px) and (min-height: 620px)', () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              if (count) count.textContent = String(Math.min(counted, Math.round(self.progress * (counted - 1)) + 1)).padStart(2, '0');
            },
          },
        });
        gsap.fromTo(ghost, { x: () => window.innerWidth * 0.2 }, {
          x: () => -distance() * 0.35,
          ease: 'none',
          scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${distance()}`, scrub: 0.8, invalidateOnRefresh: true },
        });
        cards.forEach((card) => {
          const img = $('.hcard__media img', card);
          if (img) {
            gsap.fromTo(img, { xPercent: 6 }, {
              xPercent: -6,
              ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
            });
          }
        });

        // Cards rise in as they slide onto the screen. Checked against their real position
        // on every frame, so a reload part-way through the row still shows every card.
        gsap.set(cards, { autoAlpha: 0, y: 70, rotate: 3 });
        const waiting = new Set(cards);
        const showDue = () => {
          waiting.forEach((card) => {
            if (card.getBoundingClientRect().left < window.innerWidth * 0.96) {
              waiting.delete(card);
              gsap.to(card, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, overwrite: 'auto' });
            }
          });
          if (!waiting.size) gsap.ticker.remove(showDue);
        };
        const watch = ScrollTrigger.create({
          trigger: pin,
          start: 'top bottom',
          end: () => `+=${distance() + window.innerHeight * 2}`,
          onToggle: (self) => { if (self.isActive) gsap.ticker.add(showDue); else gsap.ticker.remove(showDue); },
        });
        if (watch.isActive) gsap.ticker.add(showDue);
        return () => { gsap.ticker.remove(showDue); gsap.set(cards, { clearProps: 'all' }); };
      });

      mm.add('(max-width: 959px), (max-height: 619px)', () => {
        gsap.from(cards, {
          autoAlpha: 0,
          x: 60,
          duration: 0.9,
          stagger: 0.08,
          scrollTrigger: { trigger: track, start: 'top 85%', once: true },
        });
      });
    },

    gallery(scope) {
      const items = $$('.g-item', scope);
      gsap.set(items, { autoAlpha: 0, y: 50, scale: 0.95 });
      ScrollTrigger.batch(items, {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 0.95, stagger: 0.07, overwrite: true }),
      });
    },

    admissions(scope) {
      const list = $('.adm-steps', scope);
      if (!list) return;
      gsap.from($$('li', list), {
        autoAlpha: 0,
        x: -24,
        duration: 0.8,
        stagger: 0.12,
        scrollTrigger: { trigger: list, start: 'top 85%', once: true },
      });
      gsap.from(list, { '--line': 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: list, start: 'top 85%', once: true } });
    },
  };

  // Build triggers in document order so pinned sections measure correctly.
  $$('main > *, .site-footer').forEach((scope) => {
    if (scope === hero) return;
    Object.keys(sectionEffects).forEach((name) => {
      if (scope.classList.contains(name)) sectionEffects[name](scope);
    });
    applyEffects(scope);
  });

  /* ---- Loader, then the intro ------------------------------------------- */
  const reveal = () => {
    root.classList.add('is-loaded');
    intro.play();
    startHero();
    ScrollTrigger.refresh();
    // Arriving on a section link (/admissions#fees): pinned sections above it have just
    // changed the page's height, so go to the section again now that the layout is final.
    const anchor = window.location.hash.length > 1 && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (anchor) {
      const top = anchor.getBoundingClientRect().top + window.scrollY - ((header ? header.offsetHeight : 0) + 12);
      if (lenis) lenis.scrollTo(Math.max(0, top), { immediate: true, force: true });
      else window.scrollTo(0, Math.max(0, top));
      ScrollTrigger.update();
    }
  };

  // The counted intro plays on the first page of a visit; afterwards a quick curtain
  let visited = false;
  try {
    visited = window.sessionStorage.getItem('aaems-visited') === '1';
    window.sessionStorage.setItem('aaems-visited', '1');
  } catch { /* storage unavailable: play the full intro */ }

  if (loader && visited) {
    $('[data-loader-count]', loader).textContent = '';
    whenLoaded.then(() => {
      gsap.timeline()
        .to(loader, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 0.05)
        .add(reveal, 0.25);
    });
  } else if (loader) {
    const countEl = $('[data-loader-count]', loader);
    const state = { v: 0 };
    const counted = new Promise((resolve) => {
      gsap.to(state, {
        v: 100,
        duration: 1.5,
        ease: 'power2.inOut',
        onUpdate: () => {
          countEl.textContent = `${Math.round(state.v)}%`;
          loader.style.setProperty('--load', (state.v / 100).toFixed(3));
        },
        onComplete: resolve,
      });
    });
    Promise.all([counted, whenLoaded]).then(() => {
      gsap.timeline()
        .to(loader.children, { autoAlpha: 0, y: -30, duration: 0.45, stagger: 0.05, ease: 'power2.in' })
        .to(loader, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 0.3)
        .add(reveal, 0.55)
        .set(loader.children, { autoAlpha: 1, y: 0 });
    });
  } else {
    whenLoaded.then(reveal);
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

  /* Content above a pinned section can change height after load (a journey step with
     more text, an accordion opening). Re-measure then, or pins start at stale positions. */
  if (motion && 'ResizeObserver' in window) {
    const main = document.getElementById('main') || document.body;
    let lastH = main.offsetHeight;
    let t = 0;
    new ResizeObserver(() => {
      const h = main.offsetHeight;
      if (Math.abs(h - lastH) < 2) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => { ScrollTrigger.refresh(); lastH = main.offsetHeight; }, 200);
    }).observe(main);
  }
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
