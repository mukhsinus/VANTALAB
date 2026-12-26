/** A free place in the disc: dark glass, a thin frame and a plus. The gas shines through it. */
export function drawEmpty(words: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const x = c.getContext('2d')!;
  // Upright when it passes in front of the camera, as every tile of the visitor.
  x.translate(512, 320);
  x.rotate(Math.PI);
  x.fillStyle = 'rgb(6 8 12 / 0.72)';
  x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgb(255 255 255 / 0.9)';
  x.lineWidth = 5;
  x.setLineDash([26, 15]);
  x.beginPath();
  x.roundRect(26, 24, 460, 272, 22);
  x.stroke();
  x.setLineDash([]);
  x.lineWidth = 11;
  x.lineCap = 'round';
  x.strokeStyle = '#fff';
  x.beginPath();
  x.moveTo(256, 78);
  x.lineTo(256, 170);
  x.moveTo(210, 124);
  x.lineTo(302, 124);
  x.stroke();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = '700 46px sans-serif';
  x.font = '620 semi-expanded 46px Flex, sans-serif';
  x.fillText(words, 256, 246, 420);
  return c;
}
