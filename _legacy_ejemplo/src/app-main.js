import { MapProvider } from './lib/map/MapProvider.js';
import { audioManager } from './lib/audio/AudioManager.js';

document.addEventListener('DOMContentLoaded', () => {
  audioManager.init();

  const map = new MapProvider('map-container');
  map.render();

  const bottomSheet = document.getElementById('place-sheet');
  const navItems = document.querySelectorAll('.nav-item');

  // Add some mock markers
  for(let i=0; i<5; i++) {
    map.addMarker(`m${i}`, 0, 0, 'default', (marker) => {
      audioManager.play('click');
      openPlaceSheet(marker);
    });
  }
  
  // Accent marker
  map.addMarker('accent1', 0, 0, 'accent', (marker) => {
    audioManager.play('click');
    openPlaceSheet(marker);
  });

  function openPlaceSheet(marker) {
    bottomSheet.setAttribute('aria-hidden', 'false');
  }

  // Close sheet on map click
  document.getElementById('map-container').addEventListener('click', (e) => {
    if (e.target.classList.contains('mock-map-bg')) {
      bottomSheet.setAttribute('aria-hidden', 'true');
    }
  });

  // Nav interaction
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      audioManager.play('click');
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // FASE 12: Plan Overlay Logic
  const planOverlay = document.getElementById('plan-overlay');
  const btnArmarPlan = document.getElementById('btn-armar-plan');
  const btnClosePlan = document.getElementById('close-plan');

  if (btnArmarPlan && planOverlay) {
    btnArmarPlan.addEventListener('click', () => {
      planOverlay.setAttribute('aria-hidden', 'false');
    });
  }

  if (btnClosePlan && planOverlay) {
    btnClosePlan.addEventListener('click', () => {
      planOverlay.setAttribute('aria-hidden', 'true');
    });
  }
});
