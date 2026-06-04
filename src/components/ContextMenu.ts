export interface MenuItem {
  label: string;
  action: () => void;
  danger?: boolean;
}

export function showContextMenu(x: number, y: number, items: MenuItem[]): void {
  const menu = document.getElementById('contextMenu')!;
  menu.innerHTML = '';

  items.forEach((item, idx) => {
    const div = document.createElement('div');
    div.classList.add('context-item');
    if (item.danger) div.classList.add('danger');
    div.textContent = item.label;
    div.addEventListener('click', (e) => {
      e.stopPropagation();
      item.action();
      menu.style.display = 'none';
    });
    menu.appendChild(div);
    if (idx < items.length - 1) {
      const sep = document.createElement('div');
      sep.classList.add('context-sep');
      menu.appendChild(sep);
    }
  });

  menu.style.display = 'block';
  menu.style.left = `${Math.min(x, window.innerWidth - menu.offsetWidth - 10)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - menu.offsetHeight - 10)}px`;
}

export function hideContextMenu(): void {
  document.getElementById('contextMenu')!.style.display = 'none';
}
