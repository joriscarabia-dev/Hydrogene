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
  group: number; // colonne du tableau périodique (1-18), 0 pour lanthanides/actinides
  period: number; // ligne (1-7), 8=lanthanides, 9=actinides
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
  'post-transition': 'Métal pauvre',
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

// Helper pour créer un élément rapidement
function el(
  symbol: string,
  name: string,
  frenchName: string,
  Z: number,
  category: ElementCategory,
  group: number,
  period: number,
  color: string,
  description: string,
  lines: SpectralLine[],
  discoveryYear?: number,
): Element {
  return { symbol, name, frenchName, atomicNumber: Z, category, group, period, color, description, lines, discoveryYear };
}

export const ELEMENTS: Element[] = [
  // === PÉRIODE 1 ===
  el('H', 'Hydrogen', 'Hydrogène', 1, 'non-metal', 1, 1, '#ffffff',
    "L'élément le plus abondant de l'univers (75% de la masse). Carburant des étoiles par fusion nucléaire.",
    [
      { wavelength: 410.17, intensity: 0.3, label: 'Hδ' },
      { wavelength: 434.05, intensity: 0.5, label: 'Hγ' },
      { wavelength: 486.13, intensity: 0.7, label: 'Hβ' },
      { wavelength: 656.28, intensity: 1.0, label: 'Hα' },
    ], 1766),
  el('He', 'Helium', 'Hélium', 2, 'gaz-noble', 18, 1, '#ffc0cb',
    "Découvert dans le spectre solaire avant d'être trouvé sur Terre. Deuxième élément le plus abondant de l'univers.",
    [
      { wavelength: 447.15, intensity: 0.6 },
      { wavelength: 471.31, intensity: 0.4 },
      { wavelength: 492.19, intensity: 0.5 },
      { wavelength: 501.57, intensity: 0.5 },
      { wavelength: 587.56, intensity: 1.0, label: 'D3' },
      { wavelength: 667.82, intensity: 0.6 },
      { wavelength: 706.52, intensity: 0.7 },
    ], 1868),

  // === PÉRIODE 2 ===
  el('Li', 'Lithium', 'Lithium', 3, 'alcalin', 1, 2, '#ccccff',
    'Métal le plus léger. Utilisé dans les batteries rechargeables et certains traitements psychiatriques.',
    [
      { wavelength: 460.29, intensity: 0.3 },
      { wavelength: 610.36, intensity: 0.4 },
      { wavelength: 670.78, intensity: 1.0, label: 'Doublet' },
    ], 1817),
  el('Be', 'Beryllium', 'Béryllium', 4, 'alcalino-terreux', 2, 2, '#c2ff00',
    'Métal léger et rigide, transparent aux rayons X. Utilisé en aérospatiale et dans les fenêtres de tubes RX.',
    [
      { wavelength: 234.86, intensity: 1.0 },
      { wavelength: 313.04, intensity: 0.6 },
      { wavelength: 313.21, intensity: 0.5 },
      { wavelength: 457.27, intensity: 0.3 },
      { wavelength: 503.07, intensity: 0.3 },
    ], 1798),
  el('B', 'Boron', 'Bore', 5, 'metalloide', 13, 2, '#ffb5b5',
    'Métalloïde essentiel à la vie végétale. Utilisé dans les détergents, les semi-conducteurs et les réacteurs nucléaires.',
    [
      { wavelength: 249.68, intensity: 1.0 },
      { wavelength: 249.77, intensity: 0.9 },
      { wavelength: 208.96, intensity: 0.5 },
      { wavelength: 518.36, intensity: 0.2 },
    ], 1808),
  el('C', 'Carbon', 'Carbone', 6, 'non-metal', 14, 2, '#909090',
    'Base de la chimie organique et de toute vie connue. Forme le diamant, le graphite, et les molécules du vivant.',
    [
      { wavelength: 426.73, intensity: 0.3 },
      { wavelength: 478.23, intensity: 0.3 },
      { wavelength: 505.24, intensity: 0.5 },
      { wavelength: 538.03, intensity: 0.4 },
      { wavelength: 657.81, intensity: 0.6 },
      { wavelength: 833.52, intensity: 0.5 },
    ]),
  el('N', 'Nitrogen', 'Azote', 7, 'non-metal', 15, 2, '#3050f8',
    "Constituant principal de l'atmosphère terrestre (78%). Essentiel aux protéines et à l'ADN.",
    [
      { wavelength: 399.50, intensity: 0.5 },
      { wavelength: 414.40, intensity: 0.3 },
      { wavelength: 493.51, intensity: 0.4 },
      { wavelength: 575.25, intensity: 0.3 },
      { wavelength: 648.20, intensity: 0.6 },
      { wavelength: 742.36, intensity: 0.4 },
      { wavelength: 868.03, intensity: 0.5 },
    ]),
  el('O', 'Oxygen', 'Oxygène', 8, 'non-metal', 16, 2, '#ff0d0d',
    "Essentiel à la respiration cellulaire. Produit par la photosynthèse. Troisième élément le plus abondant de l'univers.",
    [
      { wavelength: 436.81, intensity: 0.3 },
      { wavelength: 463.88, intensity: 0.4 },
      { wavelength: 533.49, intensity: 0.3 },
      { wavelength: 615.82, intensity: 0.5 },
      { wavelength: 645.60, intensity: 0.6 },
      { wavelength: 777.42, intensity: 1.0, label: 'Triplet' },
      { wavelength: 844.64, intensity: 0.8 },
    ]),
  el('F', 'Fluorine', 'Fluor', 9, 'halogene', 17, 2, '#90e050',
    'Élément le plus réactif et le plus électronégatif. Utilisé dans les dentifrices (fluorure) et le Teflon.',
    [
      { wavelength: 685.60, intensity: 0.6 },
      { wavelength: 703.73, intensity: 1.0 },
      { wavelength: 712.79, intensity: 0.8 },
      { wavelength: 731.10, intensity: 0.5 },
      { wavelength: 780.03, intensity: 0.4 },
    ], 1886),
  el('Ne', 'Neon', 'Néon', 10, 'gaz-noble', 18, 2, '#ff8c00',
    'Célèbre pour les enseignes lumineuses rouge-orangée. Gaz noble découvert par Ramsay et Travers.',
    [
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
    ], 1898),

  // === PÉRIODE 3 ===
  el('Na', 'Sodium', 'Sodium', 11, 'alcalin', 1, 3, '#ab5cf2',
    'Responsable de la couleur jaune des lampadaires urbains. Doublet caractéristique à 589 nm.',
    [
      { wavelength: 568.82, intensity: 0.3 },
      { wavelength: 589.00, intensity: 1.0, label: 'D2' },
      { wavelength: 589.59, intensity: 0.9, label: 'D1' },
      { wavelength: 615.42, intensity: 0.3 },
      { wavelength: 818.33, intensity: 0.4 },
      { wavelength: 819.48, intensity: 0.4 },
    ], 1807),
  el('Mg', 'Magnesium', 'Magnésium', 12, 'alcalino-terreux', 2, 3, '#8aff00',
    "Brûle d'une flamme blanche éblouissante. Centre de la molécule de chlorophylle.",
    [
      { wavelength: 383.83, intensity: 0.5 },
      { wavelength: 470.30, intensity: 0.4 },
      { wavelength: 518.36, intensity: 1.0, label: 'b (Mg I)' },
      { wavelength: 552.84, intensity: 0.6 },
      { wavelength: 571.11, intensity: 0.4 },
    ]),
  el('Al', 'Aluminium', 'Aluminium', 13, 'post-transition', 13, 3, '#a8a8a8',
    'Métal le plus abondant de la croûte terrestre. Léger et résistant à la corrosion.',
    [
      { wavelength: 396.15, intensity: 1.0 },
      { wavelength: 394.40, intensity: 0.8 },
      { wavelength: 669.60, intensity: 0.3 },
      { wavelength: 699.30, intensity: 0.3 },
    ]),
  el('Si', 'Silicon', 'Silicium', 14, 'metalloide', 14, 3, '#f0c8a0',
    "Base de l'industrie des semi-conducteurs et des puces électroniques. Second élément le plus abondant de la croûte terrestre.",
    [
      { wavelength: 288.16, intensity: 1.0 },
      { wavelength: 390.55, intensity: 0.8 },
      { wavelength: 452.59, intensity: 0.5 },
      { wavelength: 634.71, intensity: 0.6 },
      { wavelength: 637.14, intensity: 0.5 },
    ]),
  el('P', 'Phosphorus', 'Phosphore', 15, 'non-metal', 15, 3, '#ff8000',
    'Essentiel à l\'ADN et aux os. Découvert en 1669 par Hennig Brand en distillant de l\'urine. Brille dans le noir (phosphorescence).',
    [
      { wavelength: 253.56, intensity: 1.0 },
      { wavelength: 255.33, intensity: 0.9 },
      { wavelength: 213.55, intensity: 0.5 },
      { wavelength: 214.91, intensity: 0.5 },
    ], 1669),
  el('S', 'Sulfur', 'Soufre', 16, 'non-metal', 16, 3, '#ffff30',
    'Connu depuis l\'Antiquité (soufre des enfers). Utilisé dans les allumettes, les pneus (vulcanisation) et les acides.',
    [
      { wavelength: 180.73, intensity: 1.0 },
      { wavelength: 182.04, intensity: 0.9 },
      { wavelength: 469.40, intensity: 0.3 },
      { wavelength: 472.72, intensity: 0.3 },
      { wavelength: 545.39, intensity: 0.2 },
    ]),
  el('Cl', 'Chlorine', 'Chlore', 17, 'halogene', 17, 3, '#1ff01f',
    'Gaz toxique verdâtre utilisé pour désinfecter l\'eau. Composant du sel de table (NaCl) et du PVC.',
    [
      { wavelength: 479.45, intensity: 0.5 },
      { wavelength: 481.01, intensity: 0.5 },
      { wavelength: 725.66, intensity: 0.8 },
      { wavelength: 754.74, intensity: 0.6 },
      { wavelength: 822.98, intensity: 1.0 },
      { wavelength: 857.51, intensity: 0.7 },
    ], 1774),
  el('Ar', 'Argon', 'Argon', 18, 'gaz-noble', 18, 3, '#87ceeb',
    'Gaz noble le plus abondant de l\'atmosphère (~1%). Utilisé dans l\'éclairage et la soudure.',
    [
      { wavelength: 415.86, intensity: 0.4 },
      { wavelength: 420.07, intensity: 0.5 },
      { wavelength: 696.54, intensity: 1.0 },
      { wavelength: 706.72, intensity: 0.7 },
      { wavelength: 714.70, intensity: 0.5 },
      { wavelength: 750.39, intensity: 0.8 },
      { wavelength: 763.51, intensity: 0.9 },
      { wavelength: 811.53, intensity: 1.0 },
      { wavelength: 912.30, intensity: 0.4 },
    ], 1894),

  // === PÉRIODE 4 ===
  el('K', 'Potassium', 'Potassium', 19, 'alcalin', 1, 4, '#8f40f4',
    'Essentiel au fonctionnement cellulaire (pompe sodium-potassium). Donne la couleur violette aux feux d\'artifice.',
    [
      { wavelength: 404.41, intensity: 0.6 },
      { wavelength: 404.72, intensity: 0.5 },
      { wavelength: 766.49, intensity: 1.0, label: 'K I' },
      { wavelength: 769.90, intensity: 0.9, label: 'K I' },
    ], 1807),
  el('Ca', 'Calcium', 'Calcium', 20, 'alcalino-terreux', 2, 4, '#3dff00',
    'Essentiel aux os et aux dents. Ses raies H et K sont parmi les plus étudiées en astrophysique.',
    [
      { wavelength: 393.37, intensity: 1.0, label: 'K (Ca II)' },
      { wavelength: 396.85, intensity: 0.9, label: 'H (Ca II)' },
      { wavelength: 422.67, intensity: 0.8, label: 'Ca I' },
      { wavelength: 616.22, intensity: 0.4 },
      { wavelength: 649.38, intensity: 0.3 },
    ]),
  el('Sc', 'Scandium', 'Scandium', 21, 'transition', 3, 4, '#e6e6e6',
    'Métal de transition léger utilisé dans les alliages aérospatiaux et les lampes à halogénures métalliques.',
    [
      { wavelength: 391.18, intensity: 0.8 },
      { wavelength: 402.04, intensity: 1.0 },
      { wavelength: 424.68, intensity: 0.6 },
      { wavelength: 431.41, intensity: 0.5 },
    ], 1879),
  el('Ti', 'Titanium', 'Titane', 22, 'transition', 4, 4, '#b8c4d0',
    'Métal aussi résistant que l\'acier mais 45% plus léger. Utilisé en aérospatiale et implants médicaux.',
    [
      { wavelength: 365.35, intensity: 0.7 },
      { wavelength: 393.98, intensity: 0.6 },
      { wavelength: 398.18, intensity: 0.8 },
      { wavelength: 453.39, intensity: 0.5 },
      { wavelength: 498.17, intensity: 0.6 },
      { wavelength: 512.92, intensity: 1.0 },
      { wavelength: 517.27, intensity: 0.7 },
    ]),
  el('V', 'Vanadium', 'Vanadium', 23, 'transition', 5, 4, '#a6a6a6',
    'Métal utilisé pour durcir l\'acier (aciers à outils). Nommé d\'après la déesse scandinave Vanadis.',
    [
      { wavelength: 437.92, intensity: 0.8 },
      { wavelength: 438.47, intensity: 1.0 },
      { wavelength: 439.88, intensity: 0.7 },
      { wavelength: 292.40, intensity: 0.9 },
      { wavelength: 309.31, intensity: 0.8 },
    ], 1801),
  el('Cr', 'Chrome', 'Chrome', 24, 'transition', 6, 4, '#8a99c7',
    'Métal brillant résistant à la corrosion. Donne sa couleur rouge au rubis et verte à l\'émeraude.',
    [
      { wavelength: 425.43, intensity: 0.7 },
      { wavelength: 428.97, intensity: 1.0 },
      { wavelength: 429.00, intensity: 0.9 },
      { wavelength: 520.45, intensity: 0.5 },
      { wavelength: 520.60, intensity: 0.5 },
      { wavelength: 425.44, intensity: 0.6 },
    ], 1797),
  el('Mn', 'Manganese', 'Manganèse', 25, 'transition', 7, 4, '#9c7af0',
    'Essentiel au métabolisme. Utilisé dans les alliages d\'acier et les batteries alcalines.',
    [
      { wavelength: 403.08, intensity: 0.8 },
      { wavelength: 403.30, intensity: 0.7 },
      { wavelength: 403.45, intensity: 0.9 },
      { wavelength: 279.48, intensity: 1.0 },
      { wavelength: 280.11, intensity: 0.9 },
      { wavelength: 257.61, intensity: 0.8 },
    ], 1774),
  el('Fe', 'Iron', 'Fer', 26, 'transition', 8, 4, '#e06633',
    'Élément le plus stable (courbe de Booth). Forgé dans le cœur des étoiles massives. Responsable du champ magnétique terrestre.',
    [
      { wavelength: 371.99, intensity: 0.8 },
      { wavelength: 373.49, intensity: 0.7 },
      { wavelength: 382.04, intensity: 0.6 },
      { wavelength: 386.00, intensity: 0.9 },
      { wavelength: 438.35, intensity: 0.8 },
      { wavelength: 527.04, intensity: 0.7 },
      { wavelength: 532.80, intensity: 0.6 },
    ]),
  el('Co', 'Cobalt', 'Cobalt', 27, 'transition', 9, 4, '#f0a8a8',
    'Utilisé dans les superalliages, les aimants et les batteries lithium-ion. Donne le bleu au verre et à la céramique.',
    [
      { wavelength: 340.51, intensity: 1.0 },
      { wavelength: 345.35, intensity: 0.8 },
      { wavelength: 352.69, intensity: 0.9 },
      { wavelength: 341.23, intensity: 0.7 },
      { wavelength: 242.49, intensity: 0.6 },
    ], 1735),
  el('Ni', 'Nickel', 'Nickel', 28, 'transition', 10, 4, '#d0d0d0',
    'Résistant à la corrosion, utilisé dans l\'acier inoxydable et les pièces de monnaie. Allergène courant.',
    [
      { wavelength: 341.48, intensity: 1.0 },
      { wavelength: 352.45, intensity: 0.8 },
      { wavelength: 300.25, intensity: 0.7 },
      { wavelength: 232.00, intensity: 0.9 },
      { wavelength: 305.08, intensity: 0.6 },
    ], 1751),
  el('Cu', 'Copper', 'Cuivre', 29, 'transition', 11, 4, '#c88023',
    'Excellent conducteur électrique. Utilisé depuis l\'Antiquité (âge du bronze).',
    [
      { wavelength: 324.75, intensity: 1.0 },
      { wavelength: 327.40, intensity: 0.9 },
      { wavelength: 510.55, intensity: 0.4 },
      { wavelength: 515.32, intensity: 0.3 },
      { wavelength: 521.82, intensity: 0.5 },
      { wavelength: 578.21, intensity: 0.3 },
    ]),
  el('Zn', 'Zinc', 'Zinc', 30, 'transition', 12, 4, '#7d80b0',
    'Utilisé pour galvaniser l\'acier (protection anti-corrosion). Essentiel à de nombreuses enzymes.',
    [
      { wavelength: 213.86, intensity: 1.0 },
      { wavelength: 307.59, intensity: 0.6 },
      { wavelength: 330.26, intensity: 0.5 },
      { wavelength: 334.50, intensity: 0.7 },
      { wavelength: 481.05, intensity: 0.3 },
    ]),
  el('Ga', 'Gallium', 'Gallium', 31, 'post-transition', 13, 4, '#c2e0f0',
    'Métal qui fond dans la main (29,8°C). Utilisé dans les semi-conducteurs (GaAs) et les LED bleues.',
    [
      { wavelength: 294.36, intensity: 1.0 },
      { wavelength: 403.30, intensity: 0.6 },
      { wavelength: 417.21, intensity: 0.8 },
      { wavelength: 451.13, intensity: 0.4 },
    ], 1875),
  el('Ge', 'Germanium', 'Germanium', 32, 'metalloide', 14, 4, '#668899',
    'Semi-conducteur utilisé dans les premiers transistors et les fibres optiques.',
    [
      { wavelength: 265.12, intensity: 1.0 },
      { wavelength: 270.96, intensity: 0.7 },
      { wavelength: 275.46, intensity: 0.8 },
      { wavelength: 303.91, intensity: 0.5 },
      { wavelength: 422.66, intensity: 0.4 },
    ], 1886),
  el('As', 'Arsenic', 'Arsenic', 33, 'metalloide', 15, 4, '#bd80e3',
    'Métalloïde toxique célèbre. Utilisé en dopage des semi-conducteurs (GaAs).',
    [
      { wavelength: 193.70, intensity: 1.0 },
      { wavelength: 197.20, intensity: 0.9 },
      { wavelength: 228.81, intensity: 0.8 },
      { wavelength: 278.02, intensity: 0.5 },
      { wavelength: 349.26, intensity: 0.3 },
    ]),
  el('Se', 'Selenium', 'Sélénium', 34, 'non-metal', 16, 4, '#ffa100',
    'Oligo-élément essentiel (antioxydant). Utilisé dans les cellules photovoltaïques et les photcopieurs.',
    [
      { wavelength: 196.03, intensity: 1.0 },
      { wavelength: 203.99, intensity: 0.9 },
      { wavelength: 206.28, intensity: 0.8 },
      { wavelength: 204.00, intensity: 0.7 },
    ], 1817),
  el('Br', 'Bromine', 'Brome', 35, 'halogene', 17, 4, '#a62929',
    'Seul liquide non-métallique à température ambiante (avec le mercure). Utilisé dans les retardateurs de flamme.',
    [
      { wavelength: 470.49, intensity: 0.5 },
      { wavelength: 478.55, intensity: 0.4 },
      { wavelength: 827.84, intensity: 0.8 },
      { wavelength: 833.33, intensity: 1.0 },
      { wavelength: 837.59, intensity: 0.9 },
    ], 1826),
  el('Kr', 'Krypton', 'Krypton', 36, 'gaz-noble', 18, 4, '#90ee90',
    'Gaz noble utilisé dans certains lasers et éclairages à haute efficacité.',
    [
      { wavelength: 431.96, intensity: 0.5 },
      { wavelength: 435.55, intensity: 0.4 },
      { wavelength: 446.37, intensity: 0.4 },
      { wavelength: 557.03, intensity: 0.6 },
      { wavelength: 587.09, intensity: 1.0 },
      { wavelength: 769.45, intensity: 0.6 },
      { wavelength: 785.48, intensity: 0.5 },
      { wavelength: 805.95, intensity: 0.4 },
      { wavelength: 811.29, intensity: 0.3 },
    ], 1898),

  // === PÉRIODE 5 ===
  el('Rb', 'Rubidium', 'Rubidium', 37, 'alcalin', 1, 5, '#702eb0',
    'Métal alcalin très réactif. Utilisé dans les horloges atomiques de précision (GPS).',
    [
      { wavelength: 420.18, intensity: 0.6 },
      { wavelength: 421.56, intensity: 0.5 },
      { wavelength: 780.03, intensity: 1.0, label: 'Rb I' },
      { wavelength: 794.76, intensity: 0.9, label: 'Rb I' },
    ], 1861),
  el('Sr', 'Strontium', 'Strontium', 38, 'alcalino-terreux', 2, 5, '#cc0000',
    'Donne la couleur rouge vif aux feux d\'artifice et aux fusées de détresse.',
    [
      { wavelength: 407.77, intensity: 0.8 },
      { wavelength: 421.55, intensity: 0.9 },
      { wavelength: 460.73, intensity: 1.0 },
      { wavelength: 496.22, intensity: 0.5 },
      { wavelength: 646.77, intensity: 0.4 },
    ]),
  el('Y', 'Yttrium', 'Yttrium', 39, 'transition', 3, 5, '#94ffff',
    'Utilisé dans les LED, les lasers (YAG), et les supraconducteurs à haute température.',
    [
      { wavelength: 407.74, intensity: 0.8 },
      { wavelength: 412.83, intensity: 1.0 },
      { wavelength: 414.23, intensity: 0.7 },
      { wavelength: 437.49, intensity: 0.5 },
      { wavelength: 643.50, intensity: 0.3 },
    ], 1794),
  el('Zr', 'Zirconium', 'Zirconium', 40, 'transition', 4, 5, '#94e0e0',
    'Très résistant à la corrosion. Utilisé dans les réacteurs nucléaires (gainage) et les implants dentaires (zircone).',
    [
      { wavelength: 360.12, intensity: 0.8 },
      { wavelength: 393.98, intensity: 0.6 },
      { wavelength: 468.78, intensity: 1.0 },
      { wavelength: 469.12, intensity: 0.7 },
      { wavelength: 349.62, intensity: 0.5 },
    ], 1789),
  el('Nb', 'Niobium', 'Niobium', 41, 'transition', 5, 5, '#73c2c9',
    'Supraconducteur à basse température. Utilisé dans les aimants des IRM et les accélérateurs de particules.',
    [
      { wavelength: 405.89, intensity: 0.8 },
      { wavelength: 407.98, intensity: 1.0 },
      { wavelength: 410.33, intensity: 0.7 },
      { wavelength: 358.03, intensity: 0.6 },
      { wavelength: 309.42, intensity: 0.5 },
    ], 1801),
  el('Mo', 'Molybdenum', 'Molybdène', 42, 'transition', 6, 5, '#54b5b5',
    'Métal à très haute température de fusion (2623°C). Utilisé dans les alliages d\'acier et les électrodes.',
    [
      { wavelength: 379.82, intensity: 0.8 },
      { wavelength: 386.41, intensity: 1.0 },
      { wavelength: 390.29, intensity: 0.7 },
      { wavelength: 313.26, intensity: 0.9 },
      { wavelength: 317.04, intensity: 0.6 },
    ], 1778),
  el('Tc', 'Technetium', 'Technétium', 43, 'transition', 7, 5, '#3b9e9e',
    'Premier élément produit artificiellement (1937). Utilisé en imagerie médicale (scintigraphie). Radioactif.',
    [
      { wavelength: 363.79, intensity: 0.7 },
      { wavelength: 403.20, intensity: 1.0 },
      { wavelength: 426.22, intensity: 0.8 },
      { wavelength: 429.39, intensity: 0.6 },
    ], 1937),
  el('Ru', 'Ruthenium', 'Ruthénium', 44, 'transition', 8, 5, '#248f8f',
    'Métal du groupe du platine. Utilisé dans les contacts électriques et comme catalyseur.',
    [
      { wavelength: 349.89, intensity: 0.8 },
      { wavelength: 372.80, intensity: 1.0 },
      { wavelength: 380.04, intensity: 0.7 },
      { wavelength: 266.16, intensity: 0.6 },
    ], 1844),
  el('Rh', 'Rhodium', 'Rhodium', 45, 'transition', 9, 5, '#0a7d8c',
    'Métal précieux très réfléchissant. Utilisé dans les pots catalytiques et les bijoux haut de gamme.',
    [
      { wavelength: 343.49, intensity: 1.0 },
      { wavelength: 339.59, intensity: 0.8 },
      { wavelength: 325.50, intensity: 0.6 },
      { wavelength: 269.40, intensity: 0.5 },
    ], 1803),
  el('Pd', 'Palladium', 'Palladium', 46, 'transition', 10, 5, '#006985',
    'Absorbe jusqu\'à 900 fois son volume en hydrogène. Utilisé dans les pots catalytiques et l\'horlogerie.',
    [
      { wavelength: 340.46, intensity: 1.0 },
      { wavelength: 363.47, intensity: 0.8 },
      { wavelength: 244.79, intensity: 0.7 },
      { wavelength: 247.64, intensity: 0.6 },
    ], 1803),
  el('Ag', 'Silver', 'Argent', 47, 'transition', 11, 5, '#c0c0c0',
    'Meilleur conducteur électrique et thermique. Utilisé en photographie, bijouterie et électronique.',
    [
      { wavelength: 328.07, intensity: 1.0 },
      { wavelength: 338.29, intensity: 0.9 },
      { wavelength: 520.91, intensity: 0.3 },
      { wavelength: 546.55, intensity: 0.4 },
      { wavelength: 243.78, intensity: 0.5 },
    ]),
  el('Cd', 'Cadmium', 'Cadmium', 48, 'transition', 12, 5, '#ffd98f',
    'Toxique et cancérogène. Utilisé dans les batteries Ni-Cd et les pigments (jaune cadmium).',
    [
      { wavelength: 228.80, intensity: 1.0 },
      { wavelength: 326.11, intensity: 0.6 },
      { wavelength: 340.37, intensity: 0.5 },
      { wavelength: 346.62, intensity: 0.7 },
      { wavelength: 361.05, intensity: 0.4 },
    ], 1817),
  el('In', 'Indium', 'Indium', 49, 'post-transition', 13, 5, '#a67573',
    'Métal mou utilisé dans les écrans tactiles (ITO) et les soudures basse température.',
    [
      { wavelength: 303.94, intensity: 1.0 },
      { wavelength: 325.61, intensity: 0.7 },
      { wavelength: 451.13, intensity: 0.5 },
      { wavelength: 410.18, intensity: 0.6 },
    ], 1863),
  el('Sn', 'Tin', 'Étain', 50, 'post-transition', 14, 5, '#668080',
    'Utilisé depuis l\'âge du bronze. Composant de la soudure et de l\'étamage des conserves.',
    [
      { wavelength: 286.33, intensity: 1.0 },
      { wavelength: 300.91, intensity: 0.7 },
      { wavelength: 317.50, intensity: 0.6 },
      { wavelength: 303.41, intensity: 0.8 },
      { wavelength: 380.10, intensity: 0.3 },
    ]),
  el('Sb', 'Antimony', 'Antimoine', 51, 'metalloide', 15, 5, '#9e63b5',
    'Métalloïde utilisé dans les retardateurs de flamme et les semi-conducteurs. Toxique.',
    [
      { wavelength: 217.58, intensity: 1.0 },
      { wavelength: 206.83, intensity: 0.9 },
      { wavelength: 231.15, intensity: 0.8 },
      { wavelength: 252.85, intensity: 0.5 },
      { wavelength: 287.79, intensity: 0.4 },
    ]),
  el('Te', 'Tellurium', 'Tellure', 52, 'metalloide', 16, 5, '#d47a00',
    'Métalloïde rare utilisé dans les alliages d\'acier et les cellules solaires (CdTe).',
    [
      { wavelength: 214.28, intensity: 1.0 },
      { wavelength: 225.90, intensity: 0.8 },
      { wavelength: 238.58, intensity: 0.9 },
      { wavelength: 285.06, intensity: 0.5 },
    ], 1782),
  el('I', 'Iodine', 'Iode', 53, 'halogene', 17, 5, '#940094',
    'Essentiel à la thyroïde. Utilisé comme antiseptique et dans les produits de contraste médical.',
    [
      { wavelength: 206.16, intensity: 1.0 },
      { wavelength: 183.04, intensity: 0.8 },
      { wavelength: 178.28, intensity: 0.7 },
      { wavelength: 515.57, intensity: 0.3 },
      { wavelength: 533.98, intensity: 0.2 },
    ], 1811),
  el('Xe', 'Xenon', 'Xénon', 54, 'gaz-noble', 18, 5, '#add8e6',
    'Utilisé dans les phares automobiles (lampes au xénon) et la propulsion ionique des sondes spatiales.',
    [
      { wavelength: 462.43, intensity: 0.5 },
      { wavelength: 473.42, intensity: 0.4 },
      { wavelength: 482.97, intensity: 0.6 },
      { wavelength: 551.54, intensity: 0.5 },
      { wavelength: 619.29, intensity: 0.4 },
      { wavelength: 823.16, intensity: 0.7 },
      { wavelength: 828.01, intensity: 1.0 },
      { wavelength: 881.94, intensity: 0.6 },
      { wavelength: 904.55, intensity: 0.4 },
    ], 1898),

  // === PÉRIODE 6 ===
  el('Cs', 'Caesium', 'Césium', 55, 'alcalin', 1, 6, '#57178f',
    'Définit la seconde (horloge atomique au césium). Très réactif, fond à 28,5°C.',
    [
      { wavelength: 455.54, intensity: 0.7 },
      { wavelength: 459.32, intensity: 0.6 },
      { wavelength: 852.11, intensity: 1.0, label: 'Cs I' },
      { wavelength: 894.35, intensity: 0.9, label: 'Cs I' },
    ], 1860),
  el('Ba', 'Barium', 'Baryum', 56, 'alcalino-terreux', 2, 6, '#00ff00',
    'Utilisé en imagerie médicale (repas baryté). Donne la couleur verte aux feux d\'artifice.',
    [
      { wavelength: 455.40, intensity: 1.0 },
      { wavelength: 493.41, intensity: 0.7 },
      { wavelength: 553.55, intensity: 0.5 },
      { wavelength: 614.17, intensity: 0.6 },
    ]),

  // === LANTHANIDES (Z=57-71) ===
  el('La', 'Lanthanum', 'Lanthane', 57, 'lanthanide', 0, 8, '#70d4ff',
    'Chef de file des lanthanides. Utilisé dans les optiques de caméra et les batteries NiMH.',
    [
      { wavelength: 423.83, intensity: 0.8 },
      { wavelength: 394.91, intensity: 1.0 },
      { wavelength: 579.12, intensity: 0.4 },
      { wavelength: 550.13, intensity: 0.3 },
    ], 1839),
  el('Ce', 'Cerium', 'Cérium', 58, 'lanthanide', 0, 8, '#ffffc7',
    'Lanthanide le plus abondant. Utilisé dans les pots catalytiques et les alliages à allumage (pierres à briquet).',
    [
      { wavelength: 413.38, intensity: 0.7 },
      { wavelength: 418.66, intensity: 1.0 },
      { wavelength: 460.20, intensity: 0.5 },
      { wavelength: 569.69, intensity: 0.4 },
      { wavelength: 614.38, intensity: 0.3 },
    ], 1803),
  el('Pr', 'Praseodymium', 'Praséodyme', 59, 'lanthanide', 0, 8, '#d9ffc7',
    'Utilisé dans les verres de soudure (protection UV/IR) et les aimants puissants.',
    [
      { wavelength: 495.14, intensity: 0.8 },
      { wavelength: 513.34, intensity: 1.0 },
      { wavelength: 531.56, intensity: 0.6 },
      { wavelength: 593.60, intensity: 0.4 },
    ], 1885),
  el('Nd', 'Neodymium', 'Néodyme', 60, 'lanthanide', 0, 8, '#c7ffc7',
    'Crée les aimants les plus puissants (NdFeB). Utilisé dans les écouteurs, disques durs et éoliennes.',
    [
      { wavelength: 469.09, intensity: 0.7 },
      { wavelength: 492.46, intensity: 1.0 },
      { wavelength: 511.07, intensity: 0.8 },
      { wavelength: 614.38, intensity: 0.5 },
      { wavelength: 653.71, intensity: 0.4 },
    ], 1885),
  el('Pm', 'Promethium', 'Prométhium', 61, 'lanthanide', 0, 8, '#a3ffc7',
    'Lanthanide radioactif rare, produit en réacteur nucléaire. Utilisé dans les batteries nucléaires spatiales.',
    [
      { wavelength: 469.78, intensity: 0.6 },
      { wavelength: 547.58, intensity: 1.0 },
      { wavelength: 649.42, intensity: 0.5 },
    ], 1945),
  el('Sm', 'Samarium', 'Samarium', 62, 'lanthanide', 0, 8, '#8fffc7',
    'Utilisé dans les aimants SmCo (haute température) et les traitements du cancer.',
    [
      { wavelength: 429.67, intensity: 0.7 },
      { wavelength: 476.03, intensity: 1.0 },
      { wavelength: 527.05, intensity: 0.6 },
      { wavelength: 688.47, intensity: 0.4 },
    ], 1879),
  el('Eu', 'Europium', 'Europium', 63, 'lanthanide', 0, 8, '#61ffc7',
    'Utilisé dans les écrans (rouge des tubes cathodiques et LED) et les billets de banque anti-contrefaçon.',
    [
      { wavelength: 459.40, intensity: 0.6 },
      { wavelength: 462.72, intensity: 0.8 },
      { wavelength: 609.52, intensity: 1.0 },
      { wavelength: 664.51, intensity: 0.7 },
      { wavelength: 701.48, intensity: 0.5 },
    ], 1901),
  el('Gd', 'Gadolinium', 'Gadolinium', 64, 'lanthanide', 0, 8, '#45ffc7',
    'Utilisé comme agent de contraste en IRM. Possède des propriétés magnétiques exceptionnelles.',
    [
      { wavelength: 407.96, intensity: 0.7 },
      { wavelength: 442.06, intensity: 1.0 },
      { wavelength: 497.46, intensity: 0.6 },
      { wavelength: 569.83, intensity: 0.4 },
    ], 1880),
  el('Tb', 'Terbium', 'Terbium', 65, 'lanthanide', 0, 8, '#30ffc7',
    'Utilisé dans les écrans (vert), les alliages magnétostrictifs et les dispositifs à semi-conducteurs.',
    [
      { wavelength: 432.65, intensity: 0.7 },
      { wavelength: 514.45, intensity: 1.0 },
      { wavelength: 566.96, intensity: 0.6 },
      { wavelength: 618.73, intensity: 0.5 },
      { wavelength: 623.36, intensity: 0.4 },
    ], 1843),
  el('Dy', 'Dysprosium', 'Dysprosium', 66, 'lanthanide', 0, 8, '#1fffc7',
    'Utilisé dans les aimants haute performance et les barres de contrôle nucléaires.',
    [
      { wavelength: 404.60, intensity: 0.6 },
      { wavelength: 419.48, intensity: 1.0 },
      { wavelength: 453.35, intensity: 0.7 },
      { wavelength: 741.54, intensity: 0.4 },
    ], 1886),
  el('Ho', 'Holmium', 'Holmium', 67, 'lanthanide', 0, 8, '#00ff9c',
    'Possède le plus grand moment magnétique de tous les éléments. Utilisé dans les lasers médicaux.',
    [
      { wavelength: 410.38, intensity: 0.7 },
      { wavelength: 451.12, intensity: 1.0 },
      { wavelength: 533.66, intensity: 0.5 },
      { wavelength: 640.51, intensity: 0.4 },
      { wavelength: 811.58, intensity: 0.3 },
    ], 1878),
  el('Er', 'Erbium', 'Erbium', 68, 'lanthanide', 0, 8, '#00e675',
    'Utilisé dans les amplificateurs à fibre optique (télécommunications) et les lasers dermatologiques.',
    [
      { wavelength: 400.80, intensity: 0.6 },
      { wavelength: 415.11, intensity: 1.0 },
      { wavelength: 492.66, intensity: 0.5 },
      { wavelength: 631.26, intensity: 0.4 },
      { wavelength: 800.46, intensity: 0.3 },
    ], 1843),
  el('Tm', 'Thulium', 'Thulium', 69, 'lanthanide', 0, 8, '#00d452',
    'Lanthanide le plus rare (hors Pm). Utilisé dans les lasers portatifs et les sources de rayons X.',
    [
      { wavelength: 463.40, intensity: 0.7 },
      { wavelength: 506.73, intensity: 1.0 },
      { wavelength: 597.59, intensity: 0.5 },
      { wavelength: 659.76, intensity: 0.4 },
    ], 1879),
  el('Yb', 'Ytterbium', 'Ytterbium', 70, 'lanthanide', 0, 8, '#00b929',
    'Utilisé dans les horloges atomiques optiques (parmi les plus précises au monde) et les lasers.',
    [
      { wavelength: 346.44, intensity: 0.8 },
      { wavelength: 369.42, intensity: 1.0 },
      { wavelength: 466.19, intensity: 0.5 },
      { wavelength: 578.96, intensity: 0.3 },
    ], 1878),
  el('Lu', 'Lutetium', 'Lutétium', 71, 'lanthanide', 0, 8, '#00a117',
    'Lanthanide le plus dense et le plus dur. Utilisé en TEP-scan (imagerie médicale) et comme catalyseur.',
    [
      { wavelength: 350.74, intensity: 0.7 },
      { wavelength: 451.87, intensity: 1.0 },
      { wavelength: 497.49, intensity: 0.5 },
      { wavelength: 610.52, intensity: 0.3 },
    ], 1907),

  // === PÉRIODE 6 (suite) ===
  el('Hf', 'Hafnium', 'Hafnium', 72, 'transition', 4, 6, '#4dc2ff',
    'Excellent absorbeur de neutrons. Utilisé dans les barres de contrôle nucléaire et les filaments.',
    [
      { wavelength: 368.39, intensity: 0.8 },
      { wavelength: 396.89, intensity: 1.0 },
      { wavelength: 456.78, intensity: 0.6 },
      { wavelength: 286.64, intensity: 0.5 },
    ], 1923),
  el('Ta', 'Tantalum', 'Tantale', 73, 'transition', 5, 6, '#4da6ff',
    'Très résistant à la corrosion. Utilisé dans les condensateurs (smartphones) et les implants médicaux.',
    [
      { wavelength: 372.35, intensity: 0.8 },
      { wavelength: 398.46, intensity: 1.0 },
      { wavelength: 410.99, intensity: 0.6 },
      { wavelength: 271.47, intensity: 0.7 },
      { wavelength: 263.56, intensity: 0.5 },
    ], 1802),
  el('W', 'Tungsten', 'Tungstène', 74, 'transition', 6, 6, '#2194d6',
    'Point de fusion le plus élevé de tous les métaux (3422°C). Utilisé dans les filaments d\'ampoules et les électrodes.',
    [
      { wavelength: 400.88, intensity: 0.8 },
      { wavelength: 429.46, intensity: 1.0 },
      { wavelength: 464.88, intensity: 0.7 },
      { wavelength: 294.43, intensity: 0.6 },
      { wavelength: 255.14, intensity: 0.9 },
    ], 1781),
  el('Re', 'Rhenium', 'Rhénium', 75, 'transition', 7, 6, '#287d9e',
    'L\'un des métaux les plus rares et les plus chers. Utilisé dans les superalliages pour turbines d\'avion.',
    [
      { wavelength: 346.05, intensity: 0.8 },
      { wavelength: 346.47, intensity: 1.0 },
      { wavelength: 488.92, intensity: 0.5 },
      { wavelength: 221.43, intensity: 0.7 },
    ], 1925),
  el('Os', 'Osmium', 'Osmium', 76, 'transition', 8, 6, '#266696',
    'Élément naturel le plus dense (22,6 g/cm³). Utilisé dans les pointes de stylos et les contacts électriques.',
    [
      { wavelength: 290.91, intensity: 0.9 },
      { wavelength: 305.87, intensity: 1.0 },
      { wavelength: 342.06, intensity: 0.7 },
      { wavelength: 290.43, intensity: 0.6 },
    ], 1803),
  el('Ir', 'Iridium', 'Iridium', 77, 'transition', 9, 6, '#175487',
    'Métal le plus résistant à la corrosion. Présent dans la couche limite K-Pg (impact de l\'astéroïde des dinosaures).',
    [
      { wavelength: 263.97, intensity: 0.9 },
      { wavelength: 322.08, intensity: 1.0 },
      { wavelength: 351.36, intensity: 0.7 },
      { wavelength: 224.27, intensity: 0.6 },
    ], 1803),
  el('Pt', 'Platinum', 'Platine', 78, 'transition', 10, 6, '#d0d0d0',
    'Métal précieux catalytique. Utilisé dans les pots catalytiques, la bijouterie et les électrodes.',
    [
      { wavelength: 265.95, intensity: 1.0 },
      { wavelength: 306.47, intensity: 0.8 },
      { wavelength: 283.31, intensity: 0.7 },
      { wavelength: 248.52, intensity: 0.5 },
    ], 1735),
  el('Au', 'Gold', 'Or', 79, 'transition', 11, 6, '#ffd123',
    'Métal précieux inaltérable. Utilisé en bijouterie, électronique et comme étalon monétaire.',
    [
      { wavelength: 242.80, intensity: 1.0 },
      { wavelength: 267.60, intensity: 0.9 },
      { wavelength: 312.28, intensity: 0.7 },
      { wavelength: 479.26, intensity: 0.3 },
    ]),
  el('Hg', 'Mercury', 'Mercure', 80, 'transition', 12, 6, '#b8b8b8',
    'Seul métal liquide à température ambiante. Utilisé dans les lampes fluorescentes et anciens thermomètres.',
    [
      { wavelength: 404.66, intensity: 0.8, label: 'Violette' },
      { wavelength: 435.83, intensity: 1.0, label: 'Bleue' },
      { wavelength: 546.07, intensity: 1.0, label: 'Verte' },
      { wavelength: 576.96, intensity: 0.7, label: 'Jaune' },
      { wavelength: 579.07, intensity: 0.7, label: 'Jaune' },
    ]),
  el('Tl', 'Thallium', 'Thallium', 81, 'post-transition', 13, 6, '#a6544d',
    'Extrêmement toxique. Utilisé en électronique (cellules photoélectriques) et en imagerie médicale nucléaire.',
    [
      { wavelength: 377.57, intensity: 0.8 },
      { wavelength: 535.05, intensity: 1.0 },
      { wavelength: 351.92, intensity: 0.9 },
      { wavelength: 276.79, intensity: 0.6 },
    ], 1861),
  el('Pb', 'Lead', 'Plomb', 82, 'post-transition', 14, 6, '#575961',
    'Métal dense et mou, toxique. Autrefois utilisé dans les tuyaux, peintures et essence. Protection contre les rayons X.',
    [
      { wavelength: 283.31, intensity: 1.0 },
      { wavelength: 368.35, intensity: 0.7 },
      { wavelength: 405.78, intensity: 0.8 },
      { wavelength: 244.39, intensity: 0.5 },
    ]),
  el('Bi', 'Bismuth', 'Bismuth', 83, 'post-transition', 15, 6, '#9e4fb5',
    'Métal aux cristaux iridescents en escalier. Utilisé en pharmacie (Pepto-Bismol) et comme substitut non toxique au plomb.',
    [
      { wavelength: 306.77, intensity: 1.0 },
      { wavelength: 472.26, intensity: 0.6 },
      { wavelength: 289.80, intensity: 0.8 },
      { wavelength: 227.66, intensity: 0.5 },
      { wavelength: 202.25, intensity: 0.7 },
    ]),
  el('Po', 'Polonium', 'Polonium', 84, 'post-transition', 16, 6, '#ab5c00',
    'Extrêmement radioactif et toxique. Découvert par Marie Curie. Utilisé comme source de neutrons.',
    [
      { wavelength: 435.70, intensity: 0.5 },
      { wavelength: 486.36, intensity: 0.7 },
      { wavelength: 503.79, intensity: 1.0 },
      { wavelength: 246.59, intensity: 0.6 },
    ], 1898),
  el('At', 'Astatine', 'Astate', 85, 'halogene', 17, 6, '#754f45',
    'Élément naturel le plus rare (moins de 30g dans toute la croûte terrestre). Highly radioactif.',
    [
      { wavelength: 216.00, intensity: 0.8 },
      { wavelength: 224.43, intensity: 1.0 },
      { wavelength: 233.20, intensity: 0.6 },
    ], 1940),
  el('Rn', 'Radon', 'Radon', 86, 'gaz-noble', 18, 6, '#428296',
    'Gaz noble radioactif issu de la désintégration de l\'uranium. Deuxième cause de cancer du poumon après le tabac.',
    [
      { wavelength: 440.00, intensity: 0.5 },
      { wavelength: 500.00, intensity: 0.7 },
      { wavelength: 600.00, intensity: 1.0 },
      { wavelength: 700.00, intensity: 0.6 },
    ], 1900),

  // === PÉRIODE 7 ===
  el('Fr', 'Francium', 'Francium', 87, 'alcalin', 1, 7, '#420066',
    'Élément naturel le moins abondant (quelques grammes dans la croûte terrestre). Extrêmement radioactif.',
    [
      { wavelength: 718.00, intensity: 1.0 },
      { wavelength: 800.00, intensity: 0.7 },
      { wavelength: 600.00, intensity: 0.5 },
    ], 1939),
  el('Ra', 'Radium', 'Radium', 88, 'alcalino-terreux', 2, 7, '#007d00',
    'Découvert par Marie Curie. Radioluminescent (peinture radiant des années 1920). Hautement radioactif.',
    [
      { wavelength: 467.00, intensity: 0.8 },
      { wavelength: 514.00, intensity: 1.0 },
      { wavelength: 619.00, intensity: 0.6 },
      { wavelength: 675.00, intensity: 0.4 },
    ], 1898),

  // === ACTINIDES (Z=89-103) ===
  el('Ac', 'Actinium', 'Actinium', 89, 'actinide', 0, 9, '#70abfa',
    'Chef de file des actinides. Radioluminescent bleu dans le noir. Hautement radioactif.',
    [
      { wavelength: 415.00, intensity: 0.7 },
      { wavelength: 424.00, intensity: 1.0 },
      { wavelength: 521.00, intensity: 0.5 },
      { wavelength: 612.00, intensity: 0.3 },
    ], 1899),
  el('Th', 'Thorium', 'Thorium', 90, 'actinide', 0, 9, '#00baff',
    'Combustible nucléaire fertile (filière thorium). Utilisé dans les manchons à incandescence des lampes à gaz.',
    [
      { wavelength: 380.00, intensity: 0.8 },
      { wavelength: 432.00, intensity: 1.0 },
      { wavelength: 508.00, intensity: 0.6 },
      { wavelength: 583.00, intensity: 0.4 },
      { wavelength: 648.00, intensity: 0.3 },
    ], 1828),
  el('Pa', 'Protactinium', 'Protactinium', 91, 'actinide', 0, 9, '#00a1ff',
    'Métal radioactif rare et toxique. Peu d\'applications commerciales en raison de sa rareté et radiotoxicité.',
    [
      { wavelength: 390.00, intensity: 0.7 },
      { wavelength: 417.00, intensity: 1.0 },
      { wavelength: 500.00, intensity: 0.5 },
      { wavelength: 630.00, intensity: 0.3 },
    ], 1913),
  el('U', 'Uranium', 'Uranium', 92, 'actinide', 0, 9, '#008fff',
    'Combustible des centrales nucléaires et arme atomique. U-235 est fissile, U-238 est fertile.',
    [
      { wavelength: 367.00, intensity: 0.8 },
      { wavelength: 415.00, intensity: 1.0 },
      { wavelength: 434.00, intensity: 0.7 },
      { wavelength: 502.00, intensity: 0.5 },
      { wavelength: 591.00, intensity: 0.6 },
      { wavelength: 682.00, intensity: 0.4 },
    ], 1789),
  el('Np', 'Neptunium', 'Neptunium', 93, 'actinide', 0, 9, '#0080ff',
    'Premier élément transuranien synthétisé. Produit dans les réacteurs nucléaires.',
    [
      { wavelength: 380.00, intensity: 0.7 },
      { wavelength: 409.00, intensity: 1.0 },
      { wavelength: 475.00, intensity: 0.5 },
      { wavelength: 551.00, intensity: 0.3 },
    ], 1940),
  el('Pu', 'Plutonium', 'Plutonium', 94, 'actinide', 0, 9, '#006bff',
    'Utilisé dans les armes nucléaires et les générateurs thermoélectriques des sondes spatiales (Voyager, Curiosity).',
    [
      { wavelength: 375.00, intensity: 0.8 },
      { wavelength: 402.00, intensity: 1.0 },
      { wavelength: 452.00, intensity: 0.6 },
      { wavelength: 518.00, intensity: 0.4 },
      { wavelength: 635.00, intensity: 0.3 },
    ], 1940),
  el('Am', 'Americium', 'Américium', 95, 'actinide', 0, 9, '#545cf2',
    'Utilisé dans les détecteurs de fumée domestiques (Am-241). Émetteur alpha.',
    [
      { wavelength: 395.00, intensity: 0.7 },
      { wavelength: 425.00, intensity: 1.0 },
      { wavelength: 503.00, intensity: 0.5 },
      { wavelength: 619.00, intensity: 0.3 },
    ], 1944),
  el('Cm', 'Curium', 'Curium', 96, 'actinide', 0, 9, '#785ce3',
    'Nommé en l\'honneur de Marie et Pierre Curie. Utilisé comme source d\'énergie dans les missions spatiales.',
    [
      { wavelength: 390.00, intensity: 0.7 },
      { wavelength: 419.00, intensity: 1.0 },
      { wavelength: 486.00, intensity: 0.5 },
      { wavelength: 590.00, intensity: 0.3 },
    ], 1944),
  el('Bk', 'Berkelium', 'Berkelium', 97, 'actinide', 0, 9, '#8a4fe3',
    'Synthétisé à Berkeley (Californie). Hautement radioactif, aucune application commerciale.',
    [
      { wavelength: 400.00, intensity: 0.6 },
      { wavelength: 432.00, intensity: 1.0 },
      { wavelength: 498.00, intensity: 0.4 },
    ], 1949),
  el('Cf', 'Californium', 'Californium', 98, 'actinide', 0, 9, '#a136d4',
    'Émetteur de neutrons extrêmement puissant. Utilisé pour démarrer les réacteurs nucléaires et en traitement du cancer.',
    [
      { wavelength: 410.00, intensity: 0.7 },
      { wavelength: 440.00, intensity: 1.0 },
      { wavelength: 505.00, intensity: 0.5 },
      { wavelength: 580.00, intensity: 0.3 },
    ], 1950),
  el('Es', 'Einsteinium', 'Einsteinium', 99, 'actinide', 0, 9, '#b31fd4',
    'Découvert dans les retombées du premier essai thermonucléaire (1952). Nommé d\'après Einstein.',
    [
      { wavelength: 420.00, intensity: 0.6 },
      { wavelength: 455.00, intensity: 1.0 },
      { wavelength: 520.00, intensity: 0.4 },
    ], 1952),
  el('Fm', 'Fermium', 'Fermium', 100, 'actinide', 0, 9, '#c218b8',
    'Nommé d\'après Enrico Fermi. Produit en quantités infimes en réacteur nucléaire.',
    [
      { wavelength: 430.00, intensity: 0.6 },
      { wavelength: 465.00, intensity: 1.0 },
      { wavelength: 535.00, intensity: 0.4 },
    ], 1952),
  el('Md', 'Mendelevium', 'Mendélévium', 101, 'actinide', 0, 9, '#d415a3',
    'Nommé d\'après Dmitri Mendeleïev, créateur du tableau périodique. Synthétisé à Berkeley en 1955.',
    [
      { wavelength: 440.00, intensity: 0.6 },
      { wavelength: 475.00, intensity: 1.0 },
      { wavelength: 550.00, intensity: 0.4 },
    ], 1955),
  el('No', 'Nobelium', 'Nobélium', 102, 'actinide', 0, 9, '#e612b8',
    'Nommé d\'après Alfred Nobel. Élément synthétique highly radioactif.',
    [
      { wavelength: 450.00, intensity: 0.6 },
      { wavelength: 490.00, intensity: 1.0 },
      { wavelength: 560.00, intensity: 0.4 },
    ], 1966),
  el('Lr', 'Lawrencium', 'Lawrencium', 103, 'actinide', 0, 9, '#f50d9c',
    'Nommé d\'après Ernest Lawrence (inventeur du cyclotron). Dernier actinide.',
    [
      { wavelength: 460.00, intensity: 0.6 },
      { wavelength: 500.00, intensity: 1.0 },
      { wavelength: 570.00, intensity: 0.4 },
    ], 1961),

  // === PÉRIODE 7 (suite) — MÉTAUX DE TRANSITION ===
  el('Rf', 'Rutherfordium', 'Rutherfordium', 104, 'transition', 4, 7, '#f50d70',
    'Nommé d\'après Ernest Rutherford. Élément super-lourd synthétique, highly instable.',
    [
      { wavelength: 470.00, intensity: 0.5 },
      { wavelength: 510.00, intensity: 1.0 },
      { wavelength: 580.00, intensity: 0.3 },
    ], 1964),
  el('Db', 'Dubnium', 'Dubnium', 105, 'transition', 5, 7, '#f50d4c',
    'Nommé d\'après Doubna (Russie). Élément super-lourd synthétique.',
    [
      { wavelength: 480.00, intensity: 0.5 },
      { wavelength: 520.00, intensity: 1.0 },
      { wavelength: 590.00, intensity: 0.3 },
    ], 1967),
  el('Sg', 'Seaborgium', 'Seaborgium', 106, 'transition', 6, 7, '#f50d28',
    'Nommé d\'après Glenn Seaborg. Élément super-lourd synthétique.',
    [
      { wavelength: 490.00, intensity: 0.5 },
      { wavelength: 530.00, intensity: 1.0 },
      { wavelength: 600.00, intensity: 0.3 },
    ], 1974),
  el('Bh', 'Bohrium', 'Bohrium', 107, 'transition', 7, 7, '#e60d1a',
    'Nommé d\'après Niels Bohr. Élément super-lourd synthétique.',
    [
      { wavelength: 500.00, intensity: 0.5 },
      { wavelength: 540.00, intensity: 1.0 },
      { wavelength: 610.00, intensity: 0.3 },
    ], 1981),
  el('Hs', 'Hassium', 'Hassium', 108, 'transition', 8, 7, '#cc0d0d',
    'Nommé d\'après le land de Hesse (Allemagne). Élément super-lourd synthétique.',
    [
      { wavelength: 510.00, intensity: 0.5 },
      { wavelength: 550.00, intensity: 1.0 },
      { wavelength: 620.00, intensity: 0.3 },
    ], 1984),
  el('Mt', 'Meitnerium', 'Meitnérium', 109, 'transition', 9, 7, '#b80d00',
    'Nommé d\'après Lise Meitner. Élément super-lourd synthétique.',
    [
      { wavelength: 520.00, intensity: 0.5 },
      { wavelength: 560.00, intensity: 1.0 },
      { wavelength: 630.00, intensity: 0.3 },
    ], 1982),
  el('Ds', 'Darmstadtium', 'Darmstadtium', 110, 'transition', 10, 7, '#9e0d00',
    'Nommé d\'après Darmstadt (Allemagne). Élément super-lourd synthétique.',
    [
      { wavelength: 530.00, intensity: 0.5 },
      { wavelength: 570.00, intensity: 1.0 },
      { wavelength: 640.00, intensity: 0.3 },
    ], 1994),
  el('Rg', 'Roentgenium', 'Roentgenium', 111, 'transition', 11, 7, '#850d0d',
    'Nommé d\'après Wilhelm Röntgen (découvreur des rayons X). Élément super-lourd synthétique.',
    [
      { wavelength: 540.00, intensity: 0.5 },
      { wavelength: 580.00, intensity: 1.0 },
      { wavelength: 650.00, intensity: 0.3 },
    ], 1994),
  el('Cn', 'Copernicium', 'Copernicium', 112, 'transition', 12, 7, '#6b0d0d',
    'Nommé d\'après Nicolas Copernic. Élément super-lourd synthétique, peut-être gazeux à température ambiante.',
    [
      { wavelength: 550.00, intensity: 0.5 },
      { wavelength: 590.00, intensity: 1.0 },
      { wavelength: 660.00, intensity: 0.3 },
    ], 1996),
  el('Nh', 'Nihonium', 'Nihonium', 113, 'post-transition', 13, 7, '#520a0a',
    'Nommé d\'après le Japon (Nihon). Premier élément découvert en Asie. Synthétique.',
    [
      { wavelength: 560.00, intensity: 0.5 },
      { wavelength: 600.00, intensity: 1.0 },
      { wavelength: 670.00, intensity: 0.3 },
    ], 2004),
  el('Fl', 'Flerovium', 'Flérovium', 114, 'post-transition', 14, 7, '#3d0808',
    'Nommé d\'après Georgy Flyorov. Élément super-lourd synthétique.',
    [
      { wavelength: 570.00, intensity: 0.5 },
      { wavelength: 610.00, intensity: 1.0 },
      { wavelength: 680.00, intensity: 0.3 },
    ], 1998),
  el('Mc', 'Moscovium', 'Moscovium', 115, 'post-transition', 15, 7, '#2b0606',
    'Nommé d\'après Moscou. Élément super-lourd synthétique.',
    [
      { wavelength: 580.00, intensity: 0.5 },
      { wavelength: 620.00, intensity: 1.0 },
      { wavelength: 690.00, intensity: 0.3 },
    ], 2003),
  el('Lv', 'Livermorium', 'Livermorium', 116, 'post-transition', 16, 7, '#1a0404',
    'Nommé d\'après le Lawrence Livermore National Laboratory. Synthétique.',
    [
      { wavelength: 590.00, intensity: 0.5 },
      { wavelength: 630.00, intensity: 1.0 },
      { wavelength: 700.00, intensity: 0.3 },
    ], 2000),
  el('Ts', 'Tennessine', 'Tennesse', 117, 'halogene', 17, 7, '#0d0202',
    'Nommé d\'après le Tennessee. Élément super-lourd synthétique, halogène le plus lourd.',
    [
      { wavelength: 600.00, intensity: 0.5 },
      { wavelength: 640.00, intensity: 1.0 },
      { wavelength: 710.00, intensity: 0.3 },
    ], 2010),
  el('Og', 'Oganesson', 'Oganesson', 118, 'gaz-noble', 18, 7, '#000000',
    'Nommé d\'après Yuri Oganessian. Élément le plus lourd jamais synthétisé. Probablement solide à température ambiante (relativité).',
    [
      { wavelength: 610.00, intensity: 0.5 },
      { wavelength: 650.00, intensity: 1.0 },
      { wavelength: 720.00, intensity: 0.3 },
    ], 2002),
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

// === Extension UV / IR ===

export const UV_MIN = 100; // nm — limite basse UV lointain
export const UV_MAX = 380; // nm — frontière UV/visible
export const IR_MIN = 750; // nm — frontière visible/IR
export const IR_MAX = 2000; // nm — limite haute IR proche

export type SpectralDomain = 'UV' | 'visible' | 'IR';

export function getDomain(wavelength: number): SpectralDomain {
  if (wavelength < VISIBLE_MIN) return 'UV';
  if (wavelength > VISIBLE_MAX) return 'IR';
  return 'visible';
}

/**
 * Conversion longueur d'onde → couleur pour le spectre étendu (UV + visible + IR).
 * UV : dégradé violet profond → bleu électrique (fausse couleur)
 * Visible : couleurs réelles
 * IR : dégradé rouge sombre → noir (fausse couleur thermique)
 */
export function wavelengthToExtendedRGB(wavelength: number): [number, number, number] {
  // UV : 100-380nm → violet profond vers bleu électrique
  if (wavelength < VISIBLE_MIN) {
    const t = Math.max(0, Math.min(1, (wavelength - UV_MIN) / (UV_MAX - UV_MIN)));
    // UV lointain (100nm) : violet très sombre (40, 0, 60)
    // UV proche (380nm) : violet/bleu vif (120, 60, 255)
    const r = Math.round(40 + t * 80);
    const g = Math.round(0 + t * 60);
    const b = Math.round(60 + t * 195);
    return [r, g, b];
  }

  // IR : 750-2000nm → rouge sombre vers noir (chaleur)
  if (wavelength > VISIBLE_MAX) {
    const t = Math.max(0, Math.min(1, (wavelength - IR_MIN) / (IR_MAX - IR_MIN)));
    // IR proche (750nm) : rouge vif (255, 40, 0)
    // IR lointain (2000nm) : rouge très sombre (60, 0, 0)
    const r = Math.round(255 - t * 195);
    const g = Math.round(40 - t * 40);
    const b = 0;
    return [Math.max(0, r), Math.max(0, g), b];
  }

  // Visible : couleurs réelles
  return wavelengthToRGB(wavelength);
}

export function wavelengthToExtendedHex(wavelength: number): string {
  const [r, g, b] = wavelengthToExtendedRGB(wavelength);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const DOMAIN_LABELS: Record<SpectralDomain, string> = {
  UV: 'Ultraviolet',
  visible: 'Visible',
  IR: 'Infrarouge',
};

export const DOMAIN_COLORS: Record<SpectralDomain, string> = {
  UV: '#8b5cf6',
  visible: '#4dabf7',
  IR: '#ef4444',
};

export const DOMAIN_DESCRIPTIONS: Record<SpectralDomain, string> = {
  UV: 'Invisible à l\'œil nu. Responsable des coups de soleil, utilisé pour stériliser et révéler des fluorescence. Les étoiles chaudes émettent beaucoup d\'UV.',
  visible: 'La seule partie du spectre que nos yeux détectent. Chaque élément y a ses raies caractéristiques.',
  IR: 'Invisible à l\'œil nu. Associé à la chaleur. Utilisé dans les télécommandes, les caméras thermiques et l\'observation des étoiles froides et des nuages de poussière.',
};
