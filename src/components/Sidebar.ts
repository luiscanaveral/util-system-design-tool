import { services, ServiceItem } from '../data/services.js';
import { initDrag } from '../utils/dragDrop.js';

interface ShapeEntry {
  type: string;
  name: string;
  id: string;
}

const shapes: ShapeEntry[] = [
  { type: 'box', name: 'Component', id: 'shape-box' },
  { type: 'text', name: 'Text', id: 'shape-text' },
  { type: 'note', name: 'Note', id: 'shape-note' },
];

export function buildSidebar(): void {
  const sidebar = document.getElementById('sidebar')!;
  sidebar.innerHTML = '';

  const title = document.createElement('div');
  title.className = 'sidebar-title';
  title.textContent = 'System Designer';
  sidebar.appendChild(title);

  const search = document.createElement('input');
  search.id = 'serviceSearch';
  search.className = 'sidebar-search';
  search.type = 'text';
  search.placeholder = 'Search services...';
  search.addEventListener('input', () => filterServices(search.value));
  sidebar.appendChild(search);

  const shapesSection = document.createElement('div');
  shapesSection.className = 'sidebar-section';
  const shapesHeader = document.createElement('div');
  shapesHeader.className = 'sidebar-section-title';
  shapesHeader.textContent = 'Shapes';
  shapesSection.appendChild(shapesHeader);

  const shapesGrid = document.createElement('div');
  shapesGrid.className = 'sidebar-grid';

  shapes.forEach(s => {
    const item = document.createElement('div');
    item.id = s.id;
    item.className = 'sidebar-item shape-item';
    if (s.type === 'note') item.classList.add('note-item');
    item.textContent = s.name;
    item.addEventListener('mousedown', (e) => {
      initDrag(e, { type: 'shape', shapeType: s.type as any, name: s.name });
    });
    shapesGrid.appendChild(item);
  });

  shapesSection.appendChild(shapesGrid);
  sidebar.appendChild(shapesSection);

  const categories = getCategories();
  categories.forEach(cat => {
    const section = document.createElement('div');
    section.className = 'sidebar-section';
    section.dataset.category = cat.name;

    const header = document.createElement('div');
    header.className = 'sidebar-section-title';
    header.textContent = cat.label;
    header.addEventListener('click', () => {
      section.classList.toggle('collapsed');
    });
    section.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'sidebar-grid';

    cat.items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'sidebar-item service-item';
      el.dataset.serviceId = item.id;
      el.dataset.category = cat.name;
      if (item.description) el.title = item.description;

      const icon = document.createElement('span');
      icon.className = 'service-icon';
      icon.textContent = item.icon;
      el.appendChild(icon);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'service-name';
      nameSpan.textContent = item.name;
      el.appendChild(nameSpan);

      el.addEventListener('mousedown', (e) => {
        initDrag(e, { type: 'service', serviceId: item.id, name: item.name, category: cat.name, icon: item.icon });
      });

      grid.appendChild(el);
    });

    section.appendChild(grid);
    sidebar.appendChild(section);
  });
}

function getCategories(): { name: string; label: string; items: ServiceItem[] }[] {
  const catMap = new Map<string, { name: string; label: string; items: ServiceItem[] }>();
  services.forEach(s => {
    if (!catMap.has(s.category)) {
      catMap.set(s.category, { name: s.category, label: categoryLabel(s.category), items: [] });
    }
    catMap.get(s.category)!.items.push(s);
  });
  return Array.from(catMap.values());
}

function categoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    compute: 'Compute', storage: 'Storage', database: 'Database',
    networking: 'Networking', security: 'Security', analytics: 'Analytics',
    integration: 'Integration', management: 'Management', 'machine-learning': 'Machine Learning',
  };
  return labels[cat] || cat;
}

function filterServices(query: string): void {
  const q = query.toLowerCase();
  document.querySelectorAll('.sidebar-section').forEach(section => {
    const cat = (section as HTMLElement).dataset.category;
    if (!cat) return;
    let visible = false;
    section.querySelectorAll('.service-item').forEach(item => {
      const name = item.querySelector('.service-name')?.textContent?.toLowerCase() || '';
      const match = !q || name.includes(q);
      (item as HTMLElement).style.display = match ? '' : 'none';
      if (match) visible = true;
    });
    (section as HTMLElement).style.display = visible || !q ? '' : 'none';
  });
}
