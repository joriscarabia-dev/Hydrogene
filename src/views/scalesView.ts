import {
  SCALE_OBJECTS,
  MIN_LOG_SIZE,
  MAX_LOG_SIZE,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  formatSize,
  formatLightTime,
  type ScaleObject,
  type ScaleCategory,
} from '../data/scales';
import { CosmicAudio, type AudioMood } from '../audio/cosmicAudio';

const CATEGORY_TO_MOOD: Record<ScaleCategory, AudioMood> = {
  subatomique: 'subatomique',
  atomique: 'atomique',
  microscopique: 'microscopique',
  humain: 'humain',
  terrestre: 'terrestre',
  stellaire: 'stellaire',
  galactique: 'galactique',
  cosmologique: 'cosmologique',
};

export class ScalesView {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private infoPanel: HTMLElement;
  private slider: HTMLInputElement;
  private logPosition: number;
  private targetLogPosition: number;
  private animationId: number | null = null;
  private selectedObject: ScaleObject | null = null;
  private hoveredObject: ScaleObject | null = null;
  private objectPositions: Map<ScaleObject, { x: number; y: number; radius: number }> = new Map();
  private audio: CosmicAudio;
  private autoTour = false;
  private autoTourDirection = 1;
  private autoTourSpeed = 0.008;
  private stars: { x: number; y: number; size: number; alpha: number; twinkleSpeed: number; phase: number }[] = [];
  private time = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.logPosition = (MIN_LOG_SIZE + MAX_LOG_SIZE) / 2;
    this.targetLogPosition = this.logPosition;
    this.audio = new CosmicAudio();

    this.container.innerHTML = `
      <div class="scales-view">
        <div class="scales-header">
          <h2>Échelles de l'Univers</h2>
          <p>De l'infiniment petit à l'infiniment grand — laissez-vous porter par le voyage</p>
        </div>
        <div class="scales-toolbar">
          <button class="toolbar-btn" data-action="audio" title="Musique d'ambiance">
            <span class="toolbar-icon">🔇</span>
            <span class="toolbar-label">Son</span>
          </button>
          <button class="toolbar-btn" data-action="autotour" title="Visite automatique">
            <span class="toolbar-icon">▶</span>
            <span class="toolbar-label">Auto-tour</span>
          </button>
          <div class="toolbar-spacer"></div>
          <div class="light-time-display" title="Temps mis par la lumière pour parcourir cette distance">
            <span class="light-icon">💡</span>
            <span class="light-label">Lumière :</span>
            <span class="light-value">—</span>
          </div>
        </div>
        <div class="scales-canvas-wrapper">
          <canvas class="scales-canvas"></canvas>
          <div class="scales-tooltip" style="display:none"></div>
        </div>
        <div class="scales-controls">
          <button class="scale-btn" data-action="zoom-out" title="Zoom arrière">−</button>
          <input type="range" class="scales-slider"
            min="${MIN_LOG_SIZE}" max="${MAX_LOG_SIZE}" step="0.01"
            value="${this.logPosition}" />
          <button class="scale-btn" data-action="zoom-in" title="Zoom avant">+</button>
        </div>
        <div class="scales-scale-labels">
          <span>10⁻³⁵ m</span>
          <span>10⁻²⁰</span>
          <span>10⁻¹⁰</span>
          <span>1 m</span>
          <span>10⁶</span>
          <span>10¹¹ (UA)</span>
          <span>10¹⁶ (al)</span>
          <span>10²¹</span>
          <span>10²⁷ m</span>
        </div>
        <div class="scales-info-panel">
          <div class="info-placeholder">Survolez ou cliquez sur un objet pour en savoir plus</div>
        </div>
        <div class="scales-legend">
          ${Object.entries(CATEGORY_LABELS)
            .map(
              ([cat, label]) => `
            <span class="legend-item">
              <span class="legend-dot" style="background:${CATEGORY_COLORS[cat as ScaleCategory]}"></span>
              ${label}
            </span>`
            )
            .join('')}
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('.scales-canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.infoPanel = this.container.querySelector('.scales-info-panel')!;
    this.slider = this.container.querySelector('.scales-slider')!;

    this.initStars();
    this.bindEvents();
    this.resize();
    this.updateLightTimeDisplay();
    this.animate();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.5 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    this.slider.addEventListener('input', () => {
      this.targetLogPosition = parseFloat(this.slider.value);
      this.selectedObject = null;
      this.autoTour = false;
      this.updateAutoTourButton();
      this.updateInfoPanel();
    });

    this.container.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = (btn as HTMLElement).dataset.action;
        const range = MAX_LOG_SIZE - MIN_LOG_SIZE;
        const step = range * 0.05;
        this.autoTour = false;
        this.updateAutoTourButton();
        if (action === 'zoom-in') {
          this.targetLogPosition = Math.min(MAX_LOG_SIZE, this.targetLogPosition + step);
        } else {
          this.targetLogPosition = Math.max(MIN_LOG_SIZE, this.targetLogPosition - step);
        }
        this.slider.value = String(this.targetLogPosition);
        this.selectedObject = null;
        this.updateInfoPanel();
      });
    });

    // Bouton audio
    const audioBtn = this.container.querySelector('[data-action="audio"]')!;
    audioBtn.addEventListener('click', async () => {
      const playing = await this.audio.toggle();
      const icon = audioBtn.querySelector('.toolbar-icon')!;
      const label = audioBtn.querySelector('.toolbar-label')!;
      icon.textContent = playing ? '🔊' : '🔇';
      label.textContent = playing ? 'Son on' : 'Son';
      audioBtn.classList.toggle('active', playing);
    });

    // Bouton auto-tour
    const tourBtn = this.container.querySelector('[data-action="autotour"]')!;
    tourBtn.addEventListener('click', () => {
      this.autoTour = !this.autoTour;
      if (this.autoTour) {
        // Démarrer desde le début si on est à la fin
        if (this.targetLogPosition >= MAX_LOG_SIZE - 1) {
          this.targetLogPosition = MIN_LOG_SIZE;
          this.autoTourDirection = 1;
        }
        if (this.targetLogPosition <= MIN_LOG_SIZE + 1) {
          this.autoTourDirection = 1;
        }
      }
      this.updateAutoTourButton();
    });

    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('click', (e) => this.handleClick(e));
    this.canvas.addEventListener('mouseleave', () => {
      this.hoveredObject = null;
      const tooltip = this.container.querySelector('.scales-tooltip') as HTMLElement;
      tooltip.style.display = 'none';
    });
  }

  private updateAutoTourButton(): void {
    const tourBtn = this.container.querySelector('[data-action="autotour"]')!;
    const icon = tourBtn.querySelector('.toolbar-icon')!;
    const label = tourBtn.querySelector('.toolbar-label')!;
    icon.textContent = this.autoTour ? '⏸' : '▶';
    label.textContent = this.autoTour ? 'Pause' : 'Auto-tour';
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

  private logToX(logSize: number): number {
    const width = this.canvas.clientWidth;
    const padding = 60;
    const t = (logSize - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE);
    return padding + t * (width - 2 * padding);
  }

  private xToLog(x: number): number {
    const width = this.canvas.clientWidth;
    const padding = 60;
    const t = (x - padding) / (width - 2 * padding);
    return MIN_LOG_SIZE + t * (MAX_LOG_SIZE - MIN_LOG_SIZE);
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    this.time += 0.016;

    // Auto-tour : avancer automatiquement
    if (this.autoTour) {
      this.targetLogPosition += this.autoTourSpeed * this.autoTourDirection;
      if (this.targetLogPosition >= MAX_LOG_SIZE) {
        this.targetLogPosition = MAX_LOG_SIZE;
        this.autoTourDirection = -1;
      }
      if (this.targetLogPosition <= MIN_LOG_SIZE) {
        this.targetLogPosition = MIN_LOG_SIZE;
        this.autoTourDirection = 1;
      }
      this.slider.value = String(this.targetLogPosition);
      this.updateInfoPanel();
      this.updateLightTimeDisplay();
    }

    // Interpolation fluide vers la position cible
    const diff = this.targetLogPosition - this.logPosition;
    if (Math.abs(diff) > 0.001) {
      this.logPosition += diff * 0.08;
      this.updateLightTimeDisplay();
      this.updateAudioMood();
    } else {
      this.logPosition = this.targetLogPosition;
    }

    this.draw();
  }

  private updateAudioMood(): void {
    let closest: ScaleObject | null = null;
    let minDist = Infinity;
    for (const obj of SCALE_OBJECTS) {
      const dist = Math.abs(Math.log10(obj.size) - this.logPosition);
      if (dist < minDist) {
        minDist = dist;
        closest = obj;
      }
    }
    if (closest && minDist < 3) {
      this.audio.setMood(CATEGORY_TO_MOOD[closest.category]);
    }
  }

  private updateLightTimeDisplay(): void {
    const el = this.container.querySelector('.light-value');
    if (!el) return;
    const currentSize = Math.pow(10, this.logPosition);
    el.textContent = formatLightTime(currentSize);
  }

  private draw(): void {
    const ctx = this.ctx;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    // Fond dégradé spatial animé
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    const hue = (this.logPosition - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE);
    bg.addColorStop(0, `hsl(${230 + hue * 30}, 40%, 6%)`);
    bg.addColorStop(0.5, `hsl(${240 + hue * 20}, 45%, 8%)`);
    bg.addColorStop(1, `hsl(${230 + hue * 30}, 40%, 6%)`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Étoiles scintillantes
    this.drawStars(ctx, width, height);

    // Position centrale (curseur)
    const centerX = this.logToX(this.logPosition);

    // Ligne de l'échelle logarithmique
    this.drawAxis(ctx, width, height);

    // Curseur vertical lumineux
    const cursorGrad = ctx.createLinearGradient(centerX, 0, centerX, height);
    cursorGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    cursorGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
    cursorGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = cursorGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, 40);
    ctx.lineTo(centerX, height - 40);
    ctx.stroke();

    // Halo autour du curseur
    const haloGrad = ctx.createRadialGradient(centerX, height / 2, 0, centerX, height / 2, 80);
    haloGrad.addColorStop(0, 'rgba(100, 180, 255, 0.08)');
    haloGrad.addColorStop(1, 'rgba(100, 180, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.fillRect(centerX - 80, 0, 160, height);

    // Label de l'échelle courante
    const currentSize = Math.pow(10, this.logPosition);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(formatSize(currentSize), centerX, 30);

    // Temps de lumière sous le label
    ctx.fillStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`💡 ${formatLightTime(currentSize)}`, centerX, 46);

    // Objets
    this.objectPositions.clear();
    const sortedObjects = [...SCALE_OBJECTS].sort((a, b) => a.size - b.size);

    sortedObjects.forEach((obj, i) => {
      const logSize = Math.log10(obj.size);
      const x = this.logToX(logSize);

      // Distribution verticale en vagues
      const row = i % 5;
      const yBase = height * 0.25 + row * (height * 0.13);
      const distFromCenter = Math.abs(logSize - this.logPosition);
      const proximity = Math.max(0, 1 - distFromCenter * 0.15);
      const scale = Math.max(0.3, 1 - distFromCenter * 0.06);
      const baseRadius = Math.max(4, 14 * scale);
      const pulse = 1 + Math.sin(this.time * 2 + i) * 0.1 * proximity;
      const radius = baseRadius * pulse;
      const y = yBase + Math.sin(i * 1.7 + this.time * 0.5) * 15;

      const isNearCenter = distFromCenter < 2;
      const isSelected = this.selectedObject === obj;
      const isHovered = this.hoveredObject === obj;

      this.objectPositions.set(obj, { x, y, radius: radius + 8 });

      // Halo lumineux
      if (isNearCenter || isSelected || isHovered) {
        const haloSize = radius * (2.5 + proximity);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, haloSize);
        halo.addColorStop(0, obj.color + '66');
        halo.addColorStop(0.5, obj.color + '22');
        halo.addColorStop(1, obj.color + '00');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, haloSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corps de l'objet avec dégradé radial
      const bodyGrad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius);
      bodyGrad.addColorStop(0, this.lightenColor(obj.color, 40));
      bodyGrad.addColorStop(1, obj.color);
      ctx.fillStyle = bodyGrad;
      ctx.globalAlpha = isNearCenter ? 1 : 0.4 + proximity * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Contour si sélectionné/survolé
      if (isSelected || isHovered) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label
      if (isNearCenter || isSelected || isHovered) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `${isSelected || isHovered ? '600' : '400'} 12px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const labelY = y + radius + 18;
        ctx.fillText(obj.name, x, labelY);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = '10px system-ui, sans-serif';
        ctx.fillText(formatSize(obj.size), x, labelY + 14);
        ctx.fillStyle = 'rgba(255, 220, 100, 0.7)';
        ctx.font = '9px system-ui, sans-serif';
        ctx.fillText(`💡 ${formatLightTime(obj.size)}`, x, labelY + 26);
      }
    });

    // Indicateur de catégorie courante
    this.drawCategoryIndicator(ctx, width, height);
  }

  private lightenColor(hex: string, percent: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + percent);
    const g = Math.min(255, ((num >> 8) & 0x00ff) + percent);
    const b = Math.min(255, (num & 0x0000ff) + percent);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  private drawStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    for (const star of this.stars) {
      const twinkle = Math.sin(this.time * star.twinkleSpeed * 10 + star.phase) * 0.3 + 0.7;
      ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAxis(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const padding = 60;
    const axisY = height - 50;

    const grad = ctx.createLinearGradient(padding, 0, width - padding, 0);
    grad.addColorStop(0, '#e74c3c');
    grad.addColorStop(0.2, '#e67e22');
    grad.addColorStop(0.35, '#f1c40f');
    grad.addColorStop(0.5, '#2ecc71');
    grad.addColorStop(0.65, '#1abc9c');
    grad.addColorStop(0.8, '#3498db');
    grad.addColorStop(0.92, '#9b59b6');
    grad.addColorStop(1, '#e84393');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padding, axisY);
    ctx.lineTo(width - padding, axisY);
    ctx.stroke();

    // Graduations
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '9px system-ui, sans-serif';
    ctx.textAlign = 'center';

    const markers = [
      { log: -35, label: '10⁻³⁵' },
      { log: -30, label: '10⁻³⁰' },
      { log: -25, label: '10⁻²⁵' },
      { log: -20, label: '10⁻²⁰' },
      { log: -15, label: '10⁻¹⁵' },
      { log: -10, label: '10⁻¹⁰' },
      { log: -5, label: '10⁻⁵' },
      { log: 0, label: '1 m' },
      { log: 5, label: '10⁵' },
      { log: 10, label: '10¹⁰' },
      { log: 15, label: '10¹⁵' },
      { log: 20, label: '10²⁰' },
      { log: 25, label: '10²⁵' },
    ];

    markers.forEach((m) => {
      const x = this.logToX(m.log);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, axisY - 4);
      ctx.lineTo(x, axisY + 4);
      ctx.stroke();
      ctx.fillText(m.label, x, axisY + 16);
    });
  }

  private drawCategoryIndicator(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    let closest: ScaleObject | null = null;
    let minDist = Infinity;
    for (const obj of SCALE_OBJECTS) {
      const dist = Math.abs(Math.log10(obj.size) - this.logPosition);
      if (dist < minDist) {
        minDist = dist;
        closest = obj;
      }
    }

    if (closest && minDist < 3) {
      const cat = closest.category;
      const label = CATEGORY_LABELS[cat];
      const color = CATEGORY_COLORS[cat];

      ctx.fillStyle = color + '22';
      ctx.strokeStyle = color + '66';
      ctx.lineWidth = 1;
      const text = `≈ ${label}`;
      ctx.font = '600 11px system-ui, sans-serif';
      const tw = ctx.measureText(text).width;
      const bx = width / 2 - tw / 2 - 12;
      const by = height - 30;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw + 24, 22, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(text, width / 2, by + 15);
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let found: ScaleObject | null = null;
    for (const [obj, pos] of this.objectPositions) {
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (dx * dx + dy * dy <= pos.radius * pos.radius) {
        found = obj;
        break;
      }
    }

    const tooltip = this.container.querySelector('.scales-tooltip') as HTMLElement;

    if (found !== this.hoveredObject) {
      this.hoveredObject = found;
      this.canvas.style.cursor = found ? 'pointer' : 'default';
    }

    if (found) {
      tooltip.style.display = 'block';
      tooltip.style.left = `${x + 14}px`;
      tooltip.style.top = `${y - 10}px`;
      tooltip.innerHTML = `
        <strong style="color:${found.color}">${found.name}</strong><br/>
        <span style="color:#aaa">${formatSize(found.size)}</span><br/>
        <span style="color:#ffdc64">💡 ${formatLightTime(found.size)}</span>
      `;
    } else {
      tooltip.style.display = 'none';
    }
  }

  private handleClick(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const [obj, pos] of this.objectPositions) {
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (dx * dx + dy * dy <= pos.radius * pos.radius) {
        this.selectedObject = obj;
        this.targetLogPosition = Math.log10(obj.size);
        this.slider.value = String(this.targetLogPosition);
        this.autoTour = false;
        this.updateAutoTourButton();
        this.updateInfoPanel();
        return;
      }
    }

    // Clic sur l'axe : déplacer le curseur
    const logPos = this.xToLog(x);
    if (logPos >= MIN_LOG_SIZE && logPos <= MAX_LOG_SIZE) {
      this.targetLogPosition = logPos;
      this.slider.value = String(logPos);
      this.selectedObject = null;
      this.autoTour = false;
      this.updateAutoTourButton();
      this.updateInfoPanel();
    }
  }

  private updateInfoPanel(): void {
    const currentSize = Math.pow(10, this.logPosition);
    const lightTime = formatLightTime(currentSize);

    if (this.selectedObject) {
      const obj = this.selectedObject;
      this.infoPanel.innerHTML = `
        <div class="info-card" style="border-left-color:${obj.color}">
          <div class="info-card-header">
            <span class="info-dot" style="background:${obj.color}"></span>
            <h3>${obj.name}</h3>
            <span class="info-category">${CATEGORY_LABELS[obj.category]}</span>
          </div>
          <div class="info-size">${formatSize(obj.size)} <span class="info-raw">(${obj.size.toExponential(2)} m)</span></div>
          <div class="info-light-time">💡 Lumière : <strong>${formatLightTime(obj.size)}</strong> pour parcourir cette distance</div>
          <p>${obj.description}</p>
          ${obj.lightTimeNote ? `<div class="info-light-note">${obj.lightTimeNote}</div>` : ''}
        </div>
      `;
    } else {
      let closest: ScaleObject | null = null;
      let minDist = Infinity;
      for (const obj of SCALE_OBJECTS) {
        const dist = Math.abs(Math.log10(obj.size) - this.logPosition);
        if (dist < minDist) {
          minDist = dist;
          closest = obj;
        }
      }

      if (closest && minDist < 1.5) {
        const obj = closest;
        this.infoPanel.innerHTML = `
          <div class="info-card info-card-dim" style="border-left-color:${obj.color}">
            <div class="info-card-header">
              <span class="info-dot" style="background:${obj.color}"></span>
              <h3>${obj.name}</h3>
              <span class="info-category">${CATEGORY_LABELS[obj.category]}</span>
            </div>
            <div class="info-size">${formatSize(obj.size)}</div>
            <div class="info-light-time">💡 Lumière : <strong>${formatLightTime(obj.size)}</strong></div>
            <p>${obj.description}</p>
            ${obj.lightTimeNote ? `<div class="info-light-note">${obj.lightTimeNote}</div>` : ''}
          </div>
        `;
      } else {
        this.infoPanel.innerHTML = `
          <div class="info-placeholder">
            Échelle courante : <strong>${formatSize(currentSize)}</strong>
            <span class="info-light-inline">💡 ${lightTime}</span><br/>
            <span style="font-size:0.85em;opacity:0.6">Cliquez sur un objet pour voir ses détails</span>
          </div>
        `;
      }
    }
  }

  destroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.audio.stop();
    this.container.innerHTML = '';
  }
}
