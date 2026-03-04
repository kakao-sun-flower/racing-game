import './styles/hud.css';
import type { RaceState } from '../core/types';

function formatTime(ms: number): string {
  const totalMs = Math.max(0, ms);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const millis = Math.floor(totalMs % 1000);
  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds).padStart(2, '0') +
    '.' +
    String(millis).padStart(3, '0')
  );
}

export class HUD {
  private container: HTMLElement;
  private speedEl: HTMLElement;
  private speedBar: HTMLElement;
  private lapEl: HTMLElement;
  private timerEl: HTMLElement;
  private lapTimeEl: HTMLElement;
  private controlsHint: HTMLElement | null = null;

  constructor() {
    this.container = document.getElementById('hud')!;
    this.container.innerHTML = '';

    // Speed panel (bottom-left)
    const speedPanel = document.createElement('div');
    speedPanel.className = 'hud-speed-panel';

    this.speedBar = document.createElement('div');
    this.speedBar.className = 'hud-speed-bar';
    speedPanel.appendChild(this.speedBar);

    this.speedEl = document.createElement('div');
    this.speedEl.className = 'hud-speed';
    this.speedEl.innerHTML = '0<span class="hud-speed-unit">km/h</span>';
    speedPanel.appendChild(this.speedEl);

    this.container.appendChild(speedPanel);

    // Lap counter (top-left)
    this.lapEl = document.createElement('div');
    this.lapEl.className = 'hud-lap';
    this.lapEl.textContent = 'LAP 1/3';
    this.container.appendChild(this.lapEl);

    // Race timer (top-right)
    const timerWrap = document.createElement('div');
    timerWrap.className = 'hud-timer';

    this.timerEl = document.createElement('div');
    this.timerEl.textContent = '00:00.000';
    timerWrap.appendChild(this.timerEl);

    this.lapTimeEl = document.createElement('div');
    this.lapTimeEl.className = 'hud-lap-time';
    this.lapTimeEl.textContent = '00:00.000';
    timerWrap.appendChild(this.lapTimeEl);

    this.container.appendChild(timerWrap);

    // Controls hint (bottom center, auto-fades after 5s)
    this.controlsHint = document.createElement('div');
    this.controlsHint.className = 'hud-controls-hint';
    this.controlsHint.innerHTML =
      'W/\u2191 Accel &nbsp; S/\u2193 Brake &nbsp; A/\u2190 D/\u2192 Steer &nbsp; SPACE Handbrake &nbsp; R Reset';
    this.container.appendChild(this.controlsHint);

    setTimeout(() => {
      if (this.controlsHint) {
        this.controlsHint.classList.add('fade-out');
        setTimeout(() => {
          this.controlsHint?.remove();
          this.controlsHint = null;
        }, 1000);
      }
    }, 5000);
  }

  update(raceState: RaceState, speed: number): void {
    // Speed
    const kmh = Math.round(Math.abs(speed));
    this.speedEl.innerHTML = `${kmh}<span class="hud-speed-unit">km/h</span>`;

    // Speed gauge bar
    const barWidth = Math.min((kmh / 250) * 200, 200);
    this.speedBar.style.width = barWidth + 'px';
    if (kmh < 80) {
      this.speedBar.style.background = '#00ff88';
    } else if (kmh < 160) {
      this.speedBar.style.background = '#ffaa00';
    } else {
      this.speedBar.style.background = '#ff4444';
    }

    // Lap
    this.lapEl.textContent = `LAP ${raceState.currentLap}/${raceState.totalLaps}`;

    // Race timer
    this.timerEl.textContent = formatTime(raceState.raceTime);

    // Current lap time: raceTime minus sum of completed lap times
    const completedTime = raceState.lapTimes.reduce((a, b) => a + b, 0);
    const currentLapTime = raceState.raceTime - completedTime;
    this.lapTimeEl.textContent = formatTime(currentLapTime);
  }

  show(): void {
    this.container.style.display = '';
  }

  hide(): void {
    this.container.style.display = 'none';
  }
}

export { formatTime };
