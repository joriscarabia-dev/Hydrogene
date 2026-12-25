import {
  ELEMENTS,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  VISIBLE_MIN,
  VISIBLE_MAX,
  UV_MIN,
  UV_MAX,
  IR_MIN,
  IR_MAX,
  wavelengthToHex,
  wavelengthToRGB,
  wavelengthToExtendedHex,
  wavelengthToExtendedRGB,
  getDomain,
  DOMAIN_COLORS,
  DOMAIN_DESCRIPTIONS,
  type Element,
  type ElementCategory,
} from '../data/elements';

type SpectrumMode = 'visible' | 'full';

export class SpectraView {
  private container: HTMLElement;
  private selectedElement: Element | null = null;
  private spectrumCanvas: HTMLCanvasElement | null = null;
  private spectrumMode: SpectrumMode = 'visible';

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="spectra-view">
        <div class="spectra-header">
          <h2>Signatures Spectrales des Éléments</h2>
          <p>Cliquez sur un élément du tableau périodique pour visualiser son spectre d'émission</p>
        </div>
        <div class="spectra-layout">
          <div class="periodic-table-wrapper">
            <div class="periodic-table">
              ${this.renderPeriodicTable()}
            </div>
            <div class="spectra-legend">
              ${Object.entries(CATEGORY_LABELS)
                .map(
                  ([cat, label]) => `
                <span class="legend-item">
                  <span class="legend-dot" style="background:${CATEGORY_COLORS[cat as ElementCategory]}"></span>
                  ${label}
                </span>`
                )
                .join('')}
            </div>
          </div>
          <div class="spectrum-panel">
            ${this.renderSpectrumPanel()}
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  private renderPeriodicTable(): string {
    const cells: string[] = [];
    const grid: (Element | null)[][] = Array.from({ length: 10 }, () => Array(18).fill(null));

    ELEMENTS.forEach((el) => {
      if (el.period <= 7 && el.group >= 1 && el.group <= 18) {
        grid[el.period - 1][el.group - 1] = el;
      } else if (el.period === 8) {
        const lanthIndex = el.atomicNumber - 57;
        grid[8][2 + lanthIndex] = el;
      } else if (el.period === 9) {
        const actIndex = el.atomicNumber - 89;
        grid[9][2 + actIndex] = el;
      }
    });

    const laPlaceholder = ELEMENTS.find((e) => e.symbol === 'La');
    const acPlaceholder = ELEMENTS.find((e) => e.symbol === 'Ac');

    for (let period = 0; period < 10; period++) {
      for (let group = 0; group < 18; group++) {
        const el = grid[period][group];
        if (el) {
          const catColor = CATEGORY_COLORS[el.category];
          cells.push(`
            <button
              class="element-cell"
              data-symbol="${el.symbol}"
              style="grid-column:${group + 1};grid-row:${period + 1};--cat-color:${catColor}"
              title="${el.frenchName} (Z=${el.atomicNumber})"
            >
              <span class="el-number">${el.atomicNumber}</span>
              <span class="el-symbol">${el.symbol}</span>
              <span class="el-name">${el.frenchName}</span>
            </button>
          `);
        }
      }
    }

    if (laPlaceholder) {
      cells.push(`
        <button
          class="element-cell element-placeholder"
          data-symbol="La"
          style="grid-column:3;grid-row:6;--cat-color:${CATEGORY_COLORS.lanthanide}"
          title="Lanthanides (57-71) — voir ci-dessous"
        >
          <span class="el-number">57-71</span>
          <span class="el-symbol">La-Lu</span>
          <span class="el-name">Lanthanides</span>
        </button>
      `);
    }
    if (acPlaceholder) {
      cells.push(`
        <button
          class="element-cell element-placeholder"
          data-symbol="Ac"
          style="grid-column:3;grid-row:7;--cat-color:${CATEGORY_COLORS.actinide}"
          title="Actinides (89-103) — voir ci-dessous"
        >
          <span class="el-number">89-103</span>
          <span class="el-symbol">Ac-Lr</span>
          <span class="el-name">Actinides</span>
        </button>
      `);
    }

    return cells.join('');
  }

  private getSpectrumRange(): { min: number; max: number } {
    if (this.spectrumMode === 'full') {
      return { min: UV_MIN, max: IR_MAX };
    }
    return { min: VISIBLE_MIN, max: VISIBLE_MAX };
  }

  private renderSpectrumPanel(): string {
    if (!this.selectedElement) {
      return `
        <div class="spectrum-empty">
          <div class="spectrum-empty-icon">🔬</div>
          <h3>Sélectionnez un élément</h3>
          <p>Cliquez sur une case du tableau périodique pour découvrir les raies d'émission caractéristiques de l'élément.</p>
          <div class="spectrum-hint">
            <span>💡</span> Chaque élément possède une "empreinte lumineuse" unique,
            utilisée en astrophysique pour identifier la composition des étoiles.
          </div>
        </div>
      `;
    }

    const el = this.selectedElement;
    const { min, max } = this.getSpectrumRange();
    const range = max - min;

    const uvLines = el.lines.filter((l) => l.wavelength < VISIBLE_MIN);
    const visibleLines = el.lines.filter((l) => l.wavelength >= VISIBLE_MIN && l.wavelength <= VISIBLE_MAX);
    const irLines = el.lines.filter((l) => l.wavelength > VISIBLE_MAX);

    // Labels de l'axe des longueurs d'onde
    const axisLabels = this.spectrumMode === 'full'
      ? [
          { pos: 0, label: `${UV_MIN}` },
          { pos: (200 - UV_MIN) / range, label: '200' },
          { pos: (UV_MAX - UV_MIN) / range, label: `${UV_MAX} UV` },
          { pos: (500 - UV_MIN) / range, label: '500' },
          { pos: (VISIBLE_MAX - UV_MIN) / range, label: `${VISIBLE_MAX}` },
          { pos: (1000 - UV_MIN) / range, label: '1000' },
          { pos: (1500 - UV_MIN) / range, label: '1500' },
          { pos: 1, label: `${IR_MAX} IR` },
        ]
      : [
          { pos: 0, label: `${VISIBLE_MIN} nm` },
          { pos: (400 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '400' },
          { pos: (450 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '450' },
          { pos: (500 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '500' },
          { pos: (550 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '550' },
          { pos: (600 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '600' },
          { pos: (650 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '650' },
          { pos: (700 - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN), label: '700' },
          { pos: 1, label: `${VISIBLE_MAX} nm` },
        ];

    // Labels de domaine
    const domainLabels = this.spectrumMode === 'full'
      ? `
        <div class="spectrum-domain-bar">
          <div class="domain-section domain-uv" style="width:${((UV_MAX - UV_MIN) / range) * 100}%">
            <span>⬤ UV</span>
          </div>
          <div class="domain-section domain-visible" style="width:${((VISIBLE_MAX - VISIBLE_MIN) / range) * 100}%">
            <span>Visible</span>
          </div>
          <div class="domain-section domain-ir" style="width:${((IR_MAX - IR_MIN) / range) * 100}%">
            <span>IR ⬤</span>
          </div>
        </div>
      `
      : `
        <div class="spectrum-domain-labels">
          <span style="left:0%">Violet</span>
          <span style="left:14%">Bleu</span>
          <span style="left:30%">Vert</span>
          <span style="left:50%">Jaune</span>
          <span style="left:65%">Orange</span>
          <span style="left:80%">Rouge</span>
        </div>
      `;

    return `
      <div class="spectrum-detail">
        <div class="spectrum-element-header" style="--el-color:${el.color}">
          <div class="spectrum-element-badge" style="background:${CATEGORY_COLORS[el.category]}">
            <span class="badge-number">${el.atomicNumber}</span>
            <span class="badge-symbol">${el.symbol}</span>
          </div>
          <div class="spectrum-element-title">
            <h3>${el.frenchName}</h3>
            <span class="spectrum-element-en">${el.name}</span>
            <span class="spectrum-element-cat">${CATEGORY_LABELS[el.category]}</span>
          </div>
        </div>

        <p class="spectrum-description">${el.description}</p>

        <div class="spectrum-mode-toggle">
          <button class="mode-btn ${this.spectrumMode === 'visible' ? 'active' : ''}" data-mode="visible">
            🌈 Visible
          </button>
          <button class="mode-btn ${this.spectrumMode === 'full' ? 'active' : ''}" data-mode="full">
            🔭 UV + Visible + IR
          </button>
        </div>

        <div class="spectrum-display">
          <h4>Spectre d'émission ${this.spectrumMode === 'full' ? `(${UV_MIN}–${IR_MAX} nm)` : `(${VISIBLE_MIN}–${VISIBLE_MAX} nm)`}</h4>
          <canvas class="spectrum-canvas"></canvas>
          <div class="spectrum-wavelengths">
            ${axisLabels.map((l) => `<span style="left:${l.pos * 100}%">${l.label}</span>`).join('')}
          </div>
          ${domainLabels}
        </div>

        ${
          this.spectrumMode === 'full'
            ? `<div class="domain-descriptions">
                <div class="domain-desc" style="border-left-color:${DOMAIN_COLORS.UV}">
                  <strong style="color:${DOMAIN_COLORS.UV}">⬤ UV</strong> ${DOMAIN_DESCRIPTIONS.UV}
                </div>
                <div class="domain-desc" style="border-left-color:${DOMAIN_COLORS.IR}">
                  <strong style="color:${DOMAIN_COLORS.IR}">⬤ IR</strong> ${DOMAIN_DESCRIPTIONS.IR}
                </div>
              </div>`
            : ''
        }

        <div class="spectrum-lines-list">
          <h4>Raies d'émission (${el.lines.length})</h4>
          <div class="lines-grid">
            ${el.lines
              .map((line) => {
                const domain = getDomain(line.wavelength);
                const color = this.spectrumMode === 'full'
                  ? wavelengthToExtendedHex(line.wavelength)
                  : domain === 'visible' ? wavelengthToHex(line.wavelength) : DOMAIN_COLORS[domain];
                const domainBadge = domain !== 'visible'
                  ? `<span class="line-domain" style="background:${DOMAIN_COLORS[domain]}22;color:${DOMAIN_COLORS[domain]};border:1px solid ${DOMAIN_COLORS[domain]}44">${domain}</span>`
                  : '';
                const inRange = line.wavelength >= min && line.wavelength <= max;
                return `
                  <div class="line-item ${!inRange ? 'line-out-of-range' : ''}">
                    <span class="line-swatch" style="background:${color};box-shadow:0 0 8px ${color}"></span>
                    <span class="line-wl">${line.wavelength.toFixed(2)} nm</span>
                    ${domainBadge}
                    ${line.label ? `<span class="line-label">${line.label}</span>` : ''}
                    <span class="line-intensity" title="Intensité relative">
                      <span class="intensity-bar" style="width:${line.intensity * 100}%;background:${color}"></span>
                    </span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="spectrum-domain-summary">
            <span class="domain-chip" style="background:${DOMAIN_COLORS.UV}22;color:${DOMAIN_COLORS.UV}">UV: ${uvLines.length}</span>
            <span class="domain-chip" style="background:${DOMAIN_COLORS.visible}22;color:${DOMAIN_COLORS.visible}">Visible: ${visibleLines.length}</span>
            <span class="domain-chip" style="background:${DOMAIN_COLORS.IR}22;color:${DOMAIN_COLORS.IR}">IR: ${irLines.length}</span>
          </div>
        </div>

        <div class="spectrum-fact">
          <strong>Le saviez-vous ?</strong> Les raies d'émission d'un élément sont aussi uniques
          qu'une empreinte digitale. En comparant le spectre d'une étoile lointaine aux spectres
          connus, les astrophysiciens déterminent sa composition chimique à des années-lumière d'ici.
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.container.querySelectorAll('.element-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const symbol = (cell as HTMLElement).dataset.symbol!;
        this.selectedElement = ELEMENTS.find((e) => e.symbol === symbol) || null;

        this.container.querySelectorAll('.element-cell').forEach((c) =>
          c.classList.remove('selected')
        );
        cell.classList.add('selected');

        this.updateSpectrumPanel();
      });
    });

    // Toggle de mode spectre — délégation d'événement sur le panel
    this.container.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const modeBtn = target.closest('.mode-btn') as HTMLElement | null;
      if (modeBtn) {
        this.spectrumMode = (modeBtn.dataset.mode as SpectrumMode) || 'visible';
        this.updateSpectrumPanel();
      }
    });
  }

  private updateSpectrumPanel(): void {
    const panel = this.container.querySelector('.spectrum-panel')!;
    panel.innerHTML = this.renderSpectrumPanel();

    if (this.selectedElement) {
      this.spectrumCanvas = panel.querySelector('.spectrum-canvas');
      if (this.spectrumCanvas) {
        requestAnimationFrame(() => this.drawSpectrum());
      }
    }
  }

  private drawSpectrum(): void {
    if (!this.spectrumCanvas || !this.selectedElement) return;

    const canvas = this.spectrumCanvas;
    const panel = canvas.parentElement!;
    const width = panel.clientWidth - 32;
    const height = 140;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { min, max } = this.getSpectrumRange();
    const range = max - min;
    const isFull = this.spectrumMode === 'full';

    // Fond noir
    ctx.fillStyle = '#000005';
    ctx.fillRect(0, 0, width, height);

    // Bande de spectre continu en arrière-plan
    for (let x = 0; x < width; x++) {
      const wl = min + (x / width) * range;
      const [r, g, b] = isFull ? wavelengthToExtendedRGB(wl) : wavelengthToRGB(wl);
      ctx.fillStyle = `rgb(${Math.round(r * 0.1)},${Math.round(g * 0.1)},${Math.round(b * 0.1)})`;
      ctx.fillRect(x, 0, 1, height);
    }

    // Séparateurs de domaine (mode full)
    if (isFull) {
      const uvBoundaryX = ((VISIBLE_MIN - min) / range) * width;
      const irBoundaryX = ((VISIBLE_MAX - min) / range) * width;

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(uvBoundaryX, 0);
      ctx.lineTo(uvBoundaryX, height);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.beginPath();
      ctx.moveTo(irBoundaryX, 0);
      ctx.lineTo(irBoundaryX, height);
      ctx.stroke();
      ctx.setLineDash([]);

      // Labels de domaine sur le canvas
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(139, 92, 246, 0.7)';
      ctx.fillText('UV', uvBoundaryX / 2, 14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillText('VISIBLE', (uvBoundaryX + irBoundaryX) / 2, 14);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
      ctx.fillText('IR', (irBoundaryX + width) / 2, 14);
    }

    // Raies d'émission
    const el = this.selectedElement;
    el.lines.forEach((line) => {
      if (line.wavelength < min || line.wavelength > max) return;

      const x = ((line.wavelength - min) / range) * width;
      const [r, g, b] = isFull ? wavelengthToExtendedRGB(line.wavelength) : wavelengthToRGB(line.wavelength);
      const intensity = line.intensity;
      const domain = getDomain(line.wavelength);

      // Halo de la raie
      const lineWidth = 2 + intensity * 4;
      const gradient = ctx.createLinearGradient(x - lineWidth * 3, 0, x + lineWidth * 3, 0);
      gradient.addColorStop(0, `rgba(${r},${g},${b},0)`);
      gradient.addColorStop(0.5, `rgba(${r},${g},${b},${0.3 + intensity * 0.5})`);
      gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(x - lineWidth * 3, 0, lineWidth * 6, height);

      // Cœur de la raie
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.globalAlpha = 0.4 + intensity * 0.6;
      ctx.fillRect(x - lineWidth / 2, 0, lineWidth, height);
      ctx.globalAlpha = 1;

      // Ligne blanche au centre pour les raies très intenses
      if (intensity > 0.8) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(x - 0.5, 0, 1, height);
      }

      // Label de la raie
      if (line.label || intensity > 0.7) {
        ctx.fillStyle = domain === 'visible' ? 'rgba(255,255,255,0.7)' : `rgba(${r},${g},${b},0.9)`;
        ctx.font = '9px system-ui, sans-serif';
        ctx.textAlign = 'center';
        const label = line.label || `${line.wavelength.toFixed(0)}`;
        ctx.fillText(label, x, height - 6);
      }
    });

    // Graduations
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const step = isFull ? 200 : 50;
    const start = isFull ? 200 : 400;
    const end = isFull ? 2000 : 700;
    for (let wl = start; wl <= end; wl += step) {
      const x = ((wl - min) / range) * width;
      ctx.fillRect(x, height - 14, 1, 4);
    }

    // Bordure
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width, height);
  }

  destroy(): void {
    this.container.innerHTML = '';
  }
}
