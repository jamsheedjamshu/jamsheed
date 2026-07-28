/* ============================================================
   Jamsheed Mulamukkil — Ordinora Business Services Portfolio
   Animation & interaction layer
   Sections:
     1. Lenis smooth scroll
     2. Loader / stamp intro
     3. Custom cursor + magnetic buttons
     4. Three.js lightweight particle field (hero background)
     5. GSAP ScrollTrigger reveals (per-section entrance)
     6. Hero copy stagger + 3D portrait parallax tilt
     7. Folio side-nav active state + click-to-scroll
     8. Skills orbit (CSS 3D-ish orbital placement + rotation)
     9. Service card mouse-tilt
     10. Animated counters
     11. Contact form validation (client-side, mailto fallback)
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------
   1. LENIS SMOOTH SCROLL
   Drives an inertial, "premium" scroll feel; ticks GSAP's
   ScrollTrigger on every Lenis frame so animations stay synced.
--------------------------------------------------------- */
const lenis = new Lenis({
  duration: 1.15,
  easing: (t) => 1 - Math.pow(1 - t, 3),
  smoothWheel: true,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------------------------------------------------------
   2. LOADER — a wax-seal "JM" stamp that scales in, then the
   whole loader lifts away like a cover page turning.
--------------------------------------------------------- */
window.addEventListener('load', () => {
  const tl = gsap.timeline({ delay: 0.2 });
  tl.from('#loader .seal', { scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(2)' })
    .from('#loader .ldtext', { opacity: 0, y: 8, duration: 0.5 }, '-=0.2')
    .to('#loader', { delay: 0.35, yPercent: -100, duration: 0.8, ease: 'power3.inOut' })
    .set('#loader', { display: 'none' })
    .from('.hero-el', { y: 28, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, '-=0.5')
    .from('#hero-portrait-wrap', { y: 40, opacity: 0, scale: 0.96, duration: 1, ease: 'power3.out' }, '-=0.9');
});

/* ---------------------------------------------------------
   3. CUSTOM CURSOR + MAGNETIC BUTTONS
--------------------------------------------------------- */
const cursor = document.getElementById('cursor');
if (window.matchMedia('(min-width:901px)').matches) {
  window.addEventListener('mousemove', (e) => {
    gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.15, ease: 'power2.out' });
  });
  document.querySelectorAll('a, button, .orbit-chip, .tilt-card').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('grow'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('grow'));
  });

  // Magnetic pull on CTA buttons
  document.querySelectorAll('.mag').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: x * 0.25, y: y * 0.35, duration: 0.35, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' }));
  });
}

/* ---------------------------------------------------------
   4. THREE.JS — lightweight ambient particle field
   A sparse field of bronze/gold motes drifting behind the
   page (not a full 3D scene — kept cheap for performance).
--------------------------------------------------------- */
(function initParticles() {
  const canvas = document.getElementById('particles');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 12;

  const COUNT = window.innerWidth < 700 ? 90 : 220;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xb58b63,
    size: 0.045,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
  });

  function animate() {
    points.rotation.y += 0.00035;
    points.rotation.x += 0.00012;
    camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 1.2 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ---------------------------------------------------------
   5. SCROLL-TRIGGERED REVEALS
   Any element with class "reveal" or "tl-card" rises with a
   slight 3D tilt as it enters the viewport.
--------------------------------------------------------- */
gsap.utils.toArray('.reveal').forEach((el) => {
  gsap.fromTo(el,
    { y: 36, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    }
  );
});

gsap.utils.toArray('.tl-card').forEach((el, i) => {
  gsap.fromTo(el,
    { y: 40, opacity: 0, rotateX: 8 },
    {
      y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    }
  );
});

// Draw the bronze timeline line as the section scrolls
gsap.fromTo('.tl-line',
  { scaleY: 0 },
  {
    scaleY: 1, transformOrigin: 'top',
    ease: 'none',
    scrollTrigger: { trigger: '#record', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 }
  }
);

/* Hero portrait: subtle parallax tilt tied to scroll + gentle float */
gsap.to('#hero-portrait', {
  yPercent: -8,
  ease: 'none',
  scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
});
/* Very subtle zoom (2-3%) as the hero scrolls out of view */
gsap.to('#hero-portrait img', {
  scale: 1.03,
  ease: 'none',
  scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
});

/* Rotating role titles under the CEO byline */
(function initRoleRotator() {
  const el = document.getElementById('role-rotator');
  if (!el) return;
  const roles = [
    'ENTREPRENEUR',
    'BUSINESS LEADER',
    'TECHNOLOGY PROFESSIONAL',
    'OPERATIONS STRATEGIST',
    'PROJECT MANAGEMENT EXPERT',
    'ADMINISTRATOR'
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % roles.length;
    gsap.to(el, {
      opacity: 0, y: -6, duration: 0.35, ease: 'power2.in',
      onComplete: () => {
        el.textContent = roles[i];
        gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
      }
    });
  }, 2600);
})();
gsap.to('#hero-portrait', {
  y: '+=10',
  duration: 3.2,
  repeat: -1,
  yoyo: true,
  ease: 'sine.inOut'
});

if (window.matchMedia('(min-width:901px)').matches) {
  const heroWrap = document.getElementById('hero-portrait-wrap');
  const heroPortrait = document.getElementById('hero-portrait');
  if (heroWrap && heroPortrait) {
    heroWrap.addEventListener('mousemove', (e) => {
      const r = heroWrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(heroPortrait, { rotateY: px * 10, rotateX: -py * 10, duration: 0.5, ease: 'power2.out' });
    });
    heroWrap.addEventListener('mouseleave', () => gsap.to(heroPortrait, { rotateY: 0, rotateX: 0, duration: 0.7 }));
  }
}

/* Scroll progress cue in hero */
gsap.to('#scroll-cue', { y: '100%', repeat: -1, duration: 1.4, ease: 'power1.inOut', yoyo: true });

/* ---------------------------------------------------------
   7. FOLIO SIDE-NAV — active tab tracking + smooth scroll
--------------------------------------------------------- */
const folioTabs = document.querySelectorAll('.folio-tab');
folioTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = document.querySelector(tab.dataset.target);
    if (target) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
  });
});

document.querySelectorAll('main section[id]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 55%',
    end: 'bottom 55%',
    onEnter: () => setActiveFolio(sec.id),
    onEnterBack: () => setActiveFolio(sec.id),
  });
});
function setActiveFolio(id) {
  folioTabs.forEach((t) => t.classList.toggle('active', t.dataset.target === '#' + id));
}

/* ---------------------------------------------------------
   8. SKILLS ORBIT — place chips on rings via trig, then
   rotate each ring slowly; hover slows/stops the ring.
--------------------------------------------------------- */
(function initOrbit() {
  const wrap = document.getElementById('orbit-wrap');
  if (!wrap) return;
  const rings = { 1: 19, 2: 34, 3: 49 }; // radius as % of wrapper
  const speeds = { 1: 26, 2: -40, 3: 56 }; // seconds per revolution, alternating direction

  const nodes = wrap.querySelectorAll('.orbit-node');
  const state = {};
  nodes.forEach((node) => {
    const ring = node.dataset.ring;
    const angle = parseFloat(node.dataset.angle);
    state[ring] = state[ring] || [];
    state[ring].push({ node, baseAngle: angle });
  });

  function place() {
    Object.keys(rings).forEach((ring) => {
      const radiusPct = rings[ring];
      (state[ring] || []).forEach((item) => {
        const rad = (item.currentAngle ?? item.baseAngle) * Math.PI / 180;
        const x = 50 + radiusPct * Math.cos(rad);
        const y = 50 + radiusPct * Math.sin(rad);
        item.node.style.left = x + '%';
        item.node.style.top = y + '%';
      });
    });
  }
  place();

  let paused = {};
  nodes.forEach((n) => {
    n.addEventListener('mouseenter', () => paused[n.dataset.ring] = true);
    n.addEventListener('mouseleave', () => paused[n.dataset.ring] = false);
  });

  let last = performance.now();
  function tick(now) {
    const dt = (now - last) / 1000;
    last = now;
    Object.keys(rings).forEach((ring) => {
      if (paused[ring]) return;
      const degPerSec = 360 / speeds[ring];
      (state[ring] || []).forEach((item) => {
        item.currentAngle = (item.currentAngle ?? item.baseAngle) + degPerSec * dt;
      });
    });
    place();
    requestAnimationFrame(tick);
  }
  // Only animate the orbit once it's roughly in view, to save cycles elsewhere
  ScrollTrigger.create({
    trigger: '#capabilities',
    start: 'top 90%',
    end: 'bottom top',
    onEnter: () => requestAnimationFrame(tick),
    once: true,
  });
})();

/* ---------------------------------------------------------
   9. SERVICE CARD TILT
--------------------------------------------------------- */
if (window.matchMedia('(min-width:769px)').matches) {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: px * 10, rotateX: -py * 10, transformPerspective: 700, duration: 0.4, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power2.out' }));
  });
}

/* ---------------------------------------------------------
   10. ANIMATED COUNTERS
--------------------------------------------------------- */
document.querySelectorAll('.counter').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.floor(obj.val) + suffix; }
      });
    }
  });
});

/* ---------------------------------------------------------
   11. CONTACT FORM — client-side validation + mailto fallback
   (No backend is present in this static build; submitting
   opens the visitor's mail client pre-filled with their message.)
--------------------------------------------------------- */
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll('.err').forEach((err) => err.classList.add('hidden'));

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name) { form.querySelector('[name="name"]').nextElementSibling.classList.remove('hidden'); valid = false; }
    if (!emailOk) { form.querySelector('[name="email"]').nextElementSibling.classList.remove('hidden'); valid = false; }
    if (!message) { form.querySelector('[name="message"]').nextElementSibling.classList.remove('hidden'); valid = false; }
    if (!valid) return;

    const subject = encodeURIComponent(form.subject.value.trim() || 'Enquiry via portfolio site');
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:info.ordinorabn@gmail.com?subject=${subject}&body=${body}`;

    document.getElementById('form-success').classList.remove('hidden');
  });
}

/* Refresh ScrollTrigger measurements once everything (fonts/images) has settled */
window.addEventListener('load', () => setTimeout(() => ScrollTrigger.refresh(), 300));
