import { state } from '../state/store.js';
import { updateComponentPosition } from './CanvasRenderer.js';

export function initComponentDrag(e: MouseEvent, compId: string): void {
  const comp = state.components.find(c => c.id === compId);
  if (!comp) return;

  state.isMoving = true;
  state.moveTargetId = compId;
  state.moveStartX = e.clientX;
  state.moveStartY = e.clientY;
  state.compOrigX = comp.x;
  state.compOrigY = comp.y;

  const onMove = (ev: MouseEvent) => {
    if (!state.isMoving || !state.moveTargetId) return;
    const m = state.components.find(c => c.id === state.moveTargetId);
    if (!m) return;
    const dx = (ev.clientX - state.moveStartX) / state.zoom;
    const dy = (ev.clientY - state.moveStartY) / state.zoom;
    m.x = Math.max(0, state.compOrigX + dx);
    m.y = Math.max(0, state.compOrigY + dy);
    updateComponentPosition(m);
  };

  const onUp = () => {
    state.isMoving = false;
    state.moveTargetId = null;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  };

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}
