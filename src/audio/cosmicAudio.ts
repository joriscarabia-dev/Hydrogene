/**
 * Musique d'ambiance générative pour l'exploration des échelles cosmiques.
 * Utilise l'Web Audio API pour créer un paysage sonore évolutif sans fichier audio externe.
 * Le style musical change selon l'échelle explorée (subatomique → cosmologique).
 */

export type AudioMood =
  | 'subatomique'
  | 'atomique'
  | 'microscopique'
  | 'humain'
  | 'terrestre'
  | 'stellaire'
  | 'galactique'
  | 'cosmologique';

interface MoodConfig {
  baseFreq: number; // fréquence fondamentale (Hz)
  scale: number[]; // intervalles en demi-tons
  filterFreq: number; // fréquence de coupure du filtre passe-bas
  lfoRate: number; // vitesse du LFO (Hz)
  lfoDepth: number; // profondeur de modulation du filtre
  padDetune: number; // désaccord des oscillateurs pad (cents)
  rhythmRate: number; // vitesse des impulsions rythmiques (Hz), 0 = pas de rythme
}

const MOOD_CONFIGS: Record<AudioMood, MoodConfig> = {
  subatomique: {
    baseFreq: 55, // La grave
    scale: [0, 1, 5, 7, 8], // gamme très dissonante, quantique
    filterFreq: 200,
    lfoRate: 8,
    lfoDepth: 150,
    padDetune: 30,
    rhythmRate: 12,
  },
  atomique: {
    baseFreq: 65.4, // Do grave
    scale: [0, 3, 5, 7, 10], // gamme mineure pentatonique
    filterFreq: 400,
    lfoRate: 4,
    lfoDepth: 200,
    padDetune: 20,
    rhythmRate: 6,
  },
  microscopique: {
    baseFreq: 98, // Sol
    scale: [0, 2, 5, 7, 9], // gamme majeure pentatonique
    filterFreq: 800,
    lfoRate: 2,
    lfoDepth: 300,
    padDetune: 15,
    rhythmRate: 3,
  },
  humain: {
    baseFreq: 130.8, // Do
    scale: [0, 2, 4, 7, 9], // gamme majeure
    filterFreq: 1200,
    lfoRate: 0.5,
    lfoDepth: 400,
    padDetune: 10,
    rhythmRate: 1,
  },
  terrestre: {
    baseFreq: 164.8, // Mi
    scale: [0, 2, 4, 7, 9],
    filterFreq: 1500,
    lfoRate: 0.3,
    lfoDepth: 500,
    padDetune: 8,
    rhythmRate: 0.5,
  },
  stellaire: {
    baseFreq: 110, // La
    scale: [0, 3, 7, 10, 14], // gamme mineure étendue, épique
    filterFreq: 2000,
    lfoRate: 0.2,
    lfoDepth: 600,
    padDetune: 12,
    rhythmRate: 0.25,
  },
  galactique: {
    baseFreq: 82.4, // Mi grave
    scale: [0, 5, 7, 12, 17], // accords ouverts, vaste
    filterFreq: 2500,
    lfoRate: 0.1,
    lfoDepth: 800,
    padDetune: 15,
    rhythmRate: 0.1,
  },
  cosmologique: {
    baseFreq: 43.65, // Fa très grave
    scale: [0, 7, 12, 19, 24], // accords très ouverts, cosmique
    filterFreq: 3000,
    lfoRate: 0.05,
    lfoDepth: 1000,
    padDetune: 20,
    rhythmRate: 0,
  },
};

export class CosmicAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOscillators: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private rhythmInterval: number | null = null;
  private currentMood: AudioMood = 'humain';
  private isPlaying = false;
  private volume = 0.3;

  get playing(): boolean {
    return this.isPlaying;
  }

  async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  async start(): Promise<void> {
    if (this.isPlaying) return;

    this.ctx = new AudioContext();
    await this.ctx.resume();

    // Chaîne audio : oscillateurs → filtre → master gain → destination
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 800;
    this.filter.Q.value = 2;
    this.filter.connect(this.masterGain);

    // LFO pour moduler le filtre (effet de "respiration")
    this.lfo = this.ctx.createOscillator();
    this.lfo.frequency.value = 0.5;
    this.lfoGain = this.ctx.createGain();
    this.lfoGain.gain.value = 300;
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);
    this.lfo.start();

    this.buildPad(this.currentMood);

    // Fondu d'entrée
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(
      this.volume,
      this.ctx.currentTime + 3
    );

    this.isPlaying = true;
    this.startRhythm();
  }

  stop(): void {
    if (!this.ctx || !this.masterGain) return;

    // Fondu de sortie
    this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);

    setTimeout(() => {
      this.padOscillators.forEach((osc) => {
        try { osc.stop(); } catch { /* déjà arrêté */ }
      });
      if (this.lfo) { try { this.lfo.stop(); } catch { /* déjà arrêté */ } }
      if (this.rhythmInterval) clearInterval(this.rhythmInterval);
      if (this.ctx) this.ctx.close();
      this.ctx = null;
      this.padOscillators = [];
      this.padGains = [];
      this.isPlaying = false;
    }, 1600);
  }

  setMood(mood: AudioMood): void {
    if (mood === this.currentMood) return;
    this.currentMood = mood;
    if (this.isPlaying) {
      this.transitionToMood(mood);
    }
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && this.isPlaying) {
      this.masterGain.gain.linearRampToValueAtTime(
        this.volume,
        this.ctx.currentTime + 0.3
      );
    }
  }

  private buildPad(mood: AudioMood): void {
    if (!this.ctx || !this.filter) return;
    const config = MOOD_CONFIGS[mood];

    // Nettoyer les anciens oscillateurs
    this.padOscillators.forEach((osc) => {
      try { osc.stop(); } catch { /* déjà arrêté */ }
    });
    this.padOscillators = [];
    this.padGains = [];

    // Créer 4 oscillateurs désaccordés pour un pad riche
    const intervals = [0, config.scale[2] || 7, config.scale[3] || 12, 12];
    intervals.forEach((interval, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const freq = config.baseFreq * Math.pow(2, interval / 12);
      osc.frequency.value = freq;
      osc.detune.value = (i - 1.5) * config.padDetune;

      gain.gain.value = 0.08 / (i + 1);

      osc.connect(gain);
      gain.connect(this.filter!);
      osc.start();

      this.padOscillators.push(osc);
      this.padGains.push(gain);
    });

    // Mettre à jour le filtre et le LFO
    this.filter.frequency.setTargetAtTime(
      config.filterFreq,
      this.ctx.currentTime,
      2
    );
    if (this.lfo) {
      this.lfo.frequency.setTargetAtTime(config.lfoRate, this.ctx.currentTime, 2);
    }
    if (this.lfoGain) {
      this.lfoGain.gain.setTargetAtTime(config.lfoDepth, this.ctx.currentTime, 2);
    }
  }

  private transitionToMood(mood: AudioMood): void {
    if (!this.ctx || !this.filter) return;
    const config = MOOD_CONFIGS[mood];
    const now = this.ctx.currentTime;

    // Transition en fondu croisé sur 4 secondes
    this.padGains.forEach((gain) => {
      gain.gain.setTargetAtTime(0, now, 1.5);
    });

    setTimeout(() => {
      this.buildPad(mood);
      this.padGains.forEach((gain) => {
        const target = gain.gain.value;
        gain.gain.setValueAtTime(0, this.ctx!.currentTime);
        gain.gain.linearRampToValueAtTime(target, this.ctx!.currentTime + 3);
      });
    }, 3000);

    this.filter.frequency.setTargetAtTime(config.filterFreq, now, 3);
    if (this.lfo) {
      this.lfo.frequency.setTargetAtTime(config.lfoRate, now, 3);
    }
    if (this.lfoGain) {
      this.lfoGain.gain.setTargetAtTime(config.lfoDepth, now, 3);
    }

    this.startRhythm();
  }

  private startRhythm(): void {
    if (this.rhythmInterval) {
      clearInterval(this.rhythmInterval);
      this.rhythmInterval = null;
    }

    const config = MOOD_CONFIGS[this.currentMood];
    if (config.rhythmRate <= 0 || !this.ctx || !this.filter) return;

    const intervalMs = 1000 / config.rhythmRate;
    this.rhythmInterval = window.setInterval(() => {
      this.playPulse();
    }, intervalMs);
  }

  private playPulse(): void {
    if (!this.ctx || !this.filter || !this.isPlaying) return;
    const config = MOOD_CONFIGS[this.currentMood];
    const now = this.ctx.currentTime;

    // Impulsion courte : une note de la gamme jouée brièvement
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const noteIndex = Math.floor(Math.random() * config.scale.length);
    const interval = config.scale[noteIndex];
    osc.frequency.value = config.baseFreq * 4 * Math.pow(2, interval / 12);
    osc.type = 'sine';

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(now);
    osc.stop(now + 1);
  }
}
