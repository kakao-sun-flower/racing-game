import './styles/hud.css';
import type { RaceState } from '../core/types';
import { eventBus } from '../core/EventBus';
import { formatTime } from './HUD';

export class RaceResultScreen {
  private overlay: HTMLElement | null = null;

  show(raceState: RaceState): void {
    this.remove();

    this.overlay = document.createElement('div');
    this.overlay.className = 'result-overlay';

    const panel = document.createElement('div');
    panel.className = 'result-panel';

    // Title
    const title = document.createElement('div');
    title.className = 'result-title';
    title.textContent = 'RACE COMPLETE';
    panel.appendChild(title);

    // Total time
    const totalTime = document.createElement('div');
    totalTime.className = 'result-total-time';
    totalTime.textContent = formatTime(raceState.raceTime);
    panel.appendChild(totalTime);

    // Best lap
    const bestLap = document.createElement('div');
    bestLap.className = 'result-best-lap';
    bestLap.textContent = `Best Lap: ${formatTime(raceState.bestLap)}`;
    panel.appendChild(bestLap);

    // Lap times list
    const list = document.createElement('ul');
    list.className = 'result-lap-list';
    raceState.lapTimes.forEach((time, idx) => {
      const li = document.createElement('li');
      if (time === raceState.bestLap) {
        li.className = 'best';
      }
      const label = document.createElement('span');
      label.textContent = `Lap ${idx + 1}`;
      const value = document.createElement('span');
      value.textContent = formatTime(time);
      li.appendChild(label);
      li.appendChild(value);
      list.appendChild(li);
    });
    panel.appendChild(list);

    // Restart button
    const btn = document.createElement('button');
    btn.className = 'result-restart-btn';
    btn.textContent = 'RETRY';
    btn.addEventListener('click', () => {
      this.remove();
      eventBus.emit('scene:restart', 'race');
    });
    panel.appendChild(btn);

    this.overlay.appendChild(panel);
    document.getElementById('app')!.appendChild(this.overlay);
  }

  hide(): void {
    this.remove();
  }

  private remove(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
}
