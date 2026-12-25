import { LANDMARKS, MIN_LOG, MAX_LOG, type Landmark } from './scientificZoom';
import { formatSize, formatLightTime } from '../data/scales';
import { CosmicAudio, type AudioMood } from '../audio/cosmicAudio';

function getMoodForLog(logPos: number): AudioMood {
  if (logPos < -8) return 'atomique';
  if (logPos < 3) return 'humain';
  if (logPos < 8) return 'terrestre';
  if (logPos < 16) return 'stellaire';
  if (logPos < 23) return 'galactique';
  return 'cosmologique';
}

export class ScientificZoomView {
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

  constructor(container: HTMLElement) {
    this.container = container;
    this.logPosition = 0; // Commencer à l'échelle humaine
    this.targetLogPosition = 0;
    this.audio = new CosmicAudio();

    this.container.innerHTML = `
      <div class="zoom-view">
        <div class="zoom-header">
          <h2>🔬 Zoom Scientifique</h2>
          <p>Un zoom continu et réel — chaque objet à sa taille vraie par rapport à l'échelle d'observation</p>
        </div>

        <!-- Navigation rapide par landmarks -->
        <div class="landmark-nav">
          ${LANDMARKS.map((l, i) => `
            <button class="landmark-nav-btn" data-landmark="${i}" title="${l.name} — ${l.description}">
              <span class="landmark-dot" style="background:${l.color}"></span>
              <span class="landmark-name">${l.name}</span>
            </button>
          `).join('')}
        </div>

        <div class="zoom-toolbar">
          <button class="toolbar-btn" data-action="audio" title="Musique d'ambiance">
            <span class="toolbar-icon">🔇</span>
            <span class="toolbar-label">Son</span>
          </button>
          <button class="toolbar-btn" data-action="autotour" title="Zoom automatique">
            <span class="toolbar-icon">▶</span>
            <span class="toolbar-label">Zoom auto</span>
          </button>
          <div class="toolbar-spacer"></div>
          <div class="zoom-scale-display">
            <span class="scale-size">—</span>
            <span class="scale-light">💡 —</span>
          </div>
        </div>

        <div class="zoom-canvas-wrapper">
          <canvas class="zoom-canvas"></canvas>
          <div class="zoom-current-label">
            <span class="current-name">—</span>
            <span class="current-desc">—</span>
          </div>
        </div>

        <div class="zoom-controls">
          <button class="scale-btn" data-action="zoom-in" title="Zoomer (voir plus petit)">+</button>
          <input type="range" class="zoom-slider"
            min="${MIN_LOG}" max="${MAX_LOG}" step="0.01"
            value="${this.logPosition}" />
          <button class="scale-btn" data-action="zoom-out" title="Dézoomer (voir plus grand)">−</button>
        </div>
        <div class="zoom-scale-labels">
          <span>10⁻¹² m</span>
          <span>Atome</span>
          <span>Humain</span>
          <span>Terre</span>
          <span>Soleil</span>
          <span>Système solaire</span>
          <span>Galaxie</span>
          <span>Univers</span>
        </div>

        <div class="zoom-info-panel">
          <div class="info-placeholder">Utilisez le curseur, les boutons +/−, ou cliquez sur un objet pour zoomer dessus</div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('.zoom-canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.infoPanel = this.container.querySelector('.zoom-info-panel')!;
    this.slider = this.container.querySelector('.zoom-slider')!;

    this.bindEvents();
    this.resize();
    this.updateLandmarkNavActive();
    this.animate();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    // Navigation par landmarks — clic pour zoomer directement dessus
    this.container.querySelectorAll('.landmark-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = parseInt((btn as HTMLElement).dataset.landmark!, 10);
        const landmark = LANDMARKS[index];
        this.targetLogPosition = landmark.logSize;
        this.slider.value = String(this.targetLogPosition);
        this.autoTour = false;
        this.updateAutoTourButton();
        this.updateLandmarkNavActive();
        this.updateInfoPanel();
      });
    });

    this.slider.addEventListener('input', () => {
      this.targetLogPosition = parseFloat(this.slider.value);
      this.autoTour = false;
      this.updateAutoTourButton();
      this.updateLandmarkNavActive();
      this.updateInfoPanel();
    });

    // Boutons : + = zoomer (plus petit), − = dézoomer (plus grand)
    // Convention camera standard : + rapproche, − éloigne
    this.container.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = (btn as HTMLElement).dataset.action;
        const step = 1.0;
        this.autoTour = false;
        this.updateAutoTourButton();
        if (action === 'zoom-in') {
          // + = zoomer = aller vers les PETITES échelles
          this.targetLogPosition = Math.max(MIN_LOG, this.targetLogPosition - step);
        } else {
          // − = dézoomer = aller vers les GRANDES échelles
          this.targetLogPosition = Math.min(MAX_LOG, this.targetLogPosition + step);
        }
        this.slider.value = String(this.targetLogPosition);
        this.updateLandmarkNavActive();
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

    // Scroll : scroll up = zoomer (plus petit), scroll down = dézoomer (plus grand)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.autoTour = false;
      this.updateAutoTourButton();
      const delta = e.deltaY > 0 ? 0.3 : -0.3;
      this.targetLogPosition = Math.max(MIN_LOG, Math.min(MAX_LOG, this.targetLogPosition + delta));
      this.slider.value = String(this.targetLogPosition);
      this.updateLandmarkNavActive();
      this.updateInfoPanel();
    }, { passive: false });

    // Clic sur le canvas : zoomer sur l'objet le plus proche du clic
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const width = this.canvas.clientWidth;
      const height = this.canvas.clientHeight;

      // Trouver le landmark le plus proche du clic
      let closest: Landmark | null = null;
      let minDist = Infinity;
      const cx = width / 2;
      const cy = height / 2;

      for (const landmark of LANDMARKS) {
        const ratio = Math.pow(10, landmark.logSize - this.logPosition);
        const baseR = Math.min(width, height) * 0.25;
        const screenR = baseR * ratio;
        if (screenR < 2 || screenR > Math.max(width, height) * 2) continue;

        const dx = clickX - cx;
        const dy = clickY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < screenR * 1.5 && dist < minDist) {
          minDist = dist;
          closest = landmark;
        }
      }

      if (closest) {
        this.targetLogPosition = closest.logSize;
        this.slider.value = String(this.targetLogPosition);
        this.autoTour = false;
        this.updateAutoTourButton();
        this.updateLandmarkNavActive();
        this.updateInfoPanel();
      }
    });
  }

  private updateLandmarkNavActive(): void {
    // Trouver le landmark le plus proche de la position courante
    let closestIndex = 0;
    let minDist = Infinity;
    LANDMARKS.forEach((l, i) => {
      const dist = Math.abs(l.logSize - this.targetLogPosition);
      if (dist < minDist) {
        minDist = dist;
        closestIndex = i;
      }
    });
    this.container.querySelectorAll('.landmark-nav-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === closestIndex && minDist < 2);
    });
  }

  private updateAutoTourButton(): void {
    const tourBtn = this.container.querySelector('[data-action="autotour"]')!;
    const icon = tourBtn.querySelector('.toolbar-icon')!;
    const label = tourBtn.querySelector('.toolbar-label')!;
    icon.textContent = this.autoTour ? '⏸' : '▶';
    label.textContent = this.autoTour ? 'Pause' : 'Zoom auto';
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

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    this.time += 0.016;

    if (this.autoTour) {
      this.targetLogPosition += 0.005 * this.autoTourDirection;
      if (this.targetLogPosition >= MAX_LOG) {
        this.targetLogPosition = MAX_LOG;
        this.autoTourDirection = -1;
      }
      if (this.targetLogPosition <= MIN_LOG) {
        this.targetLogPosition = MIN_LOG;
        this.autoTourDirection = 1;
      }
      this.slider.value = String(this.targetLogPosition);
      this.updateLandmarkNavActive();
      this.updateInfoPanel();
    }

    const diff = this.targetLogPosition - this.logPosition;
    if (Math.abs(diff) > 0.001) {
      this.logPosition += diff * 0.08;
      this.audio.setMood(getMoodForLog(this.logPosition));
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
    const ctx = this.ctx;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const cx = width / 2;
    const cy = height / 2;

    // Fond spatial avec dégradé selon l'échelle
    const hue = 230 + (this.logPosition / MAX_LOG) * 30;
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height));
    bg.addColorStop(0, `hsl(${hue}, 30%, 8%)`);
    bg.addColorStop(1, `hsl(${hue}, 40%, 2%)`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Étoiles de fond (toujours présentes)
    this.drawBackgroundStars(ctx, width, height);

    // Base radius : quand ratio = 1, l'objet occupe ~25% de l'écran
    const baseRadius = Math.min(width, height) * 0.25;

    // Trier les landmarks par taille d'écran (du plus grand au plus petit)
    // pour que les petits soient dessinés par-dessus les grands
    const sorted = [...LANDMARKS].map((l) => {
      const ratio = Math.pow(10, l.logSize - this.logPosition);
      return { landmark: l, ratio, screenRadius: baseRadius * ratio };
    }).sort((a, b) => b.screenRadius - a.screenRadius);

    // Trouver le landmark "courant" (le plus proche de l'échelle caméra)
    let currentLandmark: Landmark | null = null;
    let minLogDist = Infinity;
    for (const l of LANDMARKS) {
      const d = Math.abs(l.logSize - this.logPosition);
      if (d < minLogDist) {
        minLogDist = d;
        currentLandmark = l;
      }
    }

    // Mettre à jour le label
    if (currentLandmark && minLogDist < 3) {
      this.updateCurrentLabel(currentLandmark);
    }

    // Dessiner chaque landmark
    for (const { landmark, screenRadius } of sorted) {
      // Trop petit pour être visible
      if (screenRadius < 0.5) continue;

      // Déterminer le niveau de détail
      let detail: number;
      if (screenRadius < 3) detail = 0;
      else if (screenRadius < baseRadius * 0.3) detail = 1;
      else if (screenRadius < baseRadius * 3) detail = 2;
      else detail = 3;

      // Si l'objet est énorme (on est dedans), le dessiner comme fond
      if (screenRadius > Math.max(width, height) * 3) {
        this.drawAsEnvironment(ctx, landmark, width, height, screenRadius);
        continue;
      }

      // Dessiner l'objet au centre
      ctx.save();
      landmark.render(ctx, cx, cy, screenRadius, this.time, detail);
      ctx.restore();

      // Label si l'objet est bien visible
      if (screenRadius > 15 && screenRadius < Math.max(width, height)) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(landmark.name, cx, cy + screenRadius + 20);
      }
    }

    // Réticule central discret
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();
  }

  private drawBackgroundStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    for (let i = 0; i < 100; i++) {
      const seed = i * 9973;
      const x = (seed * 137.5) % width;
      const y = (seed * 89.7) % height;
      const size = ((seed * 7) % 100) / 100 * 1.2 + 0.3;
      const alpha = 0.15 + ((seed * 13) % 10) / 20;
      const twinkle = Math.sin(this.time * 2 + i) * 0.15 + 0.85;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAsEnvironment(ctx: CanvasRenderingContext2D, landmark: Landmark, width: number, height: number, _screenRadius: number): void {
    // Quand on est "dans" un objet (il est énorme), on le dessine comme environnement
    const cx = width / 2;
    const cy = height / 2;

    if (landmark.id === 'earth') {
      // On est dans l'atmosphère terrestre : ciel bleu en haut, sol en bas
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.6);
      skyGrad.addColorStop(0, 'rgba(80, 150, 255, 0.3)');
      skyGrad.addColorStop(1, 'rgba(150, 200, 255, 0.1)');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height * 0.6);

      const groundGrad = ctx.createLinearGradient(0, height * 0.6, 0, height);
      groundGrad.addColorStop(0, 'rgba(60, 120, 50, 0.3)');
      groundGrad.addColorStop(1, 'rgba(30, 60, 20, 0.5)');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, height * 0.6, width, height * 0.4);
    } else if (landmark.id === 'sun') {
      // On est dans le Soleil : lueur orange partout
      const sunEnv = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height));
      sunEnv.addColorStop(0, 'rgba(255, 200, 80, 0.15)');
      sunEnv.addColorStop(1, 'rgba(255, 150, 0, 0.05)');
      ctx.fillStyle = sunEnv;
      ctx.fillRect(0, 0, width, height);
    } else if (landmark.id === 'galaxy') {
      // On est dans la galaxie : bande laiteuse
      const bandGrad = ctx.createLinearGradient(0, height * 0.3, 0, height * 0.7);
      bandGrad.addColorStop(0, 'rgba(200, 200, 255, 0)');
      bandGrad.addColorStop(0.5, 'rgba(220, 220, 255, 0.08)');
      bandGrad.addColorStop(1, 'rgba(200, 200, 255, 0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, 0, width, height);
    } else if (landmark.id === 'universe') {
      // On est dans l'univers : toile cosmique en fond
      landmark.render(ctx, cx, cy, Math.max(width, height), this.time, 2);
    }
  }

  private updateCurrentLabel(landmark: Landmark): void {
    const nameEl = this.container.querySelector('.current-name');
    const descEl = this.container.querySelector('.current-desc');
    if (nameEl) nameEl.textContent = landmark.name;
    if (descEl) descEl.textContent = landmark.description;
  }

  private updateInfoPanel(): void {
    const size = Math.pow(10, this.targetLogPosition);

    // Trouver le landmark le plus proche
    let closest: Landmark | null = null;
    let minDist = Infinity;
    for (const l of LANDMARKS) {
      const d = Math.abs(l.logSize - this.targetLogPosition);
      if (d < minDist) {
        minDist = d;
        closest = l;
      }
    }

    if (closest && minDist < 2) {
      this.infoPanel.innerHTML = `
        <div class="zoom-info-card" style="border-left-color:${closest.color}">
          <div class="zoom-info-header">
            <span class="zoom-info-dot" style="background:${closest.color}"></span>
            <h3>${closest.name}</h3>
            <span class="zoom-info-scale">${formatSize(size)} · 💡 ${formatLightTime(size)}</span>
          </div>
          <p>${closest.description}</p>
        </div>
      `;
    } else {
      this.infoPanel.innerHTML = `
        <div class="info-placeholder">
          Échelle d'observation : <strong>${formatSize(size)}</strong>
          <span class="info-light-inline">💡 ${formatLightTime(size)}</span>
        </div>
      `;
    }
  }

  destroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.audio.stop();
    this.container.innerHTML = '';
  }
}
