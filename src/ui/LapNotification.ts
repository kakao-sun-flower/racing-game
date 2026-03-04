import './styles/hud.css';
import { eventBus } from '../core/EventBus';
import { formatTime } from './HUD';

export class LapNotification {
  private unsub: () => void;

  constructor() {
    this.unsub = eventBus.on(
      'race:lap',
      (lap: number, totalLaps: number) => {
        this.showNotification(lap, totalLaps);
      },
    );
  }

  private showNotification(lap: number, totalLaps: number): void {
    const el = document.createElement('div');
    el.className = 'lap-notification';
    el.textContent = `LAP ${lap}/${totalLaps}`;

    document.getElementById('hud')!.appendChild(el);

    // Remove after animation completes (~2s)
    setTimeout(() => {
      el.remove();
    }, 2200);
  }

  destroy(): void {
    this.unsub();
  }
}
