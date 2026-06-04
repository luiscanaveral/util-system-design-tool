import { state } from '../state/store.js';
import { showToast } from './helpers.js';
import { getPortPos } from './connections.js';

export function exportSVG(): void {
  const svg = document.getElementById('canvasSvg')!;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const temp = clone.querySelector('.temp-connection');
  if (temp) temp.remove();
  clone.style.transform = '';

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  state.components.forEach(c => {
    minX = Math.min(minX, c.x); minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x + c.w); maxY = Math.max(maxY, c.y + c.h);
  });
  state.connections.forEach(c => {
    const s = state.components.find(x => x.id === c.sourceId);
    const t = state.components.find(x => x.id === c.targetId);
    if (s) { const p = getPortPos(s, c.sourcePort); minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
    if (t) { const p = getPortPos(t, c.targetPort); minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  });
  if (!isFinite(minX)) { minX = 0; minY = 0; maxX = 800; maxY = 600; }
  const pad = 40;
  minX -= pad; minY -= pad; maxX += pad; maxY += pad;
  const w = maxX - minX, h = maxY - minY;

  clone.setAttribute('viewBox', `${minX} ${minY} ${w} ${h}`);
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));
  clone.removeAttribute('style');

  const serializer = new XMLSerializer();
  const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'system-design.svg';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported as SVG');
}
