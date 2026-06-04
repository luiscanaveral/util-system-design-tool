import { state, removeComponent, selectComponent, updateComponentLabel } from '../state/store.js';
import { renderMarkdown } from '../utils/markdown.js';
import { removeConnection, setConnectionStyle, setConnectionLabel, setConnectionDirection } from '../utils/connections.js';
import type { ConnectionDirection } from '../types.js';

export function renderPropsPanel(): void {
  const panel = document.getElementById('propsPanel')!;
  panel.innerHTML = '';

  if (state.contextMenuTarget?.type === 'connection') {
    renderConnectionProps(panel);
    return;
  }

  if (!state.selectedId) {
    panel.innerHTML = '<div class="props-empty">Select a component</div>';
    return;
  }

  const comp = state.components.find(c => c.id === state.selectedId);
  if (!comp) {
    panel.innerHTML = '<div class="props-empty">Select a component</div>';
    return;
  }

  renderComponentProps(panel, comp);
}

function renderComponentProps(panel: HTMLElement, comp: any): void {
  const typeLabels: Record<string, string> = { service: 'AWS Service', text: 'Text', box: 'Component', note: 'Note' };

  const connCount = state.connections.filter(c => c.sourceId === comp.id || c.targetId === comp.id).length;

  const labelHtml = comp.type === 'service' ? `
    <div class="prop-group">
      <label class="prop-label" for="propLabelInput">Label</label>
      <input id="propLabelInput" class="prop-input" type="text" placeholder="(hidden)" value="${escHtml(comp.label || '')}">
    </div>
  ` : '';

  const noteHtml = comp.type === 'note' ? `
    <div class="prop-group">
      <label class="prop-label" for="noteInput">Content</label>
      <textarea id="noteInput" class="prop-input prop-note-input" rows="6">${escHtml(comp.name)}</textarea>
    </div>
    <div class="prop-group">
      <span class="prop-label">Preview</span>
      <div id="notePreview" class="note-preview"></div>
    </div>
  ` : '';

  const html = `
    <div class="props-header">Properties</div>
    <div class="prop-group">
      <span class="prop-label">Type</span>
      <span class="prop-type-badge">${escHtml(typeLabels[comp.type] || comp.type)}</span>
    </div>
    <div class="prop-group">
      <span class="prop-label">Name</span>
      <div class="prop-value prop-name-display">${escHtml(comp.name)}</div>
    </div>
    ${labelHtml}
    ${noteHtml}
    <div class="prop-group">
      <span class="prop-label">Position</span>
      <span class="prop-value">(${Math.round(comp.x)}, ${Math.round(comp.y)})</span>
    </div>
    <div class="prop-group">
      <span class="prop-label">Size</span>
      <span class="prop-value">${comp.w}×${comp.h}</span>
    </div>
    <div class="prop-group">
      <span class="prop-label">Connections</span>
      <span class="prop-value">${connCount}</span>
    </div>
    <button id="deleteBtn" class="prop-delete-btn">Delete Component</button>
  `;
  panel.innerHTML = html;

  if (comp.type === 'note') {
    const preview = document.getElementById('notePreview');
    const textarea = document.getElementById('noteInput') as HTMLTextAreaElement;
    const updatePreview = () => {
      if (preview) preview.innerHTML = renderMarkdown(comp.name || '*empty*');
    };
    updatePreview();
    if (textarea) {
      textarea.addEventListener('input', () => {
        comp.name = textarea.value || '*empty*';
        const el = document.getElementById(comp.id);
        if (el) {
          const div = el.querySelector('foreignObject div') as HTMLElement | null;
          if (div) div.innerHTML = renderMarkdown(comp.name);
        }
        updatePreview();
      });
    }
  }

  const labelInput = document.getElementById('propLabelInput') as HTMLInputElement;
  if (labelInput) {
    labelInput.addEventListener('input', () => {
      updateComponentLabel(comp.id, labelInput.value);
    });
  }

  document.getElementById('deleteBtn')?.addEventListener('click', () => {
    removeComponent(comp.id);
    selectComponent(null);
  });
}

function renderConnectionProps(panel: HTMLElement): void {
  const conn = state.connections.find(c => c.id === state.contextMenuTarget!.id);
  if (!conn) return;

  const src = state.components.find(c => c.id === conn.sourceId);
  const tgt = state.components.find(c => c.id === conn.targetId);
  const dir = conn.direction || 'forward';
  const dirLabels: Record<ConnectionDirection, string> = { forward: '→', reverse: '←', both: '↔' };

  const html = `
    <div class="props-header">Connection</div>
    <div class="prop-group">
      <span class="prop-label">From</span>
      <span class="prop-value">${src ? escHtml(src.name) : '?'} (${conn.sourcePort})</span>
    </div>
    <div class="prop-group">
      <span class="prop-label">To</span>
      <span class="prop-value">${tgt ? escHtml(tgt.name) : '?'} (${conn.targetPort})</span>
    </div>
    <div class="prop-group">
      <label class="prop-label" for="connLabelInput">Label</label>
      <input id="connLabelInput" class="prop-input" type="text" value="${escHtml(conn.label || '')}" placeholder="(none)">
    </div>
    <div class="prop-group">
      <span class="prop-label">Direction</span>
      <div class="prop-btn-group" id="dirBtnGroup">
        <button class="prop-btn${dir === 'forward' ? ' active' : ''}" data-dir="forward">→</button>
        <button class="prop-btn${dir === 'reverse' ? ' active' : ''}" data-dir="reverse">←</button>
        <button class="prop-btn${dir === 'both' ? ' active' : ''}" data-dir="both">↔</button>
      </div>
    </div>
    <div class="prop-group">
      <span class="prop-label">Style</span>
      <div class="prop-btn-group" id="styleBtnGroup">
        <button class="prop-btn${conn.style === 'sync' ? ' active' : ''}" data-style="sync">── Sync</button>
        <button class="prop-btn${conn.style === 'async' ? ' active' : ''}" data-style="async">- - Async</button>
      </div>
    </div>
    <button id="deleteConnBtn" class="prop-delete-btn">Delete Connection</button>
  `;
  panel.innerHTML = html;

  const labelInput = document.getElementById('connLabelInput') as HTMLInputElement;
  if (labelInput) {
    labelInput.addEventListener('input', () => {
      setConnectionLabel(conn.id, labelInput.value);
    });
  }

  document.querySelectorAll('#dirBtnGroup .prop-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dir = (btn as HTMLElement).dataset.dir as ConnectionDirection;
      document.querySelectorAll('#dirBtnGroup .prop-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setConnectionDirection(conn.id, dir);
    });
  });

  document.querySelectorAll('#styleBtnGroup .prop-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const style = (btn as HTMLElement).dataset.style as 'sync' | 'async';
      document.querySelectorAll('#styleBtnGroup .prop-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setConnectionStyle(conn.id, style);
    });
  });

  document.getElementById('deleteConnBtn')?.addEventListener('click', () => {
    removeConnection(conn.id);
    selectComponent(null);
  });
}

function escHtml(s: string): string {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
