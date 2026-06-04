import { state, MIN_ZOOM, MAX_ZOOM } from '../state/store.js';

function updateViewTransform(): void {
  const svg = document.getElementById('canvasSvg')!;
  svg.style.transform = `translate(${state.panOffsetX}px, ${state.panOffsetY}px) scale(${state.zoom})`;
  svg.style.transformOrigin = '0 0';
}

function setCanvasCursor(cursor: string): void {
  document.getElementById('canvasContainer')!.style.cursor = cursor;
}

export function initZoomPan(): void {
  const container = document.getElementById('canvasContainer')!;

  container.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      const oldZoom = state.zoom;
      state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, state.zoom + delta));

      const rect = container.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      state.panOffsetX = mx - (mx - state.panOffsetX) * (state.zoom / oldZoom);
      state.panOffsetY = my - (my - state.panOffsetY) * (state.zoom / oldZoom);

      updateViewTransform();
      document.getElementById('zoomLevel')!.textContent = Math.round(state.zoom * 100) + '%';
    }
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      state.spaceHeld = true;
      setCanvasCursor('grab');
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      state.spaceHeld = false;
      setCanvasCursor('');
      state.isPanning = false;
    }
  });

  container.addEventListener('mousedown', (e) => {
    if (e.button === 1 || (e.button === 0 && state.spaceHeld)) {
      e.preventDefault();
      e.stopPropagation();
      state.isPanning = true;
      state.panStartX = e.clientX;
      state.panStartY = e.clientY;
      setCanvasCursor('grabbing');
    }
  }, { capture: true });

  document.addEventListener('mousemove', (e) => {
    if (state.isPanning) {
      const dx = e.clientX - state.panStartX;
      const dy = e.clientY - state.panStartY;
      state.panOffsetX += dx;
      state.panOffsetY += dy;
      state.panStartX = e.clientX;
      state.panStartY = e.clientY;
      updateViewTransform();
    }
  });

  document.addEventListener('mouseup', () => {
    if (state.isPanning) {
      state.isPanning = false;
      setCanvasCursor(state.spaceHeld ? 'grab' : '');
    }
  });
}

export function zoomIn(): void {
  const oldZoom = state.zoom;
  state.zoom = Math.min(MAX_ZOOM, state.zoom + 0.2);
  state.panOffsetX = (state.panOffsetX / oldZoom) * state.zoom;
  state.panOffsetY = (state.panOffsetY / oldZoom) * state.zoom;
  updateViewTransform();
  document.getElementById('zoomLevel')!.textContent = Math.round(state.zoom * 100) + '%';
}

export function zoomOut(): void {
  const oldZoom = state.zoom;
  state.zoom = Math.max(MIN_ZOOM, state.zoom - 0.2);
  state.panOffsetX = (state.panOffsetX / oldZoom) * state.zoom;
  state.panOffsetY = (state.panOffsetY / oldZoom) * state.zoom;
  updateViewTransform();
  document.getElementById('zoomLevel')!.textContent = Math.round(state.zoom * 100) + '%';
}

export function resetZoom(): void {
  state.zoom = 1;
  state.panOffsetX = 0;
  state.panOffsetY = 0;
  updateViewTransform();
  document.getElementById('zoomLevel')!.textContent = '100%';
}
