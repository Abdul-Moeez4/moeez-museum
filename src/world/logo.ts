import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';

/** The museum's mark: an M under an arch, with a keyhole, in a gold ring. */
export function logoMaterial(): MeshBasicMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#14213d';
  c.beginPath();
  c.arc(256, 256, 250, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#b89b5e';
  c.lineWidth = 16;
  c.beginPath();
  c.arc(256, 256, 232, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(116, 380);
  c.lineTo(116, 232);
  c.arc(256, 232, 140, Math.PI, 0);
  c.lineTo(396, 380);
  c.stroke();
  c.strokeStyle = '#f2eadb';
  c.lineWidth = 34;
  c.lineJoin = 'miter';
  c.beginPath();
  c.moveTo(168, 380);
  c.lineTo(168, 214);
  c.lineTo(256, 304);
  c.lineTo(344, 214);
  c.lineTo(344, 380);
  c.stroke();
  c.fillStyle = '#48c6d9';
  c.beginPath();
  c.arc(256, 164, 24, 0, Math.PI * 2);
  c.moveTo(244, 176);
  c.lineTo(268, 176);
  c.lineTo(276, 224);
  c.lineTo(236, 224);
  c.fill();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return new MeshBasicMaterial({ map, transparent: true });
}
