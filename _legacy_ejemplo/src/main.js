import { animationManager } from './lib/animation/AnimationManager.js';
import { ThreeSceneManager } from './lib/three/ThreeSceneManager.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

document.addEventListener('DOMContentLoaded', () => {
  // Inicialización core
  animationManager.init();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let threeManager = null;

  // FASE 6: 3D Init
  if (!prefersReduced) {
    threeManager = new ThreeSceneManager('webgl-container');
    
    // Conectar scroll con Three.js
    gsap.ticker.add(() => {
      const storyContainer = document.getElementById('story-container');
      let progress = 0;
      
      if (storyContainer) {
        const rect = storyContainer.getBoundingClientRect();
        const start = window.innerHeight;
        const totalDist = rect.height; // Pin height
        
        if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
          progress = Math.abs(rect.top) / (totalDist - window.innerHeight);
        } else if (rect.bottom < window.innerHeight) {
          progress = 1;
        }
      }
      threeManager.update(progress);
      threeManager.render();
    });
  }

  // FASE 4 & 5: GSAP ScrollTrigger Timeline
  if (!prefersReduced) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#story-container",
        start: "top top",
        end: "+=6000", // 600vh duration
        scrub: 1, // Smooth scrubbing
        pin: "#story-pin",
        anticipatePin: 1
      }
    });

    // Funciones helper para entrada/salida
    const fadeIn = (target) => ({ autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" });
    const fadeOut = () => ({ autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" });
    const preState = { autoAlpha: 0, y: 40 };

    // Set initial states
    gsap.set(".story-ui > *", preState);

    // ESCENA 01: Pantalla casi vacía. "Tu ciudad está llena de lugares."
    tl.to("#st-text-1", fadeIn("#st-text-1"))
      .to("#st-text-1", fadeOut(), "+=0.5");

    // ESCENA 02: Mapa construyéndose. "Cada punto representa una posibilidad."
    tl.to("#st-text-2", fadeIn("#st-text-2"))
      .to("#st-text-2", fadeOut(), "+=0.5");

    // ESCENA 03: Puntos a lugares
    tl.to("#st-labels-3", { autoAlpha: 1, duration: 1 })
      .to(".float-label", {
        y: (i) => Math.sin(i) * 20, 
        duration: 2, 
        stagger: 0.1, 
        ease: "sine.inOut"
      }, "<")
      .to("#st-labels-3", { autoAlpha: 0, duration: 1 }, "+=0.5");

    // ESCENA 04: Tarjeta revela
    tl.to("#st-card-4", fadeIn("#st-card-4"))
      .to(".reveal-card", { scale: 1.1, duration: 2, ease: "power1.inOut" }, "<")
      .to("#st-card-4", fadeOut(), "+=0.5");

    // ESCENA 05: Categorías
    tl.to("#st-categories-5", fadeIn("#st-categories-5"))
      .from(".cat-pill", { 
        scale: 0, 
        y: 20, 
        stagger: 0.1, 
        duration: 0.5, 
        ease: "back.out(1.7)" 
      }, "<")
      .to("#st-categories-5", fadeOut(), "+=1");

    // ESCENA 06: Conexiones
    tl.to("#st-social-6", fadeIn("#st-social-6"))
      .from(".user-avatar", { scale: 0, stagger: 0.2, duration: 0.5, ease: "back.out" }, "<")
      .to("#st-social-6", fadeOut(), "+=1");

    // ESCENA 07: Promoción
    tl.to("#st-promo-7", fadeIn("#st-promo-7"))
      .to("#st-promo-7", fadeOut(), "+=1");

    // ESCENA 08: Final
    tl.to("#st-text-8a", fadeIn("#st-text-8a"))
      .to("#st-text-8a", fadeOut(), "+=0.5")
      .to("#st-text-8b", fadeIn("#st-text-8b"));
      // The timeline ends here, leaving scene 8b visible until unpin
  }

  // FASE 3: Nav Header blur/shadow on scroll
  const nav = document.getElementById('siteNav');
  if (nav) {
    ScrollTrigger.create({
      start: 'top -50',
      end: 99999,
      toggleClass: {className: 'scrolled', targets: nav}
    });
  }
});
