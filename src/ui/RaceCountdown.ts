import './styles/hud.css';

export class RaceCountdown {
  private overlay: HTMLElement;

  constructor() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'countdown-overlay';
  }

  show(): Promise<void> {
    const app = document.getElementById('app')!;
    app.appendChild(this.overlay);

    const steps = ['3', '2', '1', 'GO!'];

    return new Promise<void>((resolve) => {
      let i = 0;

      const showNext = () => {
        if (i >= steps.length) {
          this.overlay.remove();
          resolve();
          return;
        }

        this.overlay.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'countdown-text';
        span.textContent = steps[i];
        this.overlay.appendChild(span);

        i++;
        setTimeout(showNext, 1000);
      };

      showNext();
    });
  }
}
