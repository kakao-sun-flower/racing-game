export class LoadingScreen {
  private container: HTMLElement;
  private barEl: HTMLElement;
  private textEl: HTMLElement;

  constructor() {
    this.container = document.getElementById('loading-screen')!;
    this.barEl = document.getElementById('loading-bar')!;
    this.textEl = document.getElementById('loading-text')!;
  }

  setProgress(progress: number, message: string): void {
    const pct = Math.min(100, Math.max(0, progress));
    this.barEl.style.width = `${pct}%`;
    this.textEl.textContent = message;
  }

  hide(): void {
    this.container.classList.add('fade-out');
    const onEnd = () => {
      this.container.style.display = 'none';
      this.container.removeEventListener('transitionend', onEnd);
    };
    this.container.addEventListener('transitionend', onEnd);
  }
}
