import * as THREE from 'three';

export class ThreeSceneManager {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    
    // Minimal aesthetic colors
    this.scene.background = new THREE.Color(0xFFFFFF); 
    this.scene.fog = new THREE.FogExp2(0xFFFFFF, 0.02);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 5, 20);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.particles = null;

    this.initLights();
    this.initSceneObjects();

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  initLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    this.scene.add(dirLight);
  }

  initSceneObjects() {
    // Create a subtle particle system to represent the "city/connections"
    const geometry = new THREE.BufferGeometry();
    const count = 1000;
    const positions = new Float32Array(count * 3);
    
    for(let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 50;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      size: 0.1,
      color: 0x111111,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  update(scrollProgress = 0) {
    const elapsedTime = this.clock.getElapsedTime();
    
    if (this.particles) {
      // Gentle rotation
      this.particles.rotation.y = elapsedTime * 0.05;
      
      // Map scroll progress to camera position (scrollytelling)
      // Progress 0 -> 1 moves camera closer
      this.camera.position.z = 20 - (scrollProgress * 15);
      this.camera.position.y = 5 - (scrollProgress * 4);
      this.camera.lookAt(0, 0, 0);
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this.onWindowResize);
    this.renderer.dispose();
    // Dispose geometries and materials
    if (this.particles) {
      this.particles.geometry.dispose();
      this.particles.material.dispose();
    }
  }
}
