export interface SpectralLine {
  wavelength: number; // en nanomètres
  intensity: number; // 0-1, intensité relative
  label?: string;
}

export interface Element {
  symbol: string;
  name: string;
  frenchName: string;
  atomicNumber: number;
  category: ElementCategory;
  group: number; // colonne du tableau périodique (1-18)
  period: number; // ligne (1-7)
  color: string; // couleur CPK ou représentative
  discoveryYear?: number;
  description: string;
  lines: SpectralLine[];
}

export type ElementCategory =
  | 'alcalin'
  | 'alcalino-terreux'
  | 'transition'
  | 'post-transition'
  | 'metalloide'
  | 'non-metal'
  | 'halogene'
  | 'gaz-noble'
  | 'lanthanide'
  | 'actinide';

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  alcalin: 'Métal alcalin',
  'alcalino-terreux': 'Métal alcalino-terreux',
  transition: 'Métal de transition',
  'post-transition': 'Métal poor',
  metalloide: 'Métalloïde',
  'non-metal': 'Non-métal',
  halogene: 'Halogène',
  'gaz-noble': 'Gaz noble',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
};

export const CATEGORY_COLORS: Record<ElementCategory, string> = {
  alcalin: '#ff6b6b',
  'alcalino-terreux': '#ffa94d',
  transition: '#ffd43b',
  'post-transition': '#a9e34b',
  metalloide: '#38d9a9',
  'non-metal': '#4dabf7',
  halogene: '#9775fa',
  'gaz-noble': '#f783ac',
  lanthanide: '#da77f2',
  actinide: '#e599f7',
};

export const ELEMENTS: Element[] = [
  {
    symbol: 'H',
    name: 'Hydrogen',
    frenchName: 'Hydrogène',
    atomicNumber: 1,
    category: 'non-metal',
    group: 1,
    period: 1,
    color: '#ffffff',
    discoveryYear: 1766,
    description: "L'élément le plus abondant de l'univers (75% de la masse). Carburant des étoiles par fusion nucléaire.",
    lines: [
      { wavelength: 410.17, intensity: 0.3, label: 'Hδ' },
      { wavelength: 434.05, intensity: 0.5, label: 'Hγ' },
      { wavelength: 486.13, intensity: 0.7, label: 'Hβ' },
      { wavelength: 656.28, intensity: 1.0, label: 'Hα' },
    ],
  },
  {
    symbol: 'He',
    name: 'Helium',
    frenchName: 'Hélium',
    atomicNumber: 2,
    category: 'gaz-noble',
    group: 18,
    period: 1,
    color: '#ffc0cb',
    discoveryYear: 1868,
    description: 'Découvert dans le spectre solaire avant d\'être trouvé sur Terre. Deuxième élément le plus abondant de l\'univers.',
    lines: [
      { wavelength: 447.15, intensity: 0.6 },
      { wavelength: 471.31, intensity: 0.4 },
      { wavelength: 492.19, intensity: 0.5 },
      { wavelength: 501.57, intensity: 0.5 },
      { wavelength: 587.56, intensity: 1.0, label: 'D3' },
      { wavelength: 667.82, intensity: 0.6 },
      { wavelength: 706.52, intensity: 0.7 },
    ],
  },
  {
    symbol: 'Li',
    name: 'Lithium',
    frenchName: 'Lithium',
    atomicNumber: 3,
    category: 'alcalin',
    group: 1,
    period: 2,
    color: '#ccccff',
    discoveryYear: 1817,
    description: 'Métal le plus léger. Utilisé dans les batteries rechargeables et certains traitements psychiatriques.',
    lines: [
      { wavelength: 460.29, intensity: 0.3 },
      { wavelength: 610.36, intensity: 0.4 },
      { wavelength: 670.78, intensity: 1.0, label: 'Doublet' },
    ],
  },
  {
    symbol: 'C',
    name: 'Carbon',
    frenchName: 'Carbone',
    atomicNumber: 6,
    category: 'non-metal',
    group: 14,
    period: 2,
    color: '#909090',
    description: 'Base de la chimie organique et de toute vie connue. Forme le diamant, le graphite, et les molécules du vivant.',
    lines: [
      { wavelength: 426.73, intensity: 0.3 },
      { wavelength: 478.23, intensity: 0.3 },
      { wavelength: 505.24, intensity: 0.5 },
      { wavelength: 538.03, intensity: 0.4 },
      { wavelength: 657.81, intensity: 0.6 },
      { wavelength: 833.52, intensity: 0.5 },
    ],
  },
  {
    symbol: 'N',
    name: 'Nitrogen',
    frenchName: 'Azote',
    atomicNumber: 7,
    category: 'non-metal',
    group: 15,
    period: 2,
    color: '#3050f8',
    description: 'Constituant principal de l\'atmosphère terrestre (78%). Essentiel aux protéines et à l\'ADN.',
    lines: [
      { wavelength: 399.50, intensity: 0.5 },
      { wavelength: 414.40, intensity: 0.3 },
      { wavelength: 493.51, intensity: 0.4 },
      { wavelength: 575.25, intensity: 0.3 },
      { wavelength: 648.20, intensity: 0.6 },
      { wavelength: 742.36, intensity: 0.4 },
      { wavelength: 868.03, intensity: 0.5 },
    ],
  },
  {
    symbol: 'O',
    name: 'Oxygen',
    frenchName: 'Oxygène',
    atomicNumber: 8,
    category: 'non-metal',
    group: 16,
    period: 2,
    color: '#ff0d0d',
    description: 'Essentiel à la respiration cellulaire. Produit par la photosynthèse. Troisième élément le plus abondant de l\'univers.',
    lines: [
      { wavelength: 436.81, intensity: 0.3 },
      { wavelength: 463.88, intensity: 0.4 },
      { wavelength: 533.49, intensity: 0.3 },
      { wavelength: 615.82, intensity: 0.5 },
      { wavelength: 645.60, intensity: 0.6 },
      { wavelength: 777.42, intensity: 1.0, label: 'Triplet' },
      { wavelength: 844.64, intensity: 0.8 },
    ],
  },
  {
    symbol: 'Na',
    name: 'Sodium',
    frenchName: 'Sodium',
    atomicNumber: 11,
    category: 'alcalin',
    group: 1,
    period: 3,
    color: '#ab5cf2',
    discoveryYear: 1807,
    description: 'Responsable de la couleur jaune des lampadaires urbains. Doublet caractéristique à 589 nm.',
    lines: [
      { wavelength: 568.82, intensity: 0.3 },
      { wavelength: 589.00, intensity: 1.0, label: 'D2' },
      { wavelength: 589.59, intensity: 0.9, label: 'D1' },
      { wavelength: 615.42, intensity: 0.3 },
      { wavelength: 818.33, intensity: 0.4 },
      { wavelength: 819.48, intensity: 0.4 },
    ],
  },
  {
    symbol: 'Mg',
    name: 'Magnesium',
    frenchName: 'Magnésium',
    atomicNumber: 12,
    category: 'alcalino-terreux',
    group: 2,
    period: 3,
    color: '#8aff00',
    description: 'Brûle d\'une flamme blanche éblouissante. Centre de la molécule de chlorophylle.',
    lines: [
      { wavelength: 383.83, intensity: 0.5 },
      { wavelength: 470.30, intensity: 0.4 },
      { wavelength: 518.36, intensity: 1.0, label: 'b (Mg I)' },
      { wavelength: 552.84, intensity: 0.6 },
      { wavelength: 571.11, intensity: 0.4 },
    ],
  },
  {
    symbol: 'Al',
    name: 'Aluminium',
    frenchName: 'Aluminium',
    atomicNumber: 13,
    category: 'post-transition',
    group: 13,
    period: 3,
    color: '#a8a8a8',
    description: 'Métal le plus abondant de la croûte terrestre. Léger et résistant à la corrosion.',
    lines: [
      { wavelength: 396.15, intensity: 1.0 },
      { wavelength: 394.40, intensity: 0.8 },
      { wavelength: 669.60, intensity: 0.3 },
      { wavelength: 699.30, intensity: 0.3 },
    ],
  },
  {
    symbol: 'Si',
    name: 'Silicon',
    frenchName: 'Silicium',
    atomicNumber: 14,
    category: 'metalloide',
    group: 14,
    period: 3,
    color: '#f0c8a0',
    description: 'Base de l\'industrie des semi-conducteurs et des puces électroniques. Second élément le plus abondant de la croûte terrestre.',
    lines: [
      { wavelength: 390.55, intensity: 0.8 },
      { wavelength: 452.59, intensity: 0.5 },
      { wavelength: 634.71, intensity: 0.6 },
      { wavelength: 637.14, intensity: 0.5 },
      { wavelength: 288.16, intensity: 1.0 },
    ],
  },
  {
    symbol: 'Ca',
    name: 'Calcium',
    frenchName: 'Calcium',
    atomicNumber: 20,
    category: 'alcalino-terreux',
    group: 2,
    period: 4,
    color: '#3dff00',
    description: 'Essentiel aux os et aux dents. Ses raies H et K sont parmi les plus étudiées en astrophysique.',
    lines: [
      { wavelength: 393.37, intensity: 1.0, label: 'K (Ca II)' },
      { wavelength: 396.85, intensity: 0.9, label: 'H (Ca II)' },
      { wavelength: 422.67, intensity: 0.8, label: 'Ca I' },
      { wavelength: 616.22, intensity: 0.4 },
      { wavelength: 649.38, intensity: 0.3 },
    ],
  },
  {
    symbol: 'Fe',
    name: 'Iron',
    frenchName: 'Fer',
    atomicNumber: 26,
    category: 'transition',
    group: 8,
    period: 4,
    color: '#e06633',
    description: 'Élément le plus stable (courbe de Booth). Forgé dans le cœur des étoiles massives. Responsable du champ magnétique terrestre.',
    lines: [
      { wavelength: 371.99, intensity: 0.8 },
      { wavelength: 373.49, intensity: 0.7 },
      { wavelength: 382.04, intensity: 0.6 },
      { wavelength: 386.00, intensity: 0.9 },
      { wavelength: 438.35, intensity: 0.8 },
      { wavelength: 527.04, intensity: 0.7 },
      { wavelength: 532.80, intensity: 0.6 },
    ],
  },
  {
    symbol: 'Cu',
    name: 'Copper',
    frenchName: 'Cuivre',
    atomicNumber: 29,
    category: 'transition',
    group: 11,
    period: 4,
    color: '#c88023',
    description: 'Excellent conducteur électrique. Utilisé depuis l\'Antiquité (âge du bronze).',
    lines: [
      { wavelength: 324.75, intensity: 1.0 },
      { wavelength: 327.40, intensity: 0.9 },
      { wavelength: 510.55, intensity: 0.4 },
      { wavelength: 515.32, intensity: 0.3 },
      { wavelength: 521.82, intensity: 0.5 },
      { wavelength: 578.21, intensity: 0.3 },
    ],
  },
  {
    symbol: 'Sr',
    name: 'Strontium',
    frenchName: 'Strontium',
    atomicNumber: 38,
    category: 'alcalino-terreux',
    group: 2,
    period: 5,
    color: '#cc0000',
    description: 'Donne la couleur rouge vif aux feux d\'artifice et aux fusées de détresse.',
    lines: [
      { wavelength: 407.77, intensity: 0.8 },
      { wavelength: 421.55, intensity: 0.9 },
      { wavelength: 460.73, intensity: 1.0 },
      { wavelength: 496.22, intensity: 0.5 },
      { wavelength: 646.77, intensity: 0.4 },
    ],
  },
  {
    symbol: 'Ba',
    name: 'Barium',
    frenchName: 'Baryum',
    atomicNumber: 56,
    category: 'alcalino-terreux',
    group: 2,
    period: 6,
    color: '#00ff00',
    description: 'Utilisé en imagerie médicale (repas baryté). Donne la couleur verte aux feux d\'artifice.',
    lines: [
      { wavelength: 455.40, intensity: 1.0 },
      { wavelength: 493.41, intensity: 0.7 },
      { wavelength: 553.55, intensity: 0.5 },
      { wavelength: 614.17, intensity: 0.6 },
    ],
  },
  {
    symbol: 'Ne',
    name: 'Neon',
    frenchName: 'Néon',
    atomicNumber: 10,
    category: 'gaz-noble',
    group: 18,
    period: 2,
    color: '#ff8c00',
    discoveryYear: 1898,
    description: 'Célèbre pour les enseignes lumineuse rouge-orangée. Gaz noble découvert par Ramsay et Travers.',
    lines: [
      { wavelength: 540.06, intensity: 0.5 },
      { wavelength: 585.25, intensity: 0.8 },
      { wavelength: 588.19, intensity: 0.6 },
      { wavelength: 594.48, intensity: 0.7 },
      { wavelength: 607.43, intensity: 0.6 },
      { wavelength: 614.31, intensity: 0.8 },
      { wavelength: 626.65, intensity: 0.7 },
      { wavelength: 633.44, intensity: 0.5 },
      { wavelength: 638.30, intensity: 0.9 },
      { wavelength: 650.65, intensity: 1.0 },
      { wavelength: 667.83, intensity: 0.6 },
      { wavelength: 692.95, intensity: 0.7 },
      { wavelength: 703.24, intensity: 1.0 },
    ],
  },
  {
    symbol: 'Ar',
    name: 'Argon',
    frenchName: 'Argon',
    atomicNumber: 18,
    category: 'gaz-noble',
    group: 18,
    period: 3,
    color: '#87ceeb',
    discoveryYear: 1894,
    description: 'Gaz noble le plus abondant de l\'atmosphère (~1%). Utilisé dans l\'éclairage et la soudure.',
    lines: [
      { wavelength: 415.86, intensity: 0.4 },
      { wavelength: 420.07, intensity: 0.5 },
      { wavelength: 451.07, intensity: 0.3 },
      { wavelength: 696.54, intensity: 1.0 },
      { wavelength: 706.72, intensity: 0.7 },
      { wavelength: 714.70, intensity: 0.5 },
      { wavelength: 727.29, intensity: 0.6 },
      { wavelength: 738.37, intensity: 0.5 },
      { wavelength: 750.39, intensity: 0.8 },
      { wavelength: 763.51, intensity: 0.9 },
      { wavelength: 794.82, intensity: 0.7 },
      { wavelength: 800.62, intensity: 0.6 },
      { wavelength: 811.53, intensity: 1.0 },
      { wavelength: 826.45, intensity: 0.6 },
      { wavelength: 840.82, intensity: 0.7 },
      { wavelength: 842.46, intensity: 0.5 },
      { wavelength: 852.14, intensity: 0.6 },
      { wavelength: 866.79, intensity: 0.5 },
    ],
  },
  {
    symbol: 'Kr',
    name: 'Krypton',
    frenchName: 'Krypton',
    atomicNumber: 36,
    category: 'gaz-noble',
    group: 18,
    period: 4,
    color: '#90ee90',
    discoveryYear: 1898,
    description: 'Gaz noble utilisé dans certains lasers et éclairages à haute efficacité.',
    lines: [
      { wavelength: 431.96, intensity: 0.5 },
      { wavelength: 435.55, intensity: 0.4 },
      { wavelength: 437.61, intensity: 0.3 },
      { wavelength: 446.37, intensity: 0.4 },
      { wavelength: 450.24, intensity: 0.3 },
      { wavelength: 557.03, intensity: 0.6 },
      { wavelength: 587.09, intensity: 1.0 },
      { wavelength: 758.74, intensity: 0.5 },
      { wavelength: 769.45, intensity: 0.6 },
      { wavelength: 785.48, intensity: 0.5 },
      { wavelength: 805.95, intensity: 0.4 },
      { wavelength: 810.44, intensity: 0.4 },
      { wavelength: 819.00, intensity: 0.3 },
      { wavelength: 826.32, intensity: 0.3 },
      { wavelength: 877.68, intensity: 0.3 },
    ],
  },
  {
    symbol: 'Xe',
    name: 'Xenon',
    frenchName: 'Xénon',
    atomicNumber: 54,
    category: 'gaz-noble',
    group: 18,
    period: 5,
    color: '#add8e6',
    discoveryYear: 1898,
    description: 'Utilisé dans les phares automobiles (lampes au xénon) et la propulsion ionique des sondes spatiales.',
    lines: [
      { wavelength: 450.10, intensity: 0.4 },
      { wavelength: 452.70, intensity: 0.3 },
      { wavelength: 462.43, intensity: 0.5 },
      { wavelength: 473.42, intensity: 0.4 },
      { wavelength: 482.97, intensity: 0.6 },
      { wavelength: 504.50, intensity: 0.4 },
      { wavelength: 551.54, intensity: 0.5 },
      { wavelength: 556.85, intensity: 0.4 },
      { wavelength: 595.64, intensity: 0.3 },
      { wavelength: 619.29, intensity: 0.4 },
      { wavelength: 823.16, intensity: 0.7 },
      { wavelength: 828.01, intensity: 1.0 },
      { wavelength: 881.94, intensity: 0.6 },
      { wavelength: 895.23, intensity: 0.5 },
      { wavelength: 904.55, intensity: 0.4 },
      { wavelength: 916.27, intensity: 0.3 },
      { wavelength: 979.97, intensity: 0.3 },
    ],
  },
  {
    symbol: 'Hg',
    name: 'Mercury',
    frenchName: 'Mercure',
    atomicNumber: 80,
    category: 'transition',
    group: 12,
    period: 6,
    color: '#b8b8b8',
    description: 'Seul métal liquide à température ambiante. Utilisé dans les lampes fluorescentes et anciens thermomètres.',
    lines: [
      { wavelength: 404.66, intensity: 0.8, label: 'Violette' },
      { wavelength: 435.83, intensity: 1.0, label: 'Bleue' },
      { wavelength: 546.07, intensity: 1.0, label: 'Verte' },
      { wavelength: 576.96, intensity: 0.7, label: 'Jaune' },
      { wavelength: 579.07, intensity: 0.7, label: 'Jaune' },
    ],
  },
  {
    symbol: 'Ti',
    name: 'Titanium',
    frenchName: 'Titane',
    atomicNumber: 22,
    category: 'transition',
    group: 4,
    period: 4,
    color: '#b8c4d0',
    description: 'Métal aussi résistant que l\'acier mais 45% plus léger. Utilisé en aérospatiale et implants médicaux.',
    lines: [
      { wavelength: 365.35, intensity: 0.7 },
      { wavelength: 393.98, intensity: 0.6 },
      { wavelength: 398.18, intensity: 0.8 },
      { wavelength: 453.39, intensity: 0.5 },
      { wavelength: 498.17, intensity: 0.6 },
      { wavelength: 512.92, intensity: 1.0 },
      { wavelength: 517.27, intensity: 0.7 },
    ],
  },
];

export const VISIBLE_MIN = 380; // nm
export const VISIBLE_MAX = 750; // nm

export function wavelengthToRGB(wavelength: number): [number, number, number] {
  let r = 0,
    g = 0,
    b = 0;

  if (wavelength >= 380 && wavelength < 440) {
    r = -(wavelength - 440) / (440 - 380);
    b = 1;
  } else if (wavelength >= 440 && wavelength < 490) {
    g = (wavelength - 440) / (490 - 440);
    b = 1;
  } else if (wavelength >= 490 && wavelength < 510) {
    g = 1;
    b = -(wavelength - 510) / (510 - 490);
  } else if (wavelength >= 510 && wavelength < 580) {
    r = (wavelength - 510) / (580 - 510);
    g = 1;
  } else if (wavelength >= 580 && wavelength < 645) {
    r = 1;
    g = -(wavelength - 645) / (645 - 580);
  } else if (wavelength >= 645 && wavelength <= 750) {
    r = 1;
  }

  let factor = 1;
  if (wavelength >= 380 && wavelength < 420) {
    factor = 0.3 + (0.7 * (wavelength - 380)) / (420 - 380);
  } else if (wavelength > 700 && wavelength <= 750) {
    factor = 0.3 + (0.7 * (750 - wavelength)) / (750 - 700);
  }

  const gamma = 0.8;
  return [
    Math.round(255 * Math.pow(r * factor, gamma)),
    Math.round(255 * Math.pow(g * factor, gamma)),
    Math.round(255 * Math.pow(b * factor, gamma)),
  ];
}

export function wavelengthToHex(wavelength: number): string {
  const [r, g, b] = wavelengthToRGB(wavelength);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
