import type { SplinePoint, CheckpointData } from '../core/types';

export class Minimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private container: HTMLElement;
  private scaledSpline: { x: number; y: number }[] = [];
  private scaledCheckpoints: { x: number; y: number }[] = [];

  // Map world coordinates (-100..100) into canvas (0..150)
  private readonly SIZE = 150;
  private readonly PADDING = 10;

  constructor(spline: SplinePoint[], checkpoints: CheckpointData[]) {
    this.container = document.createElement('div');
    this.container.className = 'minimap';

    this.canvas = document.createElement('canvas');
    this.canvas.width = this.SIZE;
    this.canvas.height = this.SIZE;
    this.container.appendChild(this.canvas);

    this.ctx = this.canvas.getContext('2d')!;

    // Pre-compute scaled spline points (X → canvas X, Z → canvas Y)
    const usable = this.SIZE - this.PADDING * 2;
    this.scaledSpline = spline.map((p) => ({
      x: ((p.position[0] + 100) / 200) * usable + this.PADDING,
      y: ((p.position[2] + 100) / 200) * usable + this.PADDING,
    }));

    this.scaledCheckpoints = checkpoints.map((cp) => ({
      x: ((cp.position[0] + 100) / 200) * usable + this.PADDING,
      y: ((cp.position[2] + 100) / 200) * usable + this.PADDING,
    }));

    document.getElementById('hud')!.appendChild(this.container);
  }

  update(vehicleX: number, vehicleZ: number): void {
    const ctx = this.ctx;
    const size = this.SIZE;

    ctx.clearRect(0, 0, size, size);

    // Draw track outline
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    const sp = this.scaledSpline;
    if (sp.length > 0) {
      ctx.moveTo(sp[0].x, sp[0].y);
      for (let i = 1; i < sp.length; i++) {
        ctx.lineTo(sp[i].x, sp[i].y);
      }
      ctx.closePath();
    }
    ctx.stroke();

    // Draw checkpoints as green dots
    ctx.fillStyle = '#00ff88';
    for (const cp of this.scaledCheckpoints) {
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw vehicle position as red dot
    const usable = size - this.PADDING * 2;
    const vx = ((vehicleX + 100) / 200) * usable + this.PADDING;
    const vy = ((vehicleZ + 100) / 200) * usable + this.PADDING;
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(vx, vy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  destroy(): void {
    this.container.remove();
  }
}
