import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import type { Exhibit } from '../data/exhibits';

const ACCENT = {
  projects: '#3ee6ff',
  experience: '#ffa040',
  writing: '#ff5fc8',
  certificates: '#7dff8a',
  lab: '#b28cff',
};

/** A poster for one exhibit: category, title, hook and tags. */
export function exhibitArtwork(exhibit: Exhibit): MeshBasicMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const accent = ACCENT[exhibit.room];
  const gradient = c.createLinearGradient(0, 0, 768, 512);
  gradient.addColorStop(0, '#1b2a4a');
  gradient.addColorStop(1, '#0d1226');
  c.fillStyle = gradient;
  c.fillRect(0, 0, 768, 512);
  c.fillStyle = accent;
  c.fillRect(0, 0, 14, 512);
  // A faint ring pattern, different for every exhibit.
  c.strokeStyle = accent;
  c.globalAlpha = 0.12;
  c.lineWidth = 3;
  const seed = [...exhibit.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  for (let r = 40; r < 340; r += 34) {
    c.beginPath();
    c.arc(700, 90, r, (seed + r) % 6, ((seed + r) % 6) + 4);
    c.stroke();
  }
  c.globalAlpha = 1;

  /** Draws wrapped text and returns the next free line's height. */
  const write = (text: string, y: number, size: number, colour: string, font = 'sans-serif') => {
    c.fillStyle = colour;
    c.font = `${size}px ${font}`;
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && c.measureText(next).width > 670) {
        c.fillText(line, 52, y);
        y += size * 1.22;
        line = word;
      } else line = next;
    }
    c.fillText(line, 52, y);
    return y + size * 1.22;
  };

  write(exhibit.category.toUpperCase(), 62, 26, accent);
  let y = write(exhibit.title, 130, 58, '#f7f0df', 'Georgia, serif');
  y = write(exhibit.subtitle, y - 14, 26, '#b9c4dd');
  if (exhibit.flow) {
    // A left-to-right diagram: one box per step, joined by arrows.
    const box = 148;
    const gap = (670 - box * exhibit.flow.length) / (exhibit.flow.length - 1);
    exhibit.flow.forEach((step, i) => {
      const x = 52 + i * (box + gap);
      c.strokeStyle = accent;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(x, 270, box, 100, 14);
      c.stroke();
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      const words = step.split(' ');
      const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)!] : words;
      c.font = '22px sans-serif';
      lines.forEach((line, row) =>
        c.fillText(line, x + box / 2, 327 + (row - (lines.length - 1) / 2) * 28, box - 14),
      );
      if (i) {
        c.fillStyle = accent;
        c.font = '26px sans-serif';
        c.fillText('▶', x - gap / 2, 329);
      }
      c.textAlign = 'start';
    });
  } else {
    write(exhibit.hook, y + 34, 38, '#ffffff', 'Georgia, serif');
  }
  if (exhibit.tags.length) write(exhibit.tags.slice(0, 4).join('  ·  '), 446, 22, accent);
  write('Press E to read the story', 488, 22, '#8d99b8');

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const { images } = exhibit;
  if (images) {
    // The scans replace the poster once all have loaded; the poster stays if one cannot.
    const scans = images.map(() => new Image());
    let waiting = scans.length;
    const hang = () => {
      if (--waiting) return;
      c.fillStyle = '#0d1226';
      c.fillRect(0, 0, 768, 512);
      c.fillStyle = accent;
      c.fillRect(0, 0, 14, 512);
      c.textAlign = 'center';
      c.fillStyle = '#f7f0df';
      c.font = '32px Georgia, serif';
      c.fillText(exhibit.title, 391, 40, 720);
      // One scan fills the frame, two sit side by side, three or more make a grid.
      const columns = scans.length > 1 ? 2 : 1;
      const rows = Math.ceil(scans.length / columns);
      const cellWidth = 720 / columns;
      const cellHeight = 424 / rows;
      scans.forEach((scan, i) => {
        const inRow = Math.min(columns, scans.length - Math.floor(i / columns) * columns);
        const left = 391 - (inRow * cellWidth) / 2 + (i % columns) * cellWidth;
        const top = 56 + Math.floor(i / columns) * cellHeight;
        const scale = Math.min((cellWidth - 8) / scan.width, (cellHeight - 8) / scan.height);
        const width = scan.width * scale;
        const height = scan.height * scale;
        c.drawImage(
          scan,
          left + (cellWidth - width) / 2,
          top + (cellHeight - height) / 2,
          width,
          height,
        );
      });
      c.fillStyle = '#8d99b8';
      c.font = '20px sans-serif';
      c.fillText('Press E to read the story', 391, 502);
      map.needsUpdate = true;
    };
    scans.forEach((scan, i) => {
      scan.onload = hang;
      scan.src = import.meta.env.BASE_URL + images[i]!.file;
    });
  }
  return new MeshBasicMaterial({ map, toneMapped: false });
}
