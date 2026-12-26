import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';

export type Icon = 'arch' | 'code' | 'briefcase' | 'pen' | 'medal' | 'flask' | 'info' | 'exit';

/** Each room has its own colour and icon, so signs can be told apart from a distance. */
export const ROOM_SIGNS: Record<string, { colour: string; icon: Icon }> = {
  Reception: { colour: '#ffd166', icon: 'arch' },
  Projects: { colour: '#3ee6ff', icon: 'code' },
  Experience: { colour: '#ffa040', icon: 'briefcase' },
  Writing: { colour: '#ff5fc8', icon: 'pen' },
  Certificates: { colour: '#7dff8a', icon: 'medal' },
  'Technical Lab': { colour: '#b28cff', icon: 'flask' },
  Exit: { colour: '#ff6b6b', icon: 'exit' },
};

/** Icon outlines on a 100 x 100 grid, as polylines. */
const ICONS: Record<Icon, number[][]> = {
  arch: [
    [15, 90, 15, 45, 25, 25, 50, 12, 75, 25, 85, 45, 85, 90],
    [35, 90, 35, 55, 50, 42, 65, 55, 65, 90],
  ],
  code: [
    [30, 25, 8, 50, 30, 75],
    [70, 25, 92, 50, 70, 75],
    [60, 15, 40, 85],
  ],
  briefcase: [
    [10, 32, 90, 32, 90, 82, 10, 82, 10, 32],
    [35, 32, 35, 18, 65, 18, 65, 32],
    [10, 55, 90, 55],
  ],
  pen: [
    [15, 85, 22, 62, 68, 16, 84, 32, 38, 78, 15, 85],
    [58, 26, 74, 42],
  ],
  medal: [
    [50, 10, 72, 20, 80, 40, 72, 60, 50, 70, 28, 60, 20, 40, 28, 20, 50, 10],
    [32, 63, 25, 92, 42, 82, 50, 70],
    [68, 63, 75, 92, 58, 82, 50, 70],
  ],
  flask: [
    [38, 12, 62, 12],
    [42, 12, 42, 42, 18, 82, 25, 90, 75, 90, 82, 82, 58, 42, 58, 12],
    [30, 65, 70, 65],
  ],
  info: [
    [50, 45, 50, 78],
    [50, 24, 50, 27],
    [50, 6, 82, 18, 94, 50, 82, 82, 50, 94, 18, 82, 6, 50, 18, 18, 50, 6],
  ],
  exit: [
    [45, 12, 12, 12, 12, 88, 45, 88],
    [35, 50, 90, 50],
    [72, 30, 92, 50, 72, 70],
  ],
};

interface NeonOptions {
  lines: string[];
  width: number;
  height: number;
  colour: string;
  accent?: string;
  icon?: Icon;
}

/** A dark backboard with glowing tube lettering. Unlit, so it shines at night too. */
export function neonSign(options: NeonOptions): MeshBasicMaterial {
  const { lines, width, height, colour, accent = colour, icon } = options;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round((1024 * height) / width);
  const c = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const unit = h / 100;
  c.fillStyle = 'rgba(12, 14, 30, 0.94)';
  c.beginPath();
  c.roundRect(0, 0, w, h, h * 0.18);
  c.fill();
  c.lineJoin = c.lineCap = 'round';

  /** Draws twice with a wide halo, then a pale core, like a lit glass tube. */
  const glowing = (tint: string, blur: number, draw: () => void, core: () => void) => {
    c.shadowColor = tint;
    c.strokeStyle = c.fillStyle = tint;
    c.shadowBlur = blur;
    draw();
    c.shadowBlur = blur / 2;
    draw();
    c.shadowBlur = 0;
    c.strokeStyle = c.fillStyle = 'rgba(255, 255, 255, 0.75)';
    core();
  };

  const border = (lineWidth: number) => () => {
    c.lineWidth = lineWidth;
    c.beginPath();
    c.roundRect(unit * 7, unit * 7, w - unit * 14, h - unit * 14, h * 0.13);
    c.stroke();
  };
  glowing(accent, unit * 9, border(unit * 2.6), border(unit * 0.8));

  let left = unit * 16;
  if (icon) {
    const size = Math.min(h * 0.62, w * 0.18);
    const trace = (lineWidth: number) => () => {
      c.lineWidth = lineWidth;
      for (const line of ICONS[icon]) {
        c.beginPath();
        for (let i = 0; i < line.length; i += 2) {
          c.lineTo(left + (line[i]! * size) / 100, (h - size) / 2 + (line[i + 1]! * size) / 100);
        }
        c.stroke();
      }
    };
    glowing(colour, unit * 9, trace(size * 0.07), trace(size * 0.022));
    left += size + unit * 8;
  }

  const space = w - left - unit * 16;
  const rows = lines.length === 1 ? [1] : [0.66, 0.34];
  let top = h * 0.11;
  lines.forEach((line, i) => {
    const row = h * 0.78 * rows[i]!;
    let size = row * 0.72;
    const font = () => `bold ${size}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
    c.font = font();
    size *= Math.min(1, space / c.measureText(line).width);
    c.font = font();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const x = left + space / 2;
    const y = top + row / 2;
    const fill = () => c.fillText(line, x, y);
    const tube = () => {
      c.lineWidth = Math.max(1, size * 0.018);
      c.strokeText(line, x, y);
    };
    glowing(i === 0 ? colour : accent, size * 0.22, fill, tube);
    top += row;
  });

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return new MeshBasicMaterial({ map, transparent: true, toneMapped: false });
}
