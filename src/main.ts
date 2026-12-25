import './style.css';
import { ScientificZoomView } from './views/scientificZoomView';
import { SpectraView } from './views/spectraView';

type ViewName = 'scales' | 'spectra';

class App {
  private root: HTMLElement;
  private currentView: ViewName = 'scales';
  private scalesView: ScientificZoomView | null = null;
  private spectraView: SpectraView | null = null;
  private contentArea: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.root.innerHTML = `
      <div class="app">
        <header class="app-header">
          <div class="app-title">
            <span class="app-logo">⚛</span>
            <div>
              <h1>Hydrogène</h1>
              <span class="app-subtitle">Explorer l'Univers, de l'atome aux galaxies</span>
            </div>
          </div>
          <nav class="app-nav">
            <button class="nav-btn active" data-view="scales">
              <span class="nav-icon">🔬</span>
              Zoom scientifique
            </button>
            <button class="nav-btn" data-view="spectra">
              <span class="nav-icon">🌈</span>
              Signatures spectrales
            </button>
          </nav>
        </header>
        <main class="app-content"></main>
        <footer class="app-footer">
          <span>Hydrogène — Application éducative</span>
          <span>De l'infiniment petit à l'infiniment grand</span>
        </footer>
      </div>
    `;

    this.contentArea = this.root.querySelector('.app-content')!;
    this.bindNav();
    this.showView('scales');
  }

  private bindNav(): void {
    this.root.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = (btn as HTMLElement).dataset.view as ViewName;
        this.showView(view);
      });
    });
  }

  private showView(view: ViewName): void {
    if (view === this.currentView && this.contentArea.hasChildNodes()) return;

    this.currentView = view;

    // Mise à jour des boutons de navigation
    this.root.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', (btn as HTMLElement).dataset.view === view);
    });

    // Destruction de la vue précédente
    if (this.scalesView) {
      this.scalesView.destroy();
      this.scalesView = null;
    }
    if (this.spectraView) {
      this.spectraView.destroy();
      this.spectraView = null;
    }

    // Création de la nouvelle vue
    this.contentArea.innerHTML = '';
    if (view === 'scales') {
      this.scalesView = new ScientificZoomView(this.contentArea);
    } else {
      this.spectraView = new SpectraView(this.contentArea);
    }
  }
}

const root = document.getElementById('app');
if (root) {
  new App(root);
}
