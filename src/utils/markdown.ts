import { escHtml } from './helpers.js';

export function renderMarkdown(text: string): string {
  if (!text) return '<p style="color:#94a3b8;font-style:italic">Empty note</p>';
  const lines = text.split('\n');
  const out: string[] = [];
  let inUl = false;
  let inOl = false;

  function closeLists() {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  }

  for (const raw of lines) {
    let line = escHtml(raw);

    line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    line = line.replace(/\*(.+?)\*/g, '<em>$1</em>');
    line = line.replace(/`(.+?)`/g, '<code style="background:#e2e8f0;padding:1px 4px;border-radius:3px;font-size:11px">$1</code>');
    line = line.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#2563eb;text-decoration:underline" target="_blank">$1</a>');

    if (/^### /.test(line)) { closeLists(); out.push(`<h4 style="margin:6px 0 4px;font-size:13px">${line.slice(4)}</h4>`); continue; }
    if (/^## /.test(line)) { closeLists(); out.push(`<h3 style="margin:8px 0 4px;font-size:14px">${line.slice(3)}</h3>`); continue; }
    if (/^# /.test(line)) { closeLists(); out.push(`<h2 style="margin:8px 0 4px;font-size:15px">${line.slice(2)}</h2>`); continue; }

    if (/^- /.test(line)) {
      if (!inUl) { closeLists(); out.push('<ul style="padding:0;margin:4px 0;list-style:none">'); inUl = true; }
      out.push(`<li style="margin:2px 0 2px 14px;padding-left:4px">${line.slice(2)}</li>`);
      continue;
    }

    if (/^\d+\. /.test(line)) {
      if (!inOl) { closeLists(); out.push('<ol style="padding:0;margin:4px 0 4px 18px">'); inOl = true; }
      out.push(`<li style="margin:2px 0">${line.replace(/^\d+\. /, '')}</li>`);
      continue;
    }

    if (line === '') { closeLists(); out.push('<p style="margin:6px 0"></p>'); continue; }

    closeLists();
    out.push(`<p style="margin:6px 0">${line}</p>`);
  }

  closeLists();
  return out.join('\n');
}
