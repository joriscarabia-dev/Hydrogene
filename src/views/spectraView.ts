import {
  ELEMENTS,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  VISIBLE_MIN,
  VISIBLE_MAX,
  wavelengthToHex,
  wavelengthToRGB,
  type Element,
  type ElementCategory,
} from '../data/elements';

export class SpectraView {
  private container: HTMLElement;
  private selectedElement: Element | null = null;
  private spectrumCanvas: HTMLCanvasElement | null = null;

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
    // Grille 18 colonnes × 10 lignes (7 principales + séparateur + lanthanides + actinides)
    const cells: string[] = [];
    const grid: (Element | null)[][] = Array.from({ length: 10 }, () => Array(18).fill(null));

    ELEMENTS.forEach((el) => {
      if (el.period <= 7 && el.group >= 1 && el.group <= 18) {
        // Tableau principal
        grid[el.period - 1][el.group - 1] = el;
      } else if (el.period === 8) {
        // Lanthanides : ligne 9 (index 8), colonnes 3-17
        const lanthIndex = el.atomicNumber - 57; // 0-14
        grid[8][2 + lanthIndex] = el;
      } else if (el.period === 9) {
        // Actinides : ligne 10 (index 9), colonnes 3-17
        const actIndex = el.atomicNumber - 89; // 0-14
        grid[9][2 + actIndex] = el;
      }
    });

    // Placeholders pour les lanthanides/actinides dans le tableau principal
    // La (57) en période 6 groupe 3, Ac (89) en période 7 groupe 3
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

    // Ajouter les marqueurs de renvoi pour lanthanides/actinides dans le tableau principal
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
    const uvLines = el.lines.filter((l) => l.wavelength < VISIBLE_MIN);
    const irLines = el.lines.filter((l) => l.wavelength > VISIBLE_MAX);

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

        <div class="spectrum-display">
          <h4>Spectre d'émission</h4>
          <canvas class="spectrum-canvas"></canvas>
          <div class="spectrum-wavelengths">
            <span>${VISIBLE_MIN} nm</span>
            <span>400</span>
            <span>450</span>
            <span>500</span>
            <span>550</span>
            <span>600</span>
            <span>650</span>
            <span>700</span>
            <span>${VISIBLE_MAX} nm</span>
          </div>
          <div class="spectrum-domain-labels">
            <span style="left:0%">UV</span>
            <span style="left:2%">Violet</span>
            <span style="left:14%">Bleu</span>
            <span style="left:30%">Vert</span>
            <span style="left:50%">Jaune</span>
            <span style="left:65%">Orange</span>
            <span style="left:80%">Rouge</span>
          </div>
        </div>

        <div class="spectrum-lines-list">
          <h4>Raies d'émission (${el.lines.length})</h4>
          <div class="lines-grid">
            ${el.lines
              .map((line) => {
                const inVisible = line.wavelength >= VISIBLE_MIN && line.wavelength <= VISIBLE_MAX;
                const color = inVisible ? wavelengthToHex(line.wavelength) : '#666';
                const domain = line.wavelength < VISIBLE_MIN ? 'UV' : line.wavelength > VISIBLE_MAX ? 'IR' : '';
                return `
                  <div class="line-item">
                    <span class="line-swatch" style="background:${color};box-shadow:0 0 8px ${color}"></span>
                    <span class="line-wl">${line.wavelength.toFixed(2)} nm</span>
                    ${domain ? `<span class="line-domain">${domain}</span>` : ''}
                    ${line.label ? `<span class="line-label">${line.label}</span>` : ''}
                    <span class="line-intensity" title="Intensité relative">
                      <span class="intensity-bar" style="width:${line.intensity * 100}%;background:${color}"></span>
                    </span>
                  </div>
                `;
              })
              .join('')}
          </div>
          ${
            uvLines.length > 0 || irLines.length > 0
              ? `<div class="spectrum-out-of-range">
                  ${uvLines.length > 0 ? `<span>⬅ ${uvLines.length} raie(s) dans l'UV (&lt; ${VISIBLE_MIN} nm)</span>` : ''}
                  ${irLines.length > 0 ? `<span>${irLines.length} raie(s) dans l'IR (&gt; ${VISIBLE_MAX} nm) ➡</span>` : ''}
                </div>`
              : ''
          }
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

        // Mise à jour de la sélection visuelle
        this.container.querySelectorAll('.element-cell').forEach((c) =>
          c.classList.remove('selected')
        );
        cell.classList.add('selected');

        this.updateSpectrumPanel();
      });
    });
  }

  private updateSpectrumPanel(): void {
    const panel = this.container.querySelector('.spectrum-panel')!;
    panel.innerHTML = this.renderSpectrumPanel();

    if (this.selectedElement) {
      this.spectrumCanvas = panel.querySelector('.spectrum-canvas');
      if (this.spectrumCanvas) {
        // Attendre que le DOM soit à jour pour dessiner
        requestAnimationFrame(() => this.drawSpectrum());
      }
    }
  }

  private drawSpectrum(): void {
    if (!this.spectrumCanvas || !this.selectedElement) return;

    const canvas = this.spectrumCanvas;
    const panel = canvas.parentElement!;
    const width = panel.clientWidth - 32; // padding
    const height = 120;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fond noir (espace)
    ctx.fillStyle = '#000005';
    ctx.fillRect(0, 0, width, height);

    // Bande de spectre continu en arrière-plan (très sombre)
    const range = VISIBLE_MAX - VISIBLE_MIN;
    for (let x = 0; x < width; x++) {
      const wl = VISIBLE_MIN + (x / width) * range;
      const [r, g, b] = wavelengthToRGB(wl);
      ctx.fillStyle = `rgb(${Math.round(r * 0.08)},${Math.round(g * 0.08)},${Math.round(b * 0.08)})`;
      ctx.fillRect(x, 0, 1, height);
    }

    // Raies d'émission
    const el = this.selectedElement;
    el.lines.forEach((line) => {
      if (line.wavelength < VISIBLE_MIN || line.wavelength > VISIBLE_MAX) return;

      const x = ((line.wavelength - VISIBLE_MIN) / range) * width;
      const [r, g, b] = wavelengthToRGB(line.wavelength);
      const intensity = line.intensity;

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
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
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
    for (let wl = 400; wl <= 700; wl += 50) {
      const x = ((wl - VISIBLE_MIN) / range) * width;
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
