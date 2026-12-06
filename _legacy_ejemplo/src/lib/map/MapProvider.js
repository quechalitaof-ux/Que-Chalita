export class MapProvider {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.options = options;
    this.markers = new Map();
    // This is an abstraction. When a real provider (Google/Mapbox) is available, 
    // it will be initialized here. For now, it's a mock layer.
    this.isMock = true;
  }

  render() {
    if (!this.container) return;
    if (this.isMock) {
      this.container.innerHTML = `
        <div class="mock-map-bg">
          <!-- Abstract representation of a map -->
        </div>
      `;
    }
  }

  setCenter(lat, lng) {
    console.log(`[MapProvider] setCenter: ${lat}, ${lng}`);
  }

  setZoom(level) {
    console.log(`[MapProvider] setZoom: ${level}`);
  }

  addMarker(id, lat, lng, type, onClick) {
    const marker = { id, lat, lng, type, onClick };
    this.markers.set(id, marker);
    
    if (this.isMock) {
      this.renderMockMarker(marker);
    }
    return marker;
  }

  removeMarker(id) {
    this.markers.delete(id);
    if (this.isMock && this.container) {
      const el = this.container.querySelector(`[data-marker-id="${id}"]`);
      if (el) el.remove();
    }
  }

  showRoute(start, end) {
    console.log(`[MapProvider] showRoute from ${start} to ${end}`);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = '';
    }
    this.markers.clear();
  }

  // Internal Mock Method
  renderMockMarker(marker) {
    if (!this.container) return;
    const el = document.createElement('div');
    el.className = 'mock-marker pin';
    el.dataset.markerId = marker.id;
    // Just random positions for mock
    el.style.left = `${Math.random() * 80 + 10}%`;
    el.style.top = `${Math.random() * 80 + 10}%`;
    
    if (marker.type === 'accent') {
      el.style.background = 'var(--color-accent)';
    }

    el.addEventListener('click', () => {
      if (marker.onClick) marker.onClick(marker);
    });

    this.container.appendChild(el);
  }
}
