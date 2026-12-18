// Nav: add shadow/border on scroll
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

// Mobile menu toggle
const burger = document.getElementById('burger');
const links = document.querySelector('.nav__links');
burger?.addEventListener('click', () => links.classList.toggle('open'));
links?.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => links.classList.remove('open'))
);

// Scroll reveal
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Project cards + featured box: spotlight follows cursor
document.querySelectorAll('.card, .feature,.dashboard').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Lightbox: open images (single or gallery) inline without leaving the page
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxVideo = document.getElementById('lightboxVideo');
let gallery = [];
let galleryIndex = 0;

const isVideo = (src) => /\.(mp4|webm|ogg)$/i.test(src);

function renderLightbox() {
  const src = gallery[galleryIndex];
  if (isVideo(src)) {
    lightboxImg.hidden = true;
    lightboxImg.src = '';
    lightboxVideo.hidden = false;
    lightboxVideo.src = src;
    lightboxVideo.play().catch(() => {});
  } else {
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxVideo.removeAttribute('src');
    lightboxImg.hidden = false;
    lightboxImg.src = src;
  }
  const multi = gallery.length > 1;
  lightboxPrev.hidden = !multi;
  lightboxNext.hidden = !multi;
  lightboxCounter.hidden = !multi;
  if (multi) lightboxCounter.textContent = `${galleryIndex + 1} / ${gallery.length}`;
}
function openLightbox(list, alt) {
  gallery = list;
  galleryIndex = 0;
  lightboxImg.alt = alt || '';
  renderLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  lightboxImg.src = '';
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  gallery = [];
}
function navLightbox(dir) {
  if (gallery.length < 2) return;
  galleryIndex = (galleryIndex + dir + gallery.length) % gallery.length;
  renderLightbox();
}

document.querySelectorAll('.js-lightbox').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const data = el.getAttribute('data-gallery');
    const list = data ? data.split('|') : [el.getAttribute('href')];
    const img = el.querySelector('img');
    openLightbox(list, img ? img.alt : '');
  });
});

lightboxClose?.addEventListener('click', closeLightbox);
lightboxPrev?.addEventListener('click', (e) => { e.stopPropagation(); navLightbox(-1); });
lightboxNext?.addEventListener('click', (e) => { e.stopPropagation(); navLightbox(1); });
lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox(); // click on backdrop closes
});
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowLeft') navLightbox(-1);
  else if (e.key === 'ArrowRight') navLightbox(1);
});

/* ====================================================================
   Futuristic UI layer — intro loader, neural canvas, custom cursor,
   scroll progress, scroll-spy, 3D tilt, magnetic + text FX.
   Purely visual; respects prefers-reduced-motion and touch devices.
==================================================================== */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* Scramble / decode text effect */
  const decode = (el, delay = 0) => {
    const text = el.textContent;
    const glyphs = '!<>-_\\/[]{}=+*^?#__01';
    const q = [...text].map((ch, i) => ({
      ch,
      start: i * 2 + Math.floor(Math.random() * 12),
      end: i * 2 + 18 + Math.floor(Math.random() * 18),
      r: '',
    }));
    let frame = 0;
    const run = () => {
      let out = '', done = 0;
      for (const item of q) {
        if (frame >= item.end) { out += item.ch; done++; }
        else if (frame >= item.start) {
          if (!item.r || Math.random() < 0.3) item.r = glyphs[Math.floor(Math.random() * glyphs.length)];
          out += `<span class="scramble">${item.r}</span>`;
        } else { out += item.ch === ' ' ? ' ' : ''; }
      }
      el.innerHTML = out;
      if (done < q.length) { frame++; requestAnimationFrame(run); }
      else { el.textContent = text; }
    };
    setTimeout(run, delay);
  };

  const onLoaded = () => {
    document.body.classList.add('loaded');
    if (!reduce) {
      const name = document.querySelector('.hero__name');
      if (name) decode(name, 120);
    }
  };

  /* Scroll progress */
  const bar = document.getElementById('scrollProgress');
  if (bar) {
    const upd = () => {
      const d = document.documentElement;
      const max = d.scrollHeight - d.clientHeight;
      bar.style.width = (max > 0 ? (d.scrollTop / max) * 100 : 0) + '%';
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  /* Scroll-spy nav highlight */
  const links = [...document.querySelectorAll('.nav__links a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (secs.length) {
    const spy = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          const id = '#' + e.target.id;
          links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => spy.observe(s));
  }

  /* Stagger reveals inside grids */
  document.querySelectorAll('.projects .card, .certgrid .certcard').forEach((el, i) => {
    el.style.setProperty('--reveal-delay', (i % 4) * 90 + 'ms');
  });

  /* Custom cursor (desktop + motion-ok only) */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (fine && !reduce && dot && ring) {
    document.body.classList.add('cursor-on');
    let rx = innerWidth / 2, ry = innerHeight / 2, tx = rx, ty = ry;
    addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`;
    });
    (function spin() {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(spin);
    })();
    document.querySelectorAll('a, button, .card, .certcard, .feature, .btn, .js-lightbox, .skillrow__items li, .card__tags li')
      .forEach((el) => {
        el.addEventListener('mouseenter', () => ring.classList.add('hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
      });
  }

  /* 3D tilt on cards + magnetic buttons */
  if (fine && !reduce) {
    document.querySelectorAll('.card, .certcard').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-py * 5}deg) rotateY(${px * 5}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
    document.querySelectorAll('.btn--primary, .nav__logo').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* Neural network canvas */
  const canvas = document.getElementById('neural');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(devicePixelRatio || 1, 2);
    let w, h, nodes = [];
    const mouse = { x: -9999, y: -9999 };
    const resize = () => {
      w = canvas.width = innerWidth * DPR;
      h = canvas.height = innerHeight * DPR;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      const n = Math.min(80, Math.round((innerWidth * innerHeight) / 18000));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * DPR,
        vy: (Math.random() - 0.5) * 0.25 * DPR,
      }));
    };
    resize();
    addEventListener('resize', resize);
    addEventListener('mousemove', (e) => { mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR; });
    document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
    const LINK = 128 * DPR, PULL = 190 * DPR;
    (function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        const ddx = n.x - mouse.x, ddy = n.y - mouse.y, dd = Math.hypot(ddx, ddy);
        if (dd < PULL && dd > 0.1) { n.x += (ddx / dd) * 0.7; n.y += (ddy / dd) * 0.7; }
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(58,215,255,${(1 - d / LINK) * 0.45})`;
            ctx.lineWidth = DPR * 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        const near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < PULL;
        ctx.fillStyle = near ? 'rgba(138,240,255,0.95)' : 'rgba(58,215,255,0.65)';
        ctx.beginPath(); ctx.arc(n.x, n.y, DPR * (near ? 2.1 : 1.4), 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    })();
  }

  /* Intro boot loader */
  const intro = document.getElementById('intro');
  if (!intro) { onLoaded(); return; }

  if (reduce || sessionStorage.getItem('introSeen')) {
    intro.classList.add('done');
    setTimeout(() => intro.remove(), 650);
    onLoaded();
  } else {
    const linesEl = document.getElementById('introLines');
    const fill = document.getElementById('introBarFill');
    const pct = document.getElementById('introPct');
    const steps = [
      'whoami → <span class="hl">Abdulaziz Ayesh</span>',
      'role: <span class="hl">AI engineer</span>',
      'based in <span class="ok">Riyadh, Saudi Arabia</span>',
      'loading portfolio...',
      'welcome.',
    ];
    let p = 0, si = 0;
    const type = () => {
      if (si >= steps.length) return;
      const last = si === steps.length - 1;
      linesEl.insertAdjacentHTML('beforeend',
        `<div><span class="${last ? 'ok' : ''}">${last ? '✓ ' : '> '}${steps[si]}</span></div>`);
      si++;
    };
    type();
    const tick = () => {
      p += Math.random() * 13 + 7;
      if (si < steps.length && p > (si / steps.length) * 100) type();
      if (p >= 100) {
        fill.style.width = '100%'; pct.textContent = '100%';
        while (si < steps.length) type();
        sessionStorage.setItem('introSeen', '1');
        setTimeout(() => {
          intro.classList.add('done');
          intro.addEventListener('transitionend', () => intro.remove(), { once: true });
          onLoaded();
        }, 420);
        return;
      }
      fill.style.width = p + '%'; pct.textContent = Math.floor(p) + '%';
      setTimeout(tick, 140);
    };
    setTimeout(tick, 260);
  }
})();

/* ====================================================================
   Hero parallax depth — the hero tilts in 3D toward the cursor and the
   background grid drifts behind it, for a living, three-dimensional feel.
   Desktop + motion-ok only.
==================================================================== */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  if (reduce || !fine) return;
  const inner = document.querySelector('.hero__inner');
  const grid = document.querySelector('.bg-grid');
  if (!inner) return;

  let tpx = 0, tpy = 0, px = 0, py = 0;
  addEventListener('mousemove', (e) => {
    tpx = e.clientX / innerWidth - 0.5;
    tpy = e.clientY / innerHeight - 0.5;
  });
  (function loop() {
    px += (tpx - px) * 0.08;
    py += (tpy - py) * 0.08;
    inner.style.transform =
      `perspective(1000px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translate3d(${(px * 14).toFixed(1)}px, ${(py * 14).toFixed(1)}px, 0)`;
    if (grid) grid.style.transform = `translate3d(${(px * -26).toFixed(1)}px, ${(py * -26).toFixed(1)}px, 0)`;
    requestAnimationFrame(loop);
  })();
})();