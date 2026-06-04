import { DiagramComponent, Connection, ComponentType, ContextTarget, PortPosition, DragData } from '../types.js';
import { getComponentDims, showToast } from '../utils/helpers.js';
import { renderMarkdown } from '../utils/markdown.js';

type CompRenderer = (comp: DiagramComponent) => SVGElement;
let compRenderer: CompRenderer | null = null;

export function setComponentRenderer(fn: CompRenderer): void {
  compRenderer = fn;
}

export interface AppState {
  components: DiagramComponent[];
  connections: Connection[];
  nextId: number;
  selectedId: string | null;
  contextMenuTarget: ContextTarget | null;
  isMoving: boolean;
  moveTargetId: string | null;
  moveStartX: number;
  moveStartY: number;
  compOrigX: number;
  compOrigY: number;
  connecting: boolean;
  connSource: { compId: string; port: PortPosition } | null;
  zoom: number;
  panOffsetX: number;
  panOffsetY: number;
  isPanning: boolean;
  panStartX: number;
  panStartY: number;
  dragState: { data: DragData; ghost: HTMLElement } | null;
  spaceHeld: boolean;
}

export const state: AppState = {
  components: [],
  connections: [],
  nextId: 1,
  selectedId: null,
  contextMenuTarget: null,
  isMoving: false,
  moveTargetId: null,
  moveStartX: 0,
  moveStartY: 0,
  compOrigX: 0,
  compOrigY: 0,
  connecting: false,
  connSource: null,
  zoom: 1,
  panOffsetX: 0,
  panOffsetY: 0,
  isPanning: false,
  panStartX: 0,
  panStartY: 0,
  dragState: null,
  spaceHeld: false,
};

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 3;

type Subscriber = () => void;
const subscribers: Subscriber[] = [];

export function subscribe(fn: Subscriber): void {
  subscribers.push(fn);
}

export function notify(): void {
  subscribers.forEach(fn => fn());
}

export interface AddComponentOpts {
  type: ComponentType;
  serviceId: string | null;
  name: string;
  category: string | null;
  icon: string | null;
  label?: string;
  x: number;
  y: number;
}

export function addComponent(opts: AddComponentOpts): DiagramComponent {
  const id = `c${state.nextId++}`;
  const hasLabel = !!(opts.type === 'service' && opts.label);
  const d = getComponentDims(opts.type, hasLabel);
  const comp: DiagramComponent = {
    id,
    type: opts.type,
    serviceId: opts.serviceId,
    name: opts.name,
    category: opts.category,
    icon: opts.icon || (opts.type === 'box' ? '▭' : opts.type === 'text' ? '' : opts.type === 'note' ? '📝' : ''),
    label: opts.label || '',
    x: Math.max(0, opts.x),
    y: Math.max(0, opts.y),
    w: d.w,
    h: d.h,
  };
  state.components.push(comp);
  compRenderer?.(comp);
  selectComponent(comp.id);
  return comp;
}

export function removeComponent(id: string): void {
  state.connections = state.connections.filter(c => c.sourceId !== id && c.targetId !== id);
  const el = document.getElementById(id);
  if (el) el.remove();
  state.components = state.components.filter(c => c.id !== id);
  if (state.selectedId === id) state.selectedId = null;
  notify();
}

function resetConnectionMarkers(): void {
  state.connections.forEach(c => {
    const line = document.getElementById(`conn_${c.id}`) as SVGPathElement | null;
    if (!line) return;
    line.classList.remove('selected');
    const dir = c.direction || 'forward';
    if (dir === 'forward') {
      line.setAttribute('marker-end', 'url(#arrowhead)');
      line.removeAttribute('marker-start');
    } else if (dir === 'reverse') {
      line.removeAttribute('marker-end');
      line.setAttribute('marker-start', 'url(#arrowhead-reverse)');
    } else {
      line.setAttribute('marker-end', 'url(#arrowhead)');
      line.setAttribute('marker-start', 'url(#arrowhead-reverse)');
    }
  });
}

export function selectComponent(id: string | null): void {
  document.querySelectorAll('.component.selected').forEach(el => el.classList.remove('selected'));
  resetConnectionMarkers();
  state.selectedId = id;
  if (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('selected');
  }
  notify();
}

export function deleteSelected(): void {
  const menu = document.getElementById('contextMenu')!;
  menu.style.display = 'none';
  if (state.contextMenuTarget?.type === 'connection') {
    removeConnectionById(state.contextMenuTarget.id);
    state.contextMenuTarget = null;
    return;
  }
  if (state.selectedId) {
    removeComponent(state.selectedId);
    state.contextMenuTarget = null;
  }
}

function removeConnectionById(id: string | number): void {
  const el = document.getElementById(`conn_${id}`);
  if (el) el.remove();
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  state.connections = state.connections.filter(c => c.id !== numId);
  showToast('Connection removed');
  notify();
}

export function updateComponentName(id: string, newName: string): void {
  const comp = state.components.find(c => c.id === id);
  if (!comp) return;
  comp.name = newName || (comp.type === 'text' ? 'Text' : comp.type === 'box' ? 'Component' : comp.type === 'note' ? 'Note' : comp.name);
  const el = document.getElementById(id);
  if (!el) return;
  if (comp.type === 'note') {
    const div = el.querySelector('foreignObject div') as HTMLElement | null;
    if (div) div.innerHTML = renderMarkdown(comp.name);
  } else {
    const te = el.querySelector('.comp-name');
    if (te) te.textContent = comp.name;
  }
  notify();
}

export function updateComponentLabel(id: string, newLabel: string): void {
  const comp = state.components.find(c => c.id === id);
  if (!comp || comp.type !== 'service') return;
  const hadLabel = !!comp.label;
  comp.label = newLabel;
  const hasLabelNow = !!newLabel;
  if (hadLabel !== hasLabelNow) {
    const el = document.getElementById(id);
    if (el) el.remove();
    if (compRenderer) {
      const dims = getComponentDims('service', hasLabelNow);
      comp.w = dims.w;
      comp.h = dims.h;
      compRenderer(comp);
    }
  } else {
    const el = document.getElementById(id);
    if (!el) return;
    const le = el.querySelector('.comp-label') as SVGElement | null;
    if (le) {
      le.textContent = newLabel;
      le.setAttribute('visibility', newLabel ? 'visible' : 'hidden');
    }
  }
  notify();
}

export function clearAll(): void {
  if (!state.components.length) return;
  if (!confirm('Clear all components and connections?')) return;
  state.components = [];
  state.connections = [];
  state.selectedId = null;
  state.contextMenuTarget = null;
  document.getElementById('componentsLayer')!.innerHTML = '';
  document.getElementById('connectionsLayer')!.innerHTML = '';
  notify();
  showToast('Diagram cleared');
}
