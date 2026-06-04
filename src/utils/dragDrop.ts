import { DragData } from '../types.js';
import { state } from '../state/store.js';
import { addComponent } from '../state/store.js';

export function initDrag(e: MouseEvent, data: DragData): void {
  if (e.button !== 0) return;
  e.preventDefault();

  const ghost = document.createElement('div');
  ghost.textContent = data.type === 'shape' && data.shapeType === 'note' ? 'Note' : data.name;
  ghost.style.cssText = `
    position:fixed; pointer-events:none; z-index:9999;
    padding:6px 14px; border-radius:6px; font-size:12px;
    background:#ff9900; color:#000; font-weight:600;
    box-shadow:0 4px 12px rgba(0,0,0,.25);
    left:${e.clientX - 40}px; top:${e.clientY - 20}px;
  `;
  document.body.appendChild(ghost);
  state.dragState = { data, ghost };

  const onMove = (ev: MouseEvent) => {
    if (state.dragState?.ghost) {
      state.dragState.ghost.style.left = (ev.clientX - 40) + 'px';
      state.dragState.ghost.style.top = (ev.clientY - 20) + 'px';
    }
    const ct = document.getElementById('canvasContainer')!;
    const r = ct.getBoundingClientRect();
    ct.classList.toggle('dragover',
      ev.clientX >= r.left && ev.clientX <= r.right &&
      ev.clientY >= r.top && ev.clientY <= r.bottom
    );
  };

  const onUp = (ev: MouseEvent) => {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    if (state.dragState?.ghost) state.dragState.ghost.remove();
    const ct = document.getElementById('canvasContainer')!;
    ct.classList.remove('dragover');

    const r = ct.getBoundingClientRect();
    const inside =
      ev.clientX >= r.left && ev.clientX <= r.right &&
      ev.clientY >= r.top && ev.clientY <= r.bottom;
    if (inside && state.dragState) {
      const pt = {
        x: (ev.clientX - r.left - state.panOffsetX) / state.zoom,
        y: (ev.clientY - r.top - state.panOffsetY) / state.zoom,
      };
      const d = state.dragState.data;
      if (d.type === 'service') {
        addComponent({ type: 'service', serviceId: d.serviceId!, name: d.name, category: d.category!, icon: d.icon!, x: pt.x - 70, y: pt.y - 28 });
      } else {
        addComponent({ type: d.shapeType! as any, serviceId: null, name: d.name, category: null, icon: null, x: pt.x - 60, y: pt.y - 30 });
      }
    }
    state.dragState = null;
  };

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}
