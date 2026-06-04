import { state, subscribe, selectComponent, deleteSelected, clearAll, setComponentRenderer } from './state/store.js';
import { buildSidebar } from './components/Sidebar.js';
import { renderPropsPanel } from './components/PropsPanel.js';
import { renderAllConnections, bezierPath, getPortPos } from './utils/connections.js';
import { initZoomPan, zoomIn, zoomOut, resetZoom } from './utils/zoomPan.js';
import { exportSVG } from './utils/export.js';
import { renderComponentElement } from './components/CanvasRenderer.js';
import { getSamples, loadSample } from './samples/index.js';
import './style.css';

setComponentRenderer(renderComponentElement);

function updateSamplePicker(): void {
  const picker = document.getElementById('samplePicker');
  if (!picker) return;
  picker.classList.toggle('hidden', state.components.length > 0);
}

subscribe(() => {
  renderPropsPanel();
  updateSamplePicker();
});

document.addEventListener('DOMContentLoaded', () => {
  buildSidebar();
  initZoomPan();

  // Populate sample picker grid
  const grid = document.getElementById('samplePickerGrid')!;
  for (const s of getSamples()) {
    const card = document.createElement('div');
    card.className = 'sample-card';
    card.innerHTML = `
      <div class="sample-card-header">
        <span class="sample-card-title">${escHtml(s.title)}</span>
        <span class="sample-card-badge ${s.complexity}">${s.complexity}</span>
      </div>
      <div class="sample-card-desc">${escHtml(s.description)}</div>
      <div class="sample-card-load">Load Template</div>
    `;
    card.addEventListener('click', () => {
      loadSample(s);
      updateSamplePicker();
    });
    grid.appendChild(card);
  }

  document.getElementById('zoomInBtn')?.addEventListener('click', zoomIn);
  document.getElementById('zoomOutBtn')?.addEventListener('click', zoomOut);
  document.getElementById('zoomResetBtn')?.addEventListener('click', resetZoom);
  document.getElementById('exportBtn')?.addEventListener('click', exportSVG);

  document.getElementById('clearBtn')?.addEventListener('click', () => {
    clearAll();
  });

  // Deselect on canvas background click
  document.getElementById('canvasContainer')!.addEventListener('mousedown', (e) => {
    if ((e.target as Element)?.id === 'canvasContainer' && e.button === 0) {
      state.contextMenuTarget = null;
      selectComponent(null);
    }
  });

  // Hide context menu on any click
  document.addEventListener('click', () => {
    document.getElementById('contextMenu')!.style.display = 'none';
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      deleteSelected();
      renderAllConnections();
    }
    if (e.key === 'Escape') {
      state.connecting = false;
      state.connSource = null;
      const temp = document.getElementById('canvasSvg')?.querySelector('.temp-connection');
      if (temp) temp.remove();
      state.contextMenuTarget = null;
      document.getElementById('contextMenu')!.style.display = 'none';
    }
  });

  // Draw temp connection line while hovering on canvas
  document.getElementById('canvasSvg')!.addEventListener('mousemove', (e: MouseEvent) => {
    if (!state.connecting || !state.connSource) return;
    const svg = document.getElementById('canvasSvg')!;
    const rect = svg.getBoundingClientRect();
    const pt = {
      x: (e.clientX - rect.left - state.panOffsetX) / state.zoom,
      y: (e.clientY - rect.top - state.panOffsetY) / state.zoom,
    };
    const src = state.components.find(c => c.id === state.connSource!.compId);
    if (!src) return;
    const sp = getPortPos(src, state.connSource.port);
    let tempLine = svg.querySelector('.temp-connection') as SVGPathElement | null;
    if (!tempLine) {
      tempLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      tempLine.classList.add('temp-connection');
      tempLine.setAttribute('stroke', '#ff9900');
      tempLine.setAttribute('stroke-width', '2');
      tempLine.setAttribute('stroke-dasharray', '6 3');
      tempLine.setAttribute('fill', 'none');
      tempLine.setAttribute('marker-end', 'url(#arrowhead)');
      svg.insertBefore(tempLine, svg.firstChild);
    }
    tempLine.setAttribute('d', bezierPath(sp.x, sp.y, pt.x, pt.y, state.connSource.port, null));
  });

  // Initial render
  renderPropsPanel();
  updateSamplePicker();
});

function escHtml(s: string): string {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
