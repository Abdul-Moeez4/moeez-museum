import { EXHIBITS, PROFILE_LINKS, type Exhibit } from '../data/exhibits';
import { element } from './Overlay';

/** The exhibit prompt and the reading panel. */
export class Reader {
  private readonly prompt = element('read') as HTMLButtonElement;
  private readonly panel = element('reader');
  private readonly body = element('reader-body');
  private readonly close = element('reader-close') as HTMLButtonElement;
  private readonly seen = new Set<string>();
  private candidate: Exhibit | undefined;

  constructor(
    private readonly onOpen: () => void,
    private readonly onClose: () => void,
  ) {
    this.prompt.addEventListener('click', () => this.open());
    this.close.addEventListener('click', () => this.shut());
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyE' && !this.prompt.hidden) this.open();
      else if (e.code === 'Escape' && !this.panel.hidden) this.shut();
    });
  }

  offer(exhibit: Exhibit | undefined): void {
    this.candidate = exhibit;
    const show = Boolean(exhibit) && this.panel.hidden;
    if (this.prompt.hidden === show) this.prompt.hidden = !show;
    const text = exhibit ? `Read: ${exhibit.title} (E)` : '';
    if (show && this.prompt.textContent !== text) this.prompt.textContent = text;
  }

  private open(): void {
    const exhibit = this.candidate;
    if (!exhibit) return;
    this.seen.add(exhibit.id);
    this.prompt.hidden = true;
    const add = (tag: string, text: string, className = '') => {
      const node = document.createElement(tag);
      node.textContent = text;
      node.className = className;
      this.body.append(node);
      return node;
    };
    this.body.replaceChildren();
    add('p', exhibit.category, 'category');
    add('h2', exhibit.title).id = 'reader-title';
    add('p', exhibit.subtitle, 'subtitle');
    add('p', exhibit.hook, 'hook');
    for (const paragraph of exhibit.story) add('p', paragraph);
    for (const scan of exhibit.images ?? []) {
      const link = add('a', '', 'scan') as HTMLAnchorElement;
      link.href = import.meta.env.BASE_URL + scan.file;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const img = document.createElement('img');
      img.src = link.href;
      img.alt = scan.alt;
      link.append(img);
    }
    for (const [items, className] of [
      [exhibit.highlights, 'highlights'],
      [exhibit.tags, 'tags'],
    ] as const) {
      if (!items.length) continue;
      const list = add('ul', '', className);
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = item;
        list.append(li);
      }
    }
    for (const link of exhibit.links.length ? exhibit.links : PROFILE_LINKS) {
      const a = add('a', link.label) as HTMLAnchorElement;
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    add('p', `${this.seen.size} of ${EXHIBITS.length} exhibits read`, 'progress');
    this.panel.hidden = false;
    this.panel.scrollTop = 0;
    this.onOpen();
    this.close.focus();
  }

  private shut(): void {
    this.panel.hidden = true;
    this.onClose();
  }
}
