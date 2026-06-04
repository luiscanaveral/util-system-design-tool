import { ComponentType } from '../types.js';

const TYPE_DIMS: Record<string, { w: number; h: number }> = {
  service: { w: 140, h: 56 },
  box: { w: 150, h: 80 },
  text: { w: 120, h: 36 },
  note: { w: 160, h: 120 },
};

export function getComponentDims(type: ComponentType, hasLabel?: boolean): { w: number; h: number } {
  const base = TYPE_DIMS[type] || TYPE_DIMS.service;
  if (type === 'service' && hasLabel) {
    return { w: base.w, h: 74 };
  }
  return base;
}

export function escHtml(s: string): string {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export function showToast(msg: string): void {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

export function getCanvasPoint(clientX: number, clientY: number, panOffsetX: number, panOffsetY: number, zoom: number): { x: number; y: number } {
  const rect = document.getElementById('canvasContainer')!.getBoundingClientRect();
  return {
    x: (clientX - rect.left - panOffsetX) / zoom,
    y: (clientY - rect.top - panOffsetY) / zoom,
  };
}
