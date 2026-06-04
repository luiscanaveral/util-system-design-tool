import { DiagramComponent, PortPosition } from '../types.js';
import { state, selectComponent, addComponent, removeComponent } from '../state/store.js';
import { getComponentDims } from '../utils/helpers.js';
import { renderMarkdown } from '../utils/markdown.js';
import { completeConnection, getPortPos, bezierPath } from '../utils/connections.js';
import { showContextMenu, hideContextMenu } from './ContextMenu.js';
import { initComponentDrag } from './DragHandler.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const XHTML_NS = 'http://www.w3.org/1999/xhtml';

export function renderComponentElement(comp: DiagramComponent): SVGElement {
  const el = document.createElementNS(SVG_NS, 'g');
  el.id = comp.id;
  el.classList.add('component');
  if (comp.type === 'note') el.classList.add('note');

  const hasLabel = comp.type === 'service' && !!comp.label;
  const d = comp.type === 'note' ? { w: 200, h: 120 } : getComponentDims(comp.type, hasLabel);

  comp.w = d.w;
  comp.h = d.h;

  if (comp.type === 'service') {
    buildServiceElement(el, comp, d);
  } else if (comp.type === 'text') {
    buildTextElement(el, comp, d);
  } else if (comp.type === 'note') {
    buildNoteElement(el, comp, d);
  } else {
    buildBoxElement(el, comp, d);
  }

  el.setAttribute('transform', `translate(${comp.x},${comp.y})`);
  addPorts(el, comp.id, d.w, d.h);

  el.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const target = e.target as Element;
    if (target.classList.contains('port')) return;
    e.stopPropagation();
    state.contextMenuTarget = null;
    selectComponent(comp.id);
    initComponentDrag(e, comp.id);
  });

  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    state.contextMenuTarget = { type: 'component', id: comp.id };
    selectComponent(comp.id);

    showContextMenu(e.clientX, e.clientY, [
      { label: 'Duplicate', action: () => {
        duplicateComponent(comp.id);
        hideContextMenu();
      }},
      { label: 'Delete', action: () => {
        state.contextMenuTarget = null;
        removeComponent(comp.id);
        selectComponent(null);
        hideContextMenu();
      }, danger: true },
    ]);
  });

  document.getElementById('componentsLayer')!.appendChild(el);
  return el;
}

function buildServiceElement(el: SVGElement, comp: DiagramComponent, dims: { w: number; h: number }): void {
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', '0'); rect.setAttribute('y', '0');
  rect.setAttribute('width', String(dims.w)); rect.setAttribute('height', String(dims.h));
  rect.setAttribute('rx', '8'); rect.setAttribute('ry', '8');
  rect.setAttribute('fill', '#fff');
  rect.setAttribute('stroke', '#ddd');
  rect.setAttribute('stroke-width', '1.5');
  el.appendChild(rect);

  const iconEl = document.createElementNS(SVG_NS, 'text');
  iconEl.setAttribute('x', '8'); iconEl.setAttribute('y', '32');
  iconEl.setAttribute('font-size', '24');
  iconEl.textContent = comp.icon || '☁';
  el.appendChild(iconEl);

  const nameEl = document.createElementNS(SVG_NS, 'text');
  nameEl.setAttribute('x', '40'); nameEl.setAttribute('y', '26');
  nameEl.setAttribute('font-size', '11');
  nameEl.setAttribute('fill', '#333');
  nameEl.setAttribute('font-weight', '600');
  nameEl.classList.add('comp-name');
  nameEl.textContent = comp.name;
  el.appendChild(nameEl);

  const subEl = document.createElementNS(SVG_NS, 'text');
  subEl.setAttribute('x', '40'); subEl.setAttribute('y', '40');
  subEl.setAttribute('font-size', '9');
  subEl.setAttribute('fill', '#888');
  subEl.textContent = comp.category || '';
  el.appendChild(subEl);

  if (comp.label) {
    const labelEl = document.createElementNS(SVG_NS, 'text');
    labelEl.setAttribute('x', '8'); labelEl.setAttribute('y', '56');
    labelEl.setAttribute('font-size', '9');
    labelEl.setAttribute('fill', '#555');
    labelEl.classList.add('comp-label');
    labelEl.textContent = comp.label;
    el.appendChild(labelEl);
  }
}

function buildTextElement(el: SVGElement, comp: DiagramComponent, dims: { w: number; h: number }): void {
  const nameEl = document.createElementNS(SVG_NS, 'text');
  nameEl.setAttribute('x', String(dims.w / 2)); nameEl.setAttribute('y', String(dims.h / 2));
  nameEl.setAttribute('text-anchor', 'middle');
  nameEl.setAttribute('dominant-baseline', 'central');
  nameEl.setAttribute('font-size', '16');
  nameEl.setAttribute('fill', '#333');
  nameEl.classList.add('comp-name');
  nameEl.textContent = comp.name;
  el.appendChild(nameEl);
}

function buildNoteElement(el: SVGElement, comp: DiagramComponent, dims: { w: number; h: number }): void {
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', '0'); rect.setAttribute('y', '0');
  rect.setAttribute('width', String(dims.w)); rect.setAttribute('height', String(dims.h));
  rect.setAttribute('fill', '#fffde7');
  rect.setAttribute('stroke', '#f9e54d');
  rect.setAttribute('stroke-width', '1.5');
  rect.setAttribute('rx', '4'); rect.setAttribute('ry', '4');
  el.appendChild(rect);

  const fo = document.createElementNS(SVG_NS, 'foreignObject');
  fo.setAttribute('x', '8'); fo.setAttribute('y', '8');
  fo.setAttribute('width', String(dims.w - 16)); fo.setAttribute('height', String(dims.h - 16));
  const div = document.createElementNS(XHTML_NS, 'div');
  div.style.cssText = 'font-size:11px;line-height:1.5;color:#333;overflow:hidden;word-wrap:break-word;max-height:100%';
  div.innerHTML = renderMarkdown(comp.name);
  fo.appendChild(div);
  el.appendChild(fo);
}

function buildBoxElement(el: SVGElement, comp: DiagramComponent, dims: { w: number; h: number }): void {
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', '0'); rect.setAttribute('y', '0');
  rect.setAttribute('width', String(dims.w)); rect.setAttribute('height', String(dims.h));
  rect.setAttribute('rx', '8'); rect.setAttribute('ry', '8');
  rect.setAttribute('fill', '#f0f0f0');
  rect.setAttribute('stroke', '#bbb');
  rect.setAttribute('stroke-width', '1.5');
  el.appendChild(rect);

  const nameEl = document.createElementNS(SVG_NS, 'text');
  nameEl.setAttribute('x', String(dims.w / 2)); nameEl.setAttribute('y', String(dims.h / 2));
  nameEl.setAttribute('text-anchor', 'middle');
  nameEl.setAttribute('dominant-baseline', 'central');
  nameEl.setAttribute('font-size', '13');
  nameEl.setAttribute('fill', '#555');
  nameEl.classList.add('comp-name');
  nameEl.textContent = comp.name;
  el.appendChild(nameEl);
}

function addPorts(el: SVGElement, compId: string, w: number, h: number): void {
  const ports: PortPosition[] = ['n', 'e', 's', 'w'];
  ports.forEach(p => {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('r', '5');
    dot.setAttribute('fill', '#ff9900');
    dot.setAttribute('stroke', '#fff');
    dot.setAttribute('stroke-width', '1.5');
    dot.setAttribute('cursor', 'crosshair');
    dot.classList.add('port', `port-${p}`);

    const posMap: Record<PortPosition, { x: number; y: number }> = {
      n: { x: w / 2, y: 0 },
      e: { x: w, y: h / 2 },
      s: { x: w / 2, y: h },
      w: { x: 0, y: h / 2 },
    };
    const pos = posMap[p];
    dot.setAttribute('cx', String(pos.x));
    dot.setAttribute('cy', String(pos.y));

    dot.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      handlePortClick(compId, p);
    });

    el.appendChild(dot);
  });
}

function handlePortClick(compId: string, port: PortPosition): void {
  if (!state.connecting) {
    state.connecting = true;
    state.connSource = { compId, port };
    return;
  }
  if (state.connSource) {
    completeConnection(state.connSource.compId, state.connSource.port, compId, port);
    state.connecting = false;
    state.connSource = null;
    const temp = document.getElementById('canvasSvg')?.querySelector('.temp-connection');
    if (temp) temp.remove();
  }
}

function duplicateComponent(id: string): void {
  const comp = state.components.find(c => c.id === id);
  if (!comp) return;
  addComponent({
    type: comp.type, serviceId: comp.serviceId, name: comp.name + ' (copy)',
    category: comp.category, icon: comp.icon, label: comp.label || undefined,
    x: comp.x + 30, y: comp.y + 30,
  });
}

export function updateComponentPosition(comp: DiagramComponent): void {
  const el = document.getElementById(comp.id);
  if (el) el.setAttribute('transform', `translate(${comp.x},${comp.y})`);
  state.connections.filter(c => c.sourceId === comp.id || c.targetId === comp.id).forEach(c => {
    const path = document.getElementById(`conn_${c.id}`);
    if (!path) return;
    const src = state.components.find(x => x.id === c.sourceId);
    const tgt = state.components.find(x => x.id === c.targetId);
    if (!src || !tgt) return;
    const sp = getPortPos(src, c.sourcePort);
    const tp = getPortPos(tgt, c.targetPort);
    path.setAttribute('d', bezierPath(sp.x, sp.y, tp.x, tp.y, c.sourcePort, c.targetPort));
  });
}
