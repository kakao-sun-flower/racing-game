export class EngineSound {
  private ctx: AudioContext;
  private oscillator1!: OscillatorNode;
  private oscillator2!: OscillatorNode;
  private gainNode!: GainNode;
  private filter!: BiquadFilterNode;
  private started = false;

  // Skid sound nodes
  private skidGain!: GainNode;
  private skidSource: AudioBufferSourceNode | null = null;
  private skidBuffer!: AudioBuffer;
  private skidFilter!: BiquadFilterNode;
  private skidActive = false;

  constructor() {
    this.ctx = new AudioContext();
    this.setupEngine();
    this.setupSkid();
  }

  private setupEngine(): void {
    // Low-pass filter to soften the harsh sawtooth
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 800;

    // Master gain
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0;

    // Primary engine tone (sawtooth)
    this.oscillator1 = this.ctx.createOscillator();
    this.oscillator1.type = 'sawtooth';
    this.oscillator1.frequency.value = 30;

    // Harmonic (sawtooth, octave up)
    this.oscillator2 = this.ctx.createOscillator();
    this.oscillator2.type = 'sawtooth';
    this.oscillator2.frequency.value = 60;

    // Harmonic is quieter
    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.4;

    // Routing: oscillators -> filter -> gain -> destination
    this.oscillator1.connect(this.filter);
    this.oscillator2.connect(harmonicGain);
    harmonicGain.connect(this.filter);
    this.filter.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);
  }

  private setupSkid(): void {
    // Generate white noise buffer (1 second)
    const sampleRate = this.ctx.sampleRate;
    this.skidBuffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const data = this.skidBuffer.getChannelData(0);
    for (let i = 0; i < sampleRate; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Bandpass filter for tire screech character
    this.skidFilter = this.ctx.createBiquadFilter();
    this.skidFilter.type = 'bandpass';
    this.skidFilter.frequency.value = 2000;
    this.skidFilter.Q.value = 1.5;

    // Skid gain (low volume)
    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.value = 0;

    this.skidFilter.connect(this.skidGain);
    this.skidGain.connect(this.ctx.destination);
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    this.ctx.resume().then(() => {
      this.oscillator1.start();
      this.oscillator2.start();
      this.gainNode.gain.setValueAtTime(0.08, this.ctx.currentTime);
    });
  }

  update(speed: number, accelerating: boolean, handbrake = false): void {
    if (!this.started) return;

    const now = this.ctx.currentTime;

    // Engine frequency: 30 Hz at rest -> 110 Hz at 200 km/h
    const baseFreq = 30 + (Math.min(speed, 200) / 200) * 80;
    this.oscillator1.frequency.setTargetAtTime(baseFreq, now, 0.1);
    this.oscillator2.frequency.setTargetAtTime(baseFreq * 2, now, 0.1);

    // Volume: louder when accelerating
    const targetGain = accelerating ? 0.12 : 0.06;
    // Further reduce if nearly stopped
    const speedFactor = Math.min(speed / 10, 1);
    const finalGain = 0.04 + (targetGain - 0.04) * speedFactor;
    this.gainNode.gain.setTargetAtTime(finalGain, now, 0.1);

    // Filter opens with speed for more aggressive tone
    const cutoff = 600 + (Math.min(speed, 200) / 200) * 600;
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.1);

    // Skid sound
    this.updateSkid(handbrake && speed > 5, now);
  }

  private updateSkid(shouldSkid: boolean, now: number): void {
    if (shouldSkid && !this.skidActive) {
      // Start skid noise
      this.skidActive = true;
      this.skidSource = this.ctx.createBufferSource();
      this.skidSource.buffer = this.skidBuffer;
      this.skidSource.loop = true;
      this.skidSource.connect(this.skidFilter);
      this.skidSource.start();
      this.skidGain.gain.setTargetAtTime(0.05, now, 0.05);
    } else if (!shouldSkid && this.skidActive) {
      // Stop skid noise
      this.skidActive = false;
      this.skidGain.gain.setTargetAtTime(0, now, 0.05);
      const source = this.skidSource;
      if (source) {
        setTimeout(() => {
          try { source.stop(); } catch { /* already stopped */ }
        }, 100);
        this.skidSource = null;
      }
    }
  }

  stop(): void {
    if (!this.started) return;
    this.started = false;

    try {
      this.oscillator1.stop();
      this.oscillator2.stop();
    } catch { /* already stopped */ }

    if (this.skidSource) {
      try { this.skidSource.stop(); } catch { /* already stopped */ }
      this.skidSource = null;
    }

    this.ctx.close();
  }
}
