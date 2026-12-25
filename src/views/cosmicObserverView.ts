import { SCENES, type SceneDef } from './observerScenes';
import { formatSize, formatLightTime } from '../data/scales';
import { CosmicAudio, type AudioMood } from '../audio/cosmicAudio';

const MIN_LOG = -15;
const MAX_LOG = 27;

const SCENE_MOODS: Record<string, AudioMood> = {
  atome: 'atomique',
  humain: 'humain',
  terre: 'terrestre',
  systeme: 'stellaire',
  galaxie: 'galactique',
  univers: 'cosmologique',
};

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
    this.logPosition = -2; // Commencer à l'échelle humaine
    this.targetLogPosition = -2;
    this.audio = new CosmicAudio();

    this.container.innerHTML = `
      <div class="observer-view">
        <div class="observer-header">
          <h2>🌌 Cosmic Observer</h2>
          <p>Voyagez dans l'Univers — de l'atome à la toile cosmique</p>
        </div>

        <!-- Navigation par scènes — accès direct -->
        <div class="scene-nav">
          ${SCENES.map((s, i) => `
            <button class="scene-nav-btn" data-scene="${i}" title="${s.name} — ${s.description}">
              <span class="scene-nav-icon">${s.icon}</span>
              <span class="scene-nav-name">${s.name}</span>
            </button>
          `).join('')}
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
          <button class="scale-btn" data-action="smaller" title="Échelle plus petite (zoomer)">−</button>
          <input type="range" class="observer-slider"
            min="${MIN_LOG}" max="${MAX_LOG}" step="0.01"
            value="${this.logPosition}" />
          <button class="scale-btn" data-action="larger" title="Échelle plus grande (dézoomer)">+</button>
        </div>
        <div class="observer-scale-labels">
          <span>Atome</span>
          <span>Humain</span>
          <span>Terre</span>
          <span>Système solaire</span>
          <span>Galaxie</span>
          <span>Univers</span>
        </div>

        <div class="observer-info-panel">
          <div class="info-placeholder">Choisissez une échelle ci-dessus ou faites glisser le curseur</div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('.observer-canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.infoPanel = this.container.querySelector('.observer-info-panel')!;
    this.slider = this.container.querySelector('.observer-slider')!;

    this.bindEvents();
    this.resize();
    this.updateSceneNavActive();
    this.animate();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    // Navigation par boutons de scènes — accès direct
    this.container.querySelectorAll('.scene-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = parseInt((btn as HTMLElement).dataset.scene!, 10);
        const scene = SCENES[index];
        // Aller au milieu de la plage de la scène
        this.targetLogPosition = (scene.logMin + scene.logMax) / 2;
        this.slider.value = String(this.targetLogPosition);
        this.autoTour = false;
        this.updateAutoTourButton();
        this.updateSceneNavActive();
        this.updateInfoPanel();
      });
    });

    this.slider.addEventListener('input', () => {
      this.targetLogPosition = parseFloat(this.slider.value);
      this.autoTour = false;
      this.updateAutoTourButton();
      this.updateSceneNavActive();
      this.updateInfoPanel();
    });

    // Boutons +/- INVERSÉS : + = plus grand (dézoomer), - = plus petit (zoomer)
    this.container.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = (btn as HTMLElement).dataset.action;
        const step = 1.5;
        this.autoTour = false;
        this.updateAutoTourButton();
        if (action === 'larger') {
          // + = aller vers les GRANDES échelles (dézoomer)
          this.targetLogPosition = Math.min(MAX_LOG, this.targetLogPosition + step);
        } else {
          // - = aller vers les PETITES échelles (zoomer)
          this.targetLogPosition = Math.max(MIN_LOG, this.targetLogPosition - step);
        }
        this.slider.value = String(this.targetLogPosition);
        this.updateSceneNavActive();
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

    // Scroll sur le canvas : scroll up = plus grand, scroll down = plus petit
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.autoTour = false;
      this.updateAutoTourButton();
      const delta = e.deltaY > 0 ? -0.5 : 0.5;
      this.targetLogPosition = Math.max(MIN_LOG, Math.min(MAX_LOG, this.targetLogPosition + delta));
      this.slider.value = String(this.targetLogPosition);
      this.updateSceneNavActive();
      this.updateInfoPanel();
    }, { passive: false });
  }

  private updateSceneNavActive(): void {
    const { index } = this.getSceneAt(this.targetLogPosition);
    this.container.querySelectorAll('.scene-nav-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
    });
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
    const last = SCENES.length - 1;
    return { scene: SCENES[last], index: last, progress: 1 };
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    this.time += 0.016;

    // Auto-tour
    if (this.autoTour) {
      this.targetLogPosition += 0.008 * this.autoTourDirection;
      if (this.targetLogPosition >= MAX_LOG) {
        this.targetLogPosition = MAX_LOG;
        this.autoTourDirection = -1;
      }
      if (this.targetLogPosition <= MIN_LOG) {
        this.targetLogPosition = MIN_LOG;
        this.autoTourDirection = 1;
      }
      this.slider.value = String(this.targetLogPosition);
      this.updateSceneNavActive();
      this.updateInfoPanel();
    }

    // Interpolation fluide
    const diff = this.targetLogPosition - this.logPosition;
    if (Math.abs(diff) > 0.001) {
      this.logPosition += diff * 0.08;
    } else {
      this.logPosition = this.targetLogPosition;
    }

    this.draw();
    this.updateScaleDisplay();
  }

  private updateScaleDisplay(): void {
    const sizeEl = this.container.querySelector('.scale-size');
    const lightEl = this.container.querySelector('.scale-light');
    const size = Math.pow(10, this.logPosition);
    if (sizeEl) sizeEl.textContent = formatSize(size);
    if (lightEl) lightEl.textContent = `💡 ${formatLightTime(size)}`;
  }

  private draw(): void {
    const { scene, index, progress } = this.getSceneAt(this.logPosition);
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    // Changement de scène : mise à jour immédiate (PAS de cross-fade)
    if (index !== this.currentSceneIndex) {
      this.currentSceneIndex = index;
      this.updateSceneLabel(scene);
      this.audio.setMood(SCENE_MOODS[scene.id] || 'humain');
      this.updateInfoPanel();
      this.updateSceneNavActive();
    }

    // Rendu de la scène courante uniquement — pas de superposition
    scene.render({
      ctx: this.ctx,
      width,
      height,
      progress,
      time: this.time,
      zoom: 1,
    });

    // Vignette légère pour l'immersion (plus subtile qu'avant)
    const vignette = this.ctx.createRadialGradient(
      width / 2, height / 2, Math.min(width, height) * 0.4,
      width / 2, height / 2, Math.max(width, height) * 0.75
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
    this.ctx.fillStyle = vignette;
    this.ctx.fillRect(0, 0, width, height);
  }

  private updateSceneLabel(scene: SceneDef): void {
    const nameEl = this.container.querySelector('.scene-name');
    const noteEl = this.container.querySelector('.scene-note');
    if (nameEl) nameEl.textContent = `${scene.icon} ${scene.name}`;
    if (noteEl) noteEl.textContent = scene.description;
  }

  private updateInfoPanel(): void {
    const { scene, progress } = this.getSceneAt(this.targetLogPosition);
    const size = Math.pow(10, this.targetLogPosition);

    this.infoPanel.innerHTML = `
      <div class="observer-info-card">
        <div class="observer-info-header">
          <h3>${scene.icon} ${scene.name}</h3>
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
