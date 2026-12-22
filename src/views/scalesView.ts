import {
  SCALE_OBJECTS,
  MIN_LOG_SIZE,
  MAX_LOG_SIZE,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  formatSize,
  type ScaleObject,
  type ScaleCategory,
} from '../data/scales';

export class ScalesView {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private infoPanel: HTMLElement;
  private slider: HTMLInputElement;
  private logPosition: number; // position logarithmique courante
  private animationId: number | null = null;
  private selectedObject: ScaleObject | null = null;
  private hoveredObject: ScaleObject | null = null;
  private objectPositions: Map<ScaleObject, { x: number; y: number; radius: number }> = new Map();

  constructor(container: HTMLElement) {
    this.container = container;
    this.logPosition = (MIN_LOG_SIZE + MAX_LOG_SIZE) / 2;

    this.container.innerHTML = `
      <div class="scales-view">
        <div class="scales-header">
          <h2>Échelles de l'Univers</h2>
          <p>De l'infiniment petit à l'infiniment grand — faites glisser pour explorer</p>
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

    this.bindEvents();
    this.resize();
    this.render();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    this.slider.addEventListener('input', () => {
      this.logPosition = parseFloat(this.slider.value);
      this.selectedObject = null;
      this.updateInfoPanel();
      this.render();
    });

    this.container.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = (btn as HTMLElement).dataset.action;
        const range = MAX_LOG_SIZE - MIN_LOG_SIZE;
        const step = range * 0.05;
        if (action === 'zoom-in') {
          this.logPosition = Math.min(MAX_LOG_SIZE, this.logPosition + step);
        } else {
          this.logPosition = Math.max(MIN_LOG_SIZE, this.logPosition - step);
        }
        this.slider.value = String(this.logPosition);
        this.selectedObject = null;
        this.updateInfoPanel();
        this.render();
      });
    });

    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('click', (e) => this.handleClick(e));
    this.canvas.addEventListener('mouseleave', () => {
      this.hoveredObject = null;
      const tooltip = this.container.querySelector('.scales-tooltip') as HTMLElement;
      tooltip.style.display = 'none';
      this.render();
    });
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
    this.render();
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

  private render(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = requestAnimationFrame(() => this.draw());
  }

  private draw(): void {
    const ctx = this.ctx;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    // Fond dégradé spatial
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0a0e1a');
    bg.addColorStop(0.5, '#0d1226');
    bg.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Étoiles de fond
    this.drawStars(ctx, width, height);

    // Position centrale (curseur)
    const centerX = this.logToX(this.logPosition);

    // Ligne de l'échelle logarithmique
    this.drawAxis(ctx, width, height);

    // Curseur vertical
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(centerX, 40);
    ctx.lineTo(centerX, height - 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label de l'échelle courante
    const currentSize = Math.pow(10, this.logPosition);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(formatSize(currentSize), centerX, 30);

    // Objets
    this.objectPositions.clear();
    const sortedObjects = [...SCALE_OBJECTS].sort((a, b) => a.size - b.size);

    sortedObjects.forEach((obj, i) => {
      const logSize = Math.log10(obj.size);
      const x = this.logToX(logSize);

      // Distribution verticale en vagues pour éviter les chevauchements
      const row = i % 5;
      const yBase = height * 0.25 + row * (height * 0.13);
      const distFromCenter = Math.abs(logSize - this.logPosition);
      const scale = Math.max(0.3, 1 - distFromCenter * 0.08);
      const radius = Math.max(4, 14 * scale);
      const y = yBase + Math.sin(i * 1.7) * 15;

      const isNearCenter = distFromCenter < 2;
      const isSelected = this.selectedObject === obj;
      const isHovered = this.hoveredObject === obj;

      this.objectPositions.set(obj, { x, y, radius: radius + 8 });

      // Halo
      if (isNearCenter || isSelected || isHovered) {
        const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.5);
        halo.addColorStop(0, obj.color + '55');
        halo.addColorStop(1, obj.color + '00');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corps de l'objet
      ctx.fillStyle = obj.color;
      ctx.globalAlpha = isNearCenter ? 1 : 0.5;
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
        ctx.font = `${isSelected || isHovered ? '600' : '400'} 11px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const labelY = y + radius + 16;
        ctx.fillText(obj.name, x, labelY);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = '10px system-ui, sans-serif';
        ctx.fillText(formatSize(obj.size), x, labelY + 13);
      }
    });

    // Indicateur de catégorie courante
    this.drawCategoryIndicator(ctx, width, height);
  }

  private drawStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    for (let i = 0; i < 80; i++) {
      const x = ((i * 137.5) % width);
      const y = ((i * 89.7) % height);
      const size = ((i * 7) % 3) * 0.5 + 0.3;
      ctx.globalAlpha = 0.2 + ((i * 13) % 10) / 20;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawAxis(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const padding = 60;
    const axisY = height - 50;

    // Ligne de l'axe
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
    // Trouve la catégorie la plus proche de la position courante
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
      this.render();
    }

    if (found) {
      tooltip.style.display = 'block';
      tooltip.style.left = `${x + 14}px`;
      tooltip.style.top = `${y - 10}px`;
      tooltip.innerHTML = `
        <strong style="color:${found.color}">${found.name}</strong><br/>
        <span style="color:#aaa">${formatSize(found.size)}</span>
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
        this.logPosition = Math.log10(obj.size);
        this.slider.value = String(this.logPosition);
        this.updateInfoPanel();
        this.render();
        return;
      }
    }

    // Clic sur l'axe : déplacer le curseur
    const logPos = this.xToLog(x);
    if (logPos >= MIN_LOG_SIZE && logPos <= MAX_LOG_SIZE) {
      this.logPosition = logPos;
      this.slider.value = String(logPos);
      this.selectedObject = null;
      this.updateInfoPanel();
      this.render();
    }
  }

  private updateInfoPanel(): void {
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
          <p>${obj.description}</p>
        </div>
      `;
    } else {
      // Trouve l'objet le plus proche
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
            <p>${obj.description}</p>
          </div>
        `;
      } else {
        const size = Math.pow(10, this.logPosition);
        this.infoPanel.innerHTML = `
          <div class="info-placeholder">
            Échelle courante : <strong>${formatSize(size)}</strong><br/>
            <span style="font-size:0.85em;opacity:0.6">Cliquez sur un objet pour voir ses détails</span>
          </div>
        `;
      }
    }
  }

  destroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.container.innerHTML = '';
  }
}
