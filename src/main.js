import './style.css';

// Ensure libraries are loaded from window object since we load them via CDN
const { gsap, ScrollTrigger, Lenis, THREE, Matter, confetti } = window;

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCustomCursor();
  initSmoothScroll();
  initNavigation();
  initRotatingHeroText();
  initScrubIntro();
  initThreeD3DBolt();
  initProjectsPreview();
  initDelightSticky();
  initTeamAccordions();
});

/* ==========================================================================
   1. PAGE PRELOADER
   ========================================================================== */
function initPreloader() {
  const loader = document.querySelector('.home-loader_component');
  const numberEl = document.querySelector('.home-loader_number');
  
  if (!loader) return;

  // If loader was already shown, remove it instantly to avoid annoying the user on refresh
  if (sessionStorage.getItem('is-loader-shown') === 'true') {
    loader.style.display = 'none';
    return;
  }

  let counter = { value: 0 };
  
  // Animate loader number from 0 to 100
  const tl = gsap.timeline({
    onComplete: () => {
      // Exit animation
      gsap.to(loader, {
        y: '-100%',
        duration: 1.2,
        ease: 'power4.inOut',
        onComplete: () => {
          loader.style.display = 'none';
          sessionStorage.setItem('is-loader-shown', 'true');
        }
      });
    }
  });

  tl.to(counter, {
    value: 100,
    duration: 3,
    ease: 'power2.out',
    onUpdate: () => {
      if (numberEl) numberEl.textContent = Math.floor(counter.value);
    }
  });

  // Animate the bolt loading path
  gsap.fromTo('.home-loader_center-bolt-path', 
    { strokeDasharray: '300', strokeDashoffset: '300' },
    { strokeDashoffset: '0', duration: 3, ease: 'power2.out' }
  );
}

/* ==========================================================================
   2. CUSTOM CURSOR
   ========================================================================== */
function initCustomCursor() {
  const cursor = document.querySelector('.cursor');
  if (!cursor) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Tick loop to animate custom cursor with smooth inertia
  gsap.ticker.add(() => {
    const dt = 1.0 - Math.pow(1.0 - 0.15, gsap.ticker.deltaRatio());
    cursorX += (mouseX - cursorX) * dt;
    cursorY += (mouseY - cursorY) * dt;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
  });

  // Scale cursor on hover
  const hoverElements = document.querySelectorAll('a, button, .project-item, .team-member-item, .is-text-editable');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1.8)';
      cursor.style.backgroundColor = 'var(--base-color-brand--ignite-blue)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.backgroundColor = 'var(--base-color-brand--ignite-red)';
    });
  });
}

/* ==========================================================================
   3. SMOOTH SCROLL (LENIS)
   ========================================================================== */
function initSmoothScroll() {
  if (!Lenis) return;
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Sync scrollTrigger
  if (ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
}

/* ==========================================================================
   4. NAVIGATION DRAWER
   ========================================================================== */
function initNavigation() {
  const menuButton = document.querySelector('.menu-button');
  const menuBtnText = document.querySelector('.menu-button-text');
  const overlay = document.querySelector('.nav_overlay');
  
  if (!menuButton || !overlay) return;

  let isMenuOpen = false;

  menuButton.addEventListener('click', () => {
    isMenuOpen = !isMenuOpen;
    menuButton.setAttribute('aria-expanded', isMenuOpen);
    
    if (isMenuOpen) {
      overlay.classList.add('is-open');
      menuBtnText.style.transform = 'translateY(-2rem)'; // Show 'Close'
      
      // Stagger menu items slide-in
      gsap.fromTo('.menu-list-item', 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.3 }
      );
    } else {
      overlay.classList.remove('is-open');
      menuBtnText.style.transform = 'translateY(0)'; // Show 'Menu'
    }
  });
}

/* ==========================================================================
   5. ROTATING HERO TYPOGRAPHY
   ========================================================================== */
function initRotatingHeroText() {
  // Vertically swapping hero industry highlights
  // Controlled by CSS keyframes. We ensure the layout behaves responsively.
}

/* ==========================================================================
   6. SCROLL SCRUB TEXT HIGHLIGHT
   ========================================================================== */
function initScrubIntro() {
  if (!ScrollTrigger) return;
  
  // Wrap words of scrub paragraphs in span tags to allow ScrollTrigger highlight
  const paragraphs = document.querySelectorAll('.scrub-intro_paragraph');
  
  paragraphs.forEach(p => {
    const text = p.innerText;
    const words = text.split(' ');
    p.innerHTML = words.map(word => `<span>${word}</span>`).join(' ');
    
    const spans = p.querySelectorAll('span');
    
    gsap.fromTo(spans, 
      { color: 'rgba(255, 255, 255, 0.2)' },
      {
        color: 'rgba(255, 255, 255, 1)',
        stagger: 0.1,
        scrollTrigger: {
          trigger: p,
          start: 'top 80%',
          end: 'bottom 50%',
          scrub: true,
        }
      }
    );
  });
}

/* ==========================================================================
   7. THREE.JS 3D BOLT
   ========================================================================== */
function initThreeD3DBolt() {
  const container = document.getElementById('three-container');
  if (!container || !THREE) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene setup
  const scene = new THREE.Scene();
  
  // Camera
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.z = 8;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lightning bolt 2D Shape to extrude
  const shape = new THREE.Shape();
  // Draw lightning shape matching the SVG loader
  shape.moveTo(-0.5, 2.5);
  shape.lineTo(0.5, 0.2);
  shape.lineTo(-0.8, 0.2);
  shape.lineTo(1.2, -2.5);
  shape.lineTo(0.4, -0.2);
  shape.lineTo(1.5, -0.2);
  shape.lineTo(-0.5, 2.5);

  const extrudeSettings = {
    steps: 1,
    depth: 0.4,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.05,
    bevelOffset: 0,
    bevelSegments: 3
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center(); // Center geometry around origin

  // Shiny premium metallic red/infrared material
  const material = new THREE.MeshStandardMaterial({
    color: 0xff3333,
    metalness: 0.8,
    roughness: 0.2,
    flatShading: false
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight1.position.set(5, 5, 5);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x0047ff, 1.0); // blue fill
  dirLight2.position.set(-5, -5, 2);
  scene.add(dirLight2);

  // Render loop
  function animate() {
    requestAnimationFrame(animate);
    
    // Default rotation
    mesh.rotation.y += 0.015;
    
    renderer.render(scene, camera);
  }
  animate();

  // Scroll Trigger rotation and scaling
  if (ScrollTrigger) {
    gsap.to(mesh.rotation, {
      x: Math.PI * 2,
      z: Math.PI / 2,
      scrollTrigger: {
        trigger: '.section_scrub-intro',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    gsap.fromTo(mesh.scale,
      { x: 0.6, y: 0.6, z: 0.6 },
      {
        x: 1.5, y: 1.5, z: 1.5,
        scrollTrigger: {
          trigger: '.section_scrub-intro',
          start: 'top 80%',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  // Handle Resize
  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

/* ==========================================================================
   8. FEATURED PROJECTS VIDEO PREVIEW
   ========================================================================== */
function initProjectsPreview() {
  const previewCard = document.querySelector('.hover-preview-card');
  const previewVideo = document.getElementById('preview-video');
  const projectItems = document.querySelectorAll('.project-item');

  if (!previewCard || !projectItems.length) return;

  let cardX = 0, cardY = 0;
  let mouseX = 0, mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smoothen card movement following the cursor
  gsap.ticker.add(() => {
    const dt = 1.0 - Math.pow(1.0 - 0.2, gsap.ticker.deltaRatio());
    cardX += (mouseX + 20 - cardX) * dt; // offset slightly from cursor
    cardY += (mouseY + 20 - cardY) * dt;
    previewCard.style.left = `${cardX}px`;
    previewCard.style.top = `${cardY}px`;
  });

  projectItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const videoSrc = item.getAttribute('data-video');
      
      // If using Vimeo embeds or static placeholders, we set it up
      // For this high fidelity build, we load placeholder videos or original clips if supported.
      // Since background Vimeo links are nested ifframes, here we can load mockups or static previews
      // as fallback, or simple premium assets.
      previewVideo.style.display = 'block';
      previewVideo.src = 'https://assets.mixkit.co/videos/preview/mixkit-code-running-on-a-computer-screen-22243-large.mp4'; // Premium mockup clip
      previewVideo.play().catch(() => {});
      
      previewCard.classList.add('is-active');
    });

    item.addEventListener('mouseleave', () => {
      previewCard.classList.remove('is-open');
      previewCard.classList.remove('is-active');
      previewVideo.pause();
    });
  });
}

/* ==========================================================================
   9. INTERACTIVE STICKY DELIGHT SECTION
   ========================================================================== */
function initDelightSticky() {
  if (!ScrollTrigger) return;

  const container = document.getElementById('sticky-delight-container');
  const sections = document.querySelectorAll('.section_delight_new');

  // Sticky scroll timeline section transitions
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: 'top top',
      end: '+=200%', // 3 panels = 200% scroll width
      scrub: true,
      pin: true,
      onUpdate: (self) => {
        // Switch active panel based on scroll progress
        const prog = self.progress;
        sections.forEach(s => s.classList.remove('is-active'));
        
        if (prog < 0.33) {
          sections[0].classList.add('is-active');
        } else if (prog >= 0.33 && prog < 0.66) {
          sections[1].classList.add('is-active');
        } else {
          sections[2].classList.add('is-active');
        }
      }
    }
  });

  // Initialize interactive components inside each slide
  initMatterPhysics();
  initConfettiCanvas();
}

// Matter.js Physics setup for "Drive More Leads"
function initMatterPhysics() {
  if (!Matter) return;
  const canvasWrapper = document.querySelector('.matter-canvas_wrapper');
  const canvas = document.getElementById('matter-canvas-target');
  
  if (!canvasWrapper || !canvas) return;

  const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint } = Matter;

  const width = canvasWrapper.clientWidth;
  const height = canvasWrapper.clientHeight;

  const engine = Engine.create();
  const world = engine.world;

  // Custom colors for leads
  const colors = ['#ff3333', '#0047ff', '#2ecc71', '#9b59b6'];

  const render = Render.create({
    canvas: canvas,
    engine: engine,
    options: {
      width: width,
      height: height,
      background: 'transparent',
      wireframes: false
    }
  });

  Render.run(render);
  const runner = Runner.create();
  Runner.run(runner, engine);

  // Boundaries (walls)
  const wallOptions = { isStatic: true, render: { fillStyle: 'transparent' } };
  const ground = Bodies.rectangle(width / 2, height + 30, width, 60, wallOptions);
  const leftWall = Bodies.rectangle(-30, height / 2, 60, height, wallOptions);
  const rightWall = Bodies.rectangle(width + 30, height / 2, 60, height, wallOptions);
  
  Composite.add(world, [ground, leftWall, rightWall]);

  // Spawn leads items (circles/polygons)
  const spawnLeads = () => {
    for (let i = 0; i < 20; i++) {
      const radius = 30 + Math.random() * 20;
      const x = Math.random() * (width - 100) + 50;
      const y = Math.random() * -300;
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      const lead = Bodies.circle(x, y, radius, {
        restitution: 0.7,
        friction: 0.1,
        render: {
          fillStyle: color,
          strokeStyle: '#ffffff',
          lineWidth: 2
        }
      });
      Composite.add(world, lead);
    }
  };
  spawnLeads();

  // Add mouse interaction constraint
  const mouse = Mouse.create(render.canvas);
  const mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse,
    constraint: {
      stiffness: 0.2,
      render: { visible: false }
    }
  });

  Composite.add(world, mouseConstraint);
  render.mouse = mouse;

  // Handle Resize
  window.addEventListener('resize', () => {
    const w = canvasWrapper.clientWidth;
    const h = canvasWrapper.clientHeight;
    render.options.width = w;
    render.options.height = h;
    Matter.Body.setPosition(ground, { x: w / 2, y: h + 30 });
    Matter.Body.setPosition(rightWall, { x: w + 30, y: h / 2 });
  });
}

// Confetti click setup for "Delight Your Users"
function initConfettiCanvas() {
  const confettiSection = document.getElementById('delight-confetti');
  if (!confettiSection || !confetti) return;

  confettiSection.addEventListener('click', (e) => {
    // Fire confetti from the click coordinates
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { x, y },
      colors: ['#ff3333', '#0047ff', '#2ecc71', '#9b59b6', '#ffffff']
    });
  });
}

/* ==========================================================================
   10. TEAM ACCORDIONS
   ========================================================================== */
function initTeamAccordions() {
  const items = document.querySelectorAll('.team-member-item');
  
  items.forEach(item => {
    const header = item.querySelector('.team-member-header');
    
    header.addEventListener('click', () => {
      const isExpanded = item.classList.contains('is-expanded');
      
      // Close other team members
      items.forEach(other => {
        other.classList.remove('is-expanded');
        const details = other.querySelector('.team-member-details');
        if (details) details.style.height = '0px';
      });

      if (!isExpanded) {
        item.classList.add('is-expanded');
        const details = item.querySelector('.team-member-details');
        if (details) {
          // Set exact scrollHeight to animate expanding
          details.style.height = `${details.scrollHeight}px`;
        }
      }
    });
  });
}
