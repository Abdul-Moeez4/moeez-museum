import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/** Textures drawn in code, so the project carries no third-party image licences yet. */
function canvasTexture(
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function random(seed: number): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function speckle(c: CanvasRenderingContext2D, rand: () => number, count: number, alpha: number) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    c.fillRect(rand() * c.canvas.width, rand() * c.canvas.height, 2, 2);
  }
}

function tiled(texture: CanvasTexture, metresPerTile: number): CanvasTexture {
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / metresPerTile, 1 / metresPerTile);
  return texture;
}

export function woodFloor(): CanvasTexture {
  const rand = random(7);
  return tiled(
    canvasTexture(512, 512, (c) => {
      for (let plank = 0; plank < 8; plank++) {
        for (let start = -rand() * 300; start < 512;) {
          const length = 180 + rand() * 220;
          c.fillStyle = `hsl(28, ${34 + rand() * 10}%, ${36 + rand() * 12}%)`;
          c.fillRect(plank * 64, start, 64, length);
          c.fillStyle = 'rgba(40,22,10,0.5)';
          c.fillRect(plank * 64, start, 64, 2);
          start += length;
        }
        c.fillRect(plank * 64, 0, 2, 512);
        for (let grain = 0; grain < 14; grain++) {
          c.fillStyle = 'rgba(60,32,14,0.14)';
          c.fillRect(plank * 64 + rand() * 62, rand() * 512, 1, 60 + rand() * 180);
        }
      }
    }),
    2.4,
  );
}

export function stoneTiles(base: string, seed = 3): CanvasTexture {
  const rand = random(seed);
  return tiled(
    canvasTexture(512, 512, (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = `rgba(120,100,70,${rand() * 0.05})`;
        c.beginPath();
        c.ellipse(rand() * 512, rand() * 512, 20 + rand() * 80, 8 + rand() * 30, rand() * 3, 0, 7);
        c.fill();
      }
      speckle(c, rand, 2500, 0.07);
      c.fillStyle = 'rgba(70,60,45,0.35)';
      for (const at of [0, 256]) {
        c.fillRect(at, 0, 2, 512);
        c.fillRect(0, at, 512, 2);
      }
    }),
    2.4,
  );
}

export function grass(): CanvasTexture {
  const rand = random(11);
  return tiled(
    canvasTexture(256, 256, (c) => {
      c.fillStyle = '#56693f';
      c.fillRect(0, 0, 256, 256);
      speckle(c, rand, 5000, 0.12);
    }),
    3,
  );
}

export function contactShadow(): CanvasTexture {
  return canvasTexture(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 10, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(0,0,0,0.55)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
  });
}

export function sign(
  lines: string[],
  width: number,
  height: number,
  { background = '#14213d', colour = '#f2eadb', accent = '#b89b5e' } = {},
): CanvasTexture {
  const scale = 1024 / width;
  return canvasTexture(1024, Math.round(height * scale), (c) => {
    const { width: w, height: h } = c.canvas;
    c.fillStyle = background;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = accent;
    c.lineWidth = 6;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const row = (h - 40) / lines.length;
    lines.forEach((line, i) => {
      c.fillStyle = i === 0 ? colour : accent;
      let size = row * (i === 0 ? 0.62 : 0.42);
      c.font = `${size}px Georgia, serif`;
      size *= Math.min(1, (w - 80) / c.measureText(line).width);
      c.font = `${size}px Georgia, serif`;
      c.fillText(line, w / 2, 20 + row * (i + 0.5));
    });
  });
}
