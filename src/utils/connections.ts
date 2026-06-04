import { Connection, ConnectionDirection, PortPosition, Point } from '../types.js';
import { state, notify } from '../state/store.js';
import { showToast } from './helpers.js';
import { showContextMenu, hideContextMenu } from '../components/ContextMenu.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function getPortPos(comp: { x: number; y: number; w: number; h: number }, port: PortPosition): Point {
  switch (port) {
    case 'n': return { x: comp.x + comp.w / 2, y: comp.y };
    case 'e': return { x: comp.x + comp.w, y: comp.y + comp.h / 2 };
    case 's': return { x: comp.x + comp.w / 2, y: comp.y + comp.h };
    case 'w': return { x: comp.x, y: comp.y + comp.h / 2 };
    default: return { x: comp.x + comp.w / 2, y: comp.y + comp.h / 2 };
  }
}

export function bezierPath(x1: number, y1: number, x2: number, y2: number, sp: PortPosition | null, tp: PortPosition | null): string {
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const dist = Math.sqrt(dx * dx + dy * dy);
  const offset = Math.max(dist * 0.4, 40);

  let cp1x = x1, cp1y = y1, cp2x = x2, cp2y = y2;

  if (sp === 'e') cp1x += offset;
  else if (sp === 'w') cp1x -= offset;
  else if (sp === 's') cp1y += offset;
  else if (sp === 'n') cp1y -= offset;
  else cp1x += offset;

  if (tp === 'e') cp2x += offset;
  else if (tp === 'w') cp2x -= offset;
  else if (tp === 's') cp2y += offset;
  else if (tp === 'n') cp2y -= offset;
  else cp2x -= offset;

  return `M${x1},${y1} C${cp1x},${cp1y} ${cp2x},${cp2y} ${x2},${y2}`;
}

function bezierMidpoint(x1: number, y1: number, x2: number, y2: number, sp: PortPosition | null, tp: PortPosition | null): Point {
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const dist = Math.sqrt(dx * dx + dy * dy);
  const offset = Math.max(dist * 0.4, 40);

  let cp1x = x1, cp1y = y1, cp2x = x2, cp2y = y2;

  if (sp === 'e') cp1x += offset;
  else if (sp === 'w') cp1x -= offset;
  else if (sp === 's') cp1y += offset;
  else if (sp === 'n') cp1y -= offset;
  else cp1x += offset;

  if (tp === 'e') cp2x += offset;
  else if (tp === 'w') cp2x -= offset;
  else if (tp === 's') cp2y += offset;
  else if (tp === 'n') cp2y -= offset;
  else cp2x -= offset;

  const t = 0.5;
  const u = 1 - t;
  return {
    x: u * u * u * x1 + 3 * u * u * t * cp1x + 3 * u * t * t * cp2x + t * t * t * x2,
    y: u * u * u * y1 + 3 * u * u * t * cp1y + 3 * u * t * t * cp2y + t * t * t * y2,
  };
}

function getMarkerEnd(dir: ConnectionDirection, selected: boolean): string | null {
  if (dir === 'reverse') return null;
  return selected ? 'url(#arrowhead-selected)' : 'url(#arrowhead)';
}

function getMarkerStart(dir: ConnectionDirection, selected: boolean): string | null {
  if (dir === 'forward') return null;
  return selected ? 'url(#arrowhead-reverse-selected)' : 'url(#arrowhead-reverse)';
}

function applyConnectionMarkers(path: SVGPathElement, dir: ConnectionDirection, selected: boolean): void {
  const me = getMarkerEnd(dir, selected);
  const ms = getMarkerStart(dir, selected);
  if (me) path.setAttribute('marker-end', me);
  else path.removeAttribute('marker-end');
  if (ms) path.setAttribute('marker-start', ms);
  else path.removeAttribute('marker-start');
}

export function createConnectionPath(conn: Connection): SVGPathElement | null {
  const src = state.components.find(c => c.id === conn.sourceId);
  const tgt = state.components.find(c => c.id === conn.targetId);
  if (!src || !tgt) return null;

  const sp = getPortPos(src, conn.sourcePort);
  const tp = getPortPos(tgt, conn.targetPort);
  const dir = conn.direction || 'forward';

  const path = document.createElementNS(SVG_NS, 'path');
  path.id = `conn_${conn.id}`;
  path.classList.add('connection-line');
  if (conn.style === 'async') path.classList.add('dashed');
  path.setAttribute('d', bezierPath(sp.x, sp.y, tp.x, tp.y, conn.sourcePort, conn.targetPort));
  applyConnectionMarkers(path, dir, false);

  path.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.connection-line').forEach(l => {
      l.classList.remove('selected');
      const pid = l.id.replace('conn_', '');
      const pc = state.connections.find(c => c.id === parseInt(pid, 10));
      applyConnectionMarkers(l as SVGPathElement, pc?.direction || 'forward', false);
    });
    path.classList.add('selected');
    applyConnectionMarkers(path, dir, true);
    state.contextMenuTarget = { type: 'connection', id: conn.id };
    state.selectedId = null;
    document.querySelectorAll('.component.selected').forEach(el => el.classList.remove('selected'));
    notify();
  });

  path.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    path.classList.add('selected');
    applyConnectionMarkers(path, dir, true);
    state.contextMenuTarget = { type: 'connection', id: conn.id };
    state.selectedId = null;
    document.querySelectorAll('.component.selected').forEach(el => el.classList.remove('selected'));
    notify();

    const otherStyle = conn.style === 'async' ? 'sync' : 'async';
    const otherLabel = otherStyle === 'async' ? '- - Async' : '── Sync';
    showContextMenu(e.clientX, e.clientY, [
      { label: `Switch to ${otherLabel}`, action: () => {
        setConnectionStyle(conn.id, otherStyle);
        hideContextMenu();
      }},
      { label: 'Delete Connection', action: () => {
        removeConnection(conn.id);
        hideContextMenu();
      }, danger: true },
    ]);
  });

  return path;
}

export function createConnectionLabel(conn: Connection): SVGElement | null {
  const src = state.components.find(c => c.id === conn.sourceId);
  const tgt = state.components.find(c => c.id === conn.targetId);
  if (!src || !tgt) return null;

  const sp = getPortPos(src, conn.sourcePort);
  const tp = getPortPos(tgt, conn.targetPort);

  if (!conn.label) return null;

  const mid = bezierMidpoint(sp.x, sp.y, tp.x, tp.y, conn.sourcePort, conn.targetPort);

  const group = document.createElementNS(SVG_NS, 'g');
  group.id = `conn_label_${conn.id}`;

  const bg = document.createElementNS(SVG_NS, 'rect');
  const labelWidth = conn.label.length * 7 + 12;
  const labelHeight = 20;
  bg.setAttribute('x', String(mid.x - labelWidth / 2));
  bg.setAttribute('y', String(mid.y - labelHeight / 2));
  bg.setAttribute('width', String(labelWidth));
  bg.setAttribute('height', String(labelHeight));
  bg.setAttribute('rx', '4');
  bg.setAttribute('ry', '4');
  bg.setAttribute('fill', '#16213e');
  bg.setAttribute('stroke', '#0f3460');
  bg.setAttribute('stroke-width', '1');
  group.appendChild(bg);

  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', String(mid.x));
  text.setAttribute('y', String(mid.y));
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('dominant-baseline', 'central');
  text.setAttribute('fill', '#e0e0e0');
  text.setAttribute('font-size', '10');
  text.setAttribute('font-family', '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif');
  text.textContent = conn.label;
  group.appendChild(text);

  return group;
}

export function renderAllConnections(): void {
  const layer = document.getElementById('connectionsLayer')!;
  layer.innerHTML = '';
  state.connections.forEach(c => {
    const path = createConnectionPath(c);
    if (path) layer.appendChild(path);
    const label = createConnectionLabel(c);
    if (label) layer.appendChild(label);
  });
}

export function updateConnectionVisuals(id: number): void {
  const conn = state.connections.find(c => c.id === id);
  if (!conn) return;
  const oldPath = document.getElementById(`conn_${id}`);
  if (oldPath) oldPath.remove();
  const oldLabel = document.getElementById(`conn_label_${id}`);
  if (oldLabel) oldLabel.remove();
  const layer = document.getElementById('connectionsLayer')!;
  const path = createConnectionPath(conn);
  if (path) layer.appendChild(path);
  const label = createConnectionLabel(conn);
  if (label) layer.appendChild(label);
}

export function completeConnection(srcId: string, srcPort: PortPosition, tgtId: string, tgtPort: PortPosition): void {
  if (srcId === tgtId) { showToast('Cannot connect to self'); return; }
  const exists = state.connections.some(c => c.sourceId === srcId && c.sourcePort === srcPort && c.targetId === tgtId && c.targetPort === tgtPort);
  if (exists) { showToast('Connection already exists'); return; }
  const conn: Connection = { id: state.nextId++, sourceId: srcId, sourcePort: srcPort, targetId: tgtId, targetPort: tgtPort, style: 'sync', label: '', direction: 'forward' };
  state.connections.push(conn);
  const layer = document.getElementById('connectionsLayer')!;
  const path = createConnectionPath(conn);
  if (path) layer.appendChild(path);
  notify();
  showToast('Connection created');
}

export function removeConnection(id: number): void {
  const el = document.getElementById(`conn_${id}`);
  if (el) el.remove();
  const label = document.getElementById(`conn_label_${id}`);
  if (label) label.remove();
  state.connections = state.connections.filter(c => c.id !== id);
  notify();
  showToast('Connection removed');
}

export function setConnectionStyle(id: number, style: 'sync' | 'async'): void {
  const conn = state.connections.find(c => c.id === id);
  if (!conn) return;
  conn.style = style;
  const path = document.getElementById(`conn_${id}`);
  if (path) {
    path.classList.toggle('dashed', style === 'async');
  }
  notify();
  showToast(style === 'async' ? 'Async connection (dashed)' : 'Sync connection (solid)');
}

export function setConnectionLabel(id: number, label: string): void {
  const conn = state.connections.find(c => c.id === id);
  if (!conn) return;
  conn.label = label;
  const oldLabel = document.getElementById(`conn_label_${id}`);
  if (oldLabel) oldLabel.remove();
  const newLabel = createConnectionLabel(conn);
  if (newLabel) document.getElementById('connectionsLayer')!.appendChild(newLabel);
}

export function setConnectionDirection(id: number, dir: ConnectionDirection): void {
  const conn = state.connections.find(c => c.id === id);
  if (!conn) return;
  conn.direction = dir;
  updateConnectionVisuals(id);
  notify();
  showToast(`Direction: ${dir === 'forward' ? '→' : dir === 'reverse' ? '←' : '↔'}`);
}
