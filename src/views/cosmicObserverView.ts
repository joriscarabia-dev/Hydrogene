import { SCENES, type SceneDef } from './observerScenes';
import { formatSize, formatLightTime } from '../data/scales';
import { CosmicAudio, type AudioMood } from '../audio/cosmicAudio';

const MIN_LOG = -35;
const MAX_LOG = 27;

const SCENE_MOODS: AudioMood[] = [
  'subatomique',
  'atomique',
  'microscopique',
  'humain',
  'terrestre',
  'stellaire',
  'galactique',
  'cosmologique',
];

export class CosmicObserverView {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private infoPanel: HTMLElement;
  private slider: HTMLInputElement;
  private logPosition: number;
  private targetLogPosition: number;
  private animationId: number | null = null;
  private audio: CosmicAudio;
  private autoTour = false;
  private autoTourDirection = 1;
  private time = 0;
  private currentSceneIndex = -1;

  constructor(container: HTMLElement) {
    this.container = container;
    this.logPosition = 0; // Commencer à l'échelle humaine
    this.targetLogPosition = 0;
    this.audio = new CosmicAudio();

    this.container.innerHTML = `
      <div class="observer-view">
        <div class="observer-header">
          <h2>🌌 Cosmic Observer</h2>
          <p>Vous êtes l'observateur. Explorez l'Univers depuis chaque échelle — de la mousse quantique au fond diffus cosmologique.</p>
        </div>
        <div class="observer-toolbar">
          <button class="toolbar-btn" data-action="audio" title="Musique d'ambiance">
            <span class="toolbar-icon">🔇</span>
            <span class="toolbar-label">Son</span>
          </button>
          <button class="toolbar-btn" data-action="autotour" title="Voyage automatique">
            <span class="toolbar-icon">▶</span>
            <span class="toolbar-label">Voyage auto</span>
          </button>
          <div class="toolbar-spacer"></div>
          <div class="observer-scale-display">
            <span class="scale-size">—</span>
            <span class="scale-light">💡 —</span>
          </div>
        </div>
        <div class="observer-canvas-wrapper">
          <canvas class="observer-canvas"></canvas>
          <div class="observer-scene-label">
            <span class="scene-name">—</span>
            <span class="scene-note">—</span>
          </div>
        </div>
        <div class="observer-controls">
          <button class="scale-btn" data-action="zoom-out" title="Dézoomer (voir plus grand)">−</button>
          <input type="range" class="observer-slider"
            min="${MIN_LOG}" max="${MAX_LOG}" step="0.01"
            value="${this.logPosition}" />
          <button class="scale-btn" data-action="zoom-in" title="Zoomer (voir plus petit)">+</button>
        </div>
        <div class="observer-scale-labels">
          <span>10⁻³⁵</span>
          <span>10⁻²⁵</span>
          <span>10⁻¹⁵</span>
          <span>10⁻⁵</span>
          <span>1 m</span>
          <span>10⁵</span>
          <span>10¹⁵</span>
          <span>10²⁵</span>
        </div>
        <div class="observer-info-panel">
          <div class="info-placeholder">Faites glisser le curseur ou lancez le voyage automatique pour explorer</div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('.observer-canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.infoPanel = this.container.querySelector('.observer-info-panel')!;
    this.slider = this.container.querySelector('.observer-slider')!;

    this.bindEvents();
    this.resize();
    this.animate();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    this.slider.addEventListener('input', () => {
      this.targetLogPosition = parseFloat(this.slider.value);
      this.autoTour = false;
      this.updateAutoTourButton();
      this.updateInfoPanel();
    });

    this.container.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = (btn as HTMLElement).dataset.action;
        const step = 2;
        this.autoTour = false;
        this.updateAutoTourButton();
        if (action === 'zoom-in') {
          this.targetLogPosition = Math.max(MIN_LOG, this.targetLogPosition - step);
        } else {
          this.targetLogPosition = Math.min(MAX_LOG, this.targetLogPosition + step);
        }
        this.slider.value = String(this.targetLogPosition);
        this.updateInfoPanel();
      });
    });

    // Audio
    const audioBtn = this.container.querySelector('[data-action="audio"]')!;
    audioBtn.addEventListener('click', async () => {
      const playing = await this.audio.toggle();
      const icon = audioBtn.querySelector('.toolbar-icon')!;
      const label = audioBtn.querySelector('.toolbar-label')!;
      icon.textContent = playing ? '🔊' : '🔇';
      label.textContent = playing ? 'Son on' : 'Son';
      audioBtn.classList.toggle('active', playing);
    });

    // Auto-tour
    const tourBtn = this.container.querySelector('[data-action="autotour"]')!;
    tourBtn.addEventListener('click', () => {
      this.autoTour = !this.autoTour;
      if (this.autoTour && this.targetLogPosition >= MAX_LOG - 1) {
        this.targetLogPosition = MIN_LOG;
        this.autoTourDirection = 1;
      }
      if (this.autoTour && this.targetLogPosition <= MIN_LOG + 1) {
        this.autoTourDirection = 1;
      }
      this.updateAutoTourButton();
    });

    // Scroll sur le canvas pour zoomer
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.autoTour = false;
      this.updateAutoTourButton();
      const delta = e.deltaY > 0 ? 0.5 : -0.5;
      this.targetLogPosition = Math.max(MIN_LOG, Math.min(MAX_LOG, this.targetLogPosition + delta));
      this.slider.value = String(this.targetLogPosition);
      this.updateInfoPanel();
    }, { passive: false });
  }

  private updateAutoTourButton(): void {
    const tourBtn = this.container.querySelector('[data-action="autotour"]')!;
    const icon = tourBtn.querySelector('.toolbar-icon')!;
    const label = tourBtn.querySelector('.toolbar-label')!;
    icon.textContent = this.autoTour ? '⏸' : '▶';
    label.textContent = this.autoTour ? 'Pause' : 'Voyage auto';
    tourBtn.classList.toggle('active', this.autoTour);
  }

  private resize(): void {
    const wrapper = this.canvas.parentElement!;
    const rect = wrapper.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private getSceneAt(logPos: number): { scene: SceneDef; index: number; progress: number } {
    for (let i = 0; i < SCENES.length; i++) {
      const scene = SCENES[i];
      if (logPos >= scene.logMin && logPos < scene.logMax) {
        const progress = (logPos - scene.logMin) / (scene.logMax - scene.logMin);
        return { scene, index: i, progress };
      }
    }
    // Dernier scène si on dépasse
    const last = SCENES.length - 1;
    return { scene: SCENES[last], index: last, progress: 1 };
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    this.time += 0.016;

    // Auto-tour
    if (this.autoTour) {
      this.targetLogPosition += 0.01 * this.autoTourDirection;
      if (this.targetLogPosition >= MAX_LOG) {
        this.targetLogPosition = MAX_LOG;
        this.autoTourDirection = -1;
      }
      if (this.targetLogPosition <= MIN_LOG) {
        this.targetLogPosition = MIN_LOG;
        this.autoTourDirection = 1;
      }
      this.slider.value = String(this.targetLogPosition);
      this.updateInfoPanel();
    }

    // Interpolation fluide
    const diff = this.targetLogPosition - this.logPosition;
    if (Math.abs(diff) > 0.001) {
      this.logPosition += diff * 0.06;
    } else {
      this.logPosition = this.targetLogPosition;
    }

    this.draw();
    this.updateScaleDisplay();
  }

  private updateScaleDisplay(): void {
    const sizeEl = this.container.querySelector('.scale-size');
    const lightEl = this.container.querySelector('.scale-light');
    if (sizeEl) sizeEl.textContent = formatSize(Math.pow(10, this.logPosition));
    if (lightEl) lightEl.textContent = `💡 ${formatLightTime(Math.pow(10, this.logPosition))}`;
  }

  private draw(): void {
    const { scene, index, progress } = this.getSceneAt(this.logPosition);
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    // Changement de scène : mettre à jour le label et l'audio
    if (index !== this.currentSceneIndex) {
      this.currentSceneIndex = index;
      this.updateSceneLabel(scene);
      this.audio.setMood(SCENE_MOODS[index] || 'humain');
      this.updateInfoPanel();
    }

    // Rendu de la scène courante
    const sc = {
      ctx: this.ctx,
      width,
      height,
      progress,
      time: this.time,
      zoom: 1,
    };

    // Si on est proche de la frontière avec la scène suivante, faire un cross-fade
    const nextScene = SCENES[index + 1];
    if (nextScene && progress > 0.85) {
      const fadeProgress = (progress - 0.85) / 0.15;

      // dessiner la scène courante avec opacité réduite
      this.ctx.globalAlpha = 1 - fadeProgress * 0.7;
      scene.render(sc);

      // dessiner la scène suivante en fondu
      this.ctx.globalAlpha = fadeProgress * 0.7;
      const nextProgress = 0;
      nextScene.render({ ...sc, progress: nextProgress });
      this.ctx.globalAlpha = 1;
    } else {
      scene.render(sc);
    }

    // Vignette (assombrissement des bords pour l'immersion)
    const vignette = this.ctx.createRadialGradient(
      width / 2, height / 2, Math.min(width, height) * 0.3,
      width / 2, height / 2, Math.max(width, height) * 0.7
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
    this.ctx.fillStyle = vignette;
    this.ctx.fillRect(0, 0, width, height);
  }

  private updateSceneLabel(scene: SceneDef): void {
    const nameEl = this.container.querySelector('.scene-name');
    const noteEl = this.container.querySelector('.scene-note');
    if (nameEl) nameEl.textContent = scene.name;
    if (noteEl) noteEl.textContent = scene.description;
  }

  private updateInfoPanel(): void {
    const { scene, progress } = this.getSceneAt(this.logPosition);
    const size = Math.pow(10, this.logPosition);

    this.infoPanel.innerHTML = `
      <div class="observer-info-card">
        <div class="observer-info-header">
          <h3>${scene.name}</h3>
          <span class="observer-info-scale">${formatSize(size)} · 💡 ${formatLightTime(size)}</span>
        </div>
        <p class="observer-note">${scene.observerNote}</p>
        <div class="observer-progress-bar">
          <div class="observer-progress-fill" style="width:${progress * 100}%"></div>
        </div>
      </div>
    `;
  }

  destroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.audio.stop();
    this.container.innerHTML = '';
  }
}
