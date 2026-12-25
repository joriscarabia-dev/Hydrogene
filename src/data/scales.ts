export interface ScaleObject {
  name: string;
  size: number; // taille caractéristique en mètres
  description: string;
  category: ScaleCategory;
  color: string;
  lightTimeSeconds?: number; // temps mis par la lumière pour parcourir cette distance
  lightTimeNote?: string; // note contextuelle sur le temps de lumière
}

export type ScaleCategory =
  | 'subatomique'
  | 'atomique'
  | 'microscopique'
  | 'humain'
  | 'terrestre'
  | 'stellaire'
  | 'galactique'
  | 'cosmologique';

export const CATEGORY_LABELS: Record<ScaleCategory, string> = {
  subatomique: 'Subatomique',
  atomique: 'Atomique',
  microscopique: 'Microscopique',
  humain: 'Échelle humaine',
  terrestre: 'Terrestre',
  stellaire: 'Stellaire',
  galactique: 'Galactique',
  cosmologique: 'Cosmologique',
};

export const CATEGORY_COLORS: Record<ScaleCategory, string> = {
  subatomique: '#e74c3c',
  atomique: '#e67e22',
  microscopique: '#f1c40f',
  humain: '#2ecc71',
  terrestre: '#1abc9c',
  stellaire: '#3498db',
  galactique: '#9b59b6',
  cosmologique: '#e84393',
};

export const SCALE_OBJECTS: ScaleObject[] = [
  // --- Subatomique ---
  {
    name: 'Longueur de Planck',
    size: 1.616e-35,
    description: "L'échelle la plus petite ayant un sens physique. En dessous, la gravité quantique domine et nos lois actuelles s'effondrent.",
    category: 'subatomique',
    color: '#e74c3c',
  },
  {
    name: 'Quark / lepton',
    size: 1e-18,
    description: 'Particules élémentaires de la matière. Les quarks forment les protons et neutrons ; les leptons incluent l\'électron.',
    category: 'subatomique',
    color: '#e74c3c',
  },
  {
    name: 'Proton / neutron',
    size: 1.7e-15,
    description: 'Nucléons composant le noyau atomique. Un proton est environ 100 000 fois plus petit que l\'atome qu\'il constitue.',
    category: 'subatomique',
    color: '#e74c3c',
  },
  // --- Atomique ---
  {
    name: 'Noyau atomique',
    size: 1e-14,
    description: 'Cœur dense de l\'atome contenant protons et neutrons. Il concentre 99,9 % de la masse dans 1/10^15 du volume.',
    category: 'atomique',
    color: '#e67e22',
  },
  {
    name: 'Atome (hydrogène)',
    size: 1e-10,
    description: 'L\'élément le plus simple et le plus abondant de l\'univers : un proton, un électron. Diameter ~0,1 nanomètre.',
    category: 'atomique',
    color: '#e67e22',
  },
  {
    name: 'Molécule (ADN, petit)',
    size: 2e-9,
    description: 'Assemblage d\'atomes liés. La double hélice d\'ADN a un diamètre d\'environ 2 nanomètres.',
    category: 'atomique',
    color: '#e67e22',
  },
  // --- Microscopique ---
  {
    name: 'Virus',
    size: 1e-7,
    description: 'Entités infectieuses aux frontières du vivant. Le coronavirus SARS-CoV-2 mesure environ 100 nanomètres.',
    category: 'microscopique',
    color: '#f1c40f',
  },
  {
    name: 'Bactérie',
    size: 1e-6,
    description: 'Organismes unicellulaires procaryotes. E. coli mesure environ 1 à 2 micromètres de long.',
    category: 'microscopique',
    color: '#f1c40f',
  },
  {
    name: 'Cellule humaine',
    size: 1e-5,
    description: 'Unité fondamentale du vivant. Une cellule animale typique mesure 10 à 100 micromètres.',
    category: 'microscopique',
    color: '#f1c40f',
  },
  {
    name: 'Cheveu / ovule',
    size: 1e-4,
    description: 'Un cheveu humain fait environ 50 à 100 micromètres de diamètre. L\'ovule humain ~0,1 mm est visible à l\'œil nu.',
    category: 'microscopique',
    color: '#f1c40f',
  },
  // --- Humain ---
  {
    name: 'Fourmi',
    size: 5e-3,
    description: 'Insecte social de quelques millimètres. Il existe environ 10^16 fourmis sur Terre.',
    category: 'humain',
    color: '#2ecc71',
  },
  {
    name: 'Être humain',
    size: 1.7,
    description: 'Taille moyenne d\'un humain adulte : environ 1,7 mètre. Référence familière de toutes les comparaisons d\'échelles.',
    category: 'humain',
    color: '#2ecc71',
  },
  {
    name: 'Baleine bleue',
    size: 30,
    description: 'Le plus grand animal ayant jamais vécu sur Terre. Peut atteindre 30 mètres et 150 tonnes.',
    category: 'humain',
    color: '#2ecc71',
  },
  // --- Terrestre ---
  {
    name: 'Tour Eiffel',
    size: 330,
    description: 'Monument emblématique de Paris. Haut de 330 mètres avec ses antennes.',
    category: 'terrestre',
    color: '#1abc9c',
  },
  {
    name: 'Mont Everest',
    size: 8849,
    description: 'Point culminant de la Terre à 8 849 mètres au-dessus du niveau de la mer.',
    category: 'terrestre',
    color: '#1abc9c',
  },
  {
    name: 'Rayon terrestre',
    size: 6.371e6,
    description: 'Distance du centre de la Terre à sa surface : environ 6 371 kilomètres.',
    category: 'terrestre',
    color: '#1abc9c',
  },
  // --- Stellaire ---
  {
    name: 'Distance Terre-Lune',
    size: 3.844e8,
    description: 'Distance moyenne entre la Terre et la Lune : environ 384 400 km. La lumière met ~1,3 seconde à la parcourir.',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: 'La lumière met ~1,3 s pour aller de la Terre à la Lune. Quand vous voyez la Lune, vous la voyez telle qu\'elle était il y a 1,3 seconde.',
  },
  {
    name: 'Soleil (rayon)',
    size: 6.96e8,
    description: 'Notre étoile : rayon d\'environ 696 000 km, soit 109 fois le rayon terrestre.',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: 'La lumière met ~2,3 s pour traverser le Soleil d\'un bord à l\'autre.',
  },
  {
    name: 'Distance Terre-Soleil (UA)',
    size: 1.496e11,
    description: 'Une unité astronomique : ~150 millions de km. La lumière met 8 minutes et 20 secondes du Soleil à la Terre.',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: '⏱️ 8 min 20 s — Le Soleil que vous voyez est tel qu\'il était il y a 8 minutes. S\'il disparaissait, nous ne le saurions qu\' après ce délai.',
  },
  {
    name: 'Orbite de Neptune',
    size: 4.5e12,
    description: 'Le rayon de l\'orbite de Neptune, dernière planète du système solaire, est d\'environ 30 UA (4,5 milliards de km).',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: '⏱️ ~4 h — La lumière du Soleil met environ 4 heures pour atteindre Neptune.',
  },
  {
    name: 'Nuage de Oort',
    size: 1.5e16,
    description: 'Enveloppe sphérique de comètes entourant le système solaire, jusqu\'à ~1 année-lumière du Soleil.',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: '⏱️ ~1 an — La lumière met environ un an pour traverser le nuage de Oort, aux confins du système solaire.',
  },
  {
    name: 'Étoile la plus proche (Proxima du Centaure)',
    size: 4.0e16,
    description: 'Proxima Centauri est à 4,24 années-lumière. C\'est l\'étoile la plus proche du Soleil.',
    category: 'stellaire',
    color: '#3498db',
    lightTimeNote: '⏱️ 4,24 ans — La lumière de Proxima met plus de 4 ans pour nous atteindre. Nous la voyons telle qu\'elle était il y a 4 ans.',
  },
  // --- Galactique ---
  {
    name: 'Diamètre de la Voie lactée',
    size: 1e21,
    description: 'Notre galaxie spirale mesure environ 100 000 années-lumière de diamètre et contient 100 à 400 milliards d\'étoiles.',
    category: 'galactique',
    color: '#9b59b6',
    lightTimeNote: '⏱️ 100 000 ans — Il faut 100 000 ans à la lumière pour traverser la Voie lactée d\'un bord à l\'autre. Quand vous voyez le centre galactique, vous le voyez tel qu\'il était il y a 26 000 ans.',
  },
  {
    name: 'Distance à Andromède',
    size: 2.5e22,
    description: 'La galaxie d\'Andromède, notre plus proche grande voisine, est à 2,5 millions d\'années-lumière. Elle fusionnera avec la Voie lactée dans ~4 milliards d\'années.',
    category: 'galactique',
    color: '#9b59b6',
    lightTimeNote: '⏱️ 2,5 millions d\'ans — La lumière d\'Andromède met 2,5 millions d\'années pour nous atteindre. Nous la voyons telle qu\'elle était à l\'aube de l\'humanité.',
  },
  {
    name: 'Amas de la Vierge',
    size: 1e23,
    description: 'Amas de galaxies comprenant ~1 500 galaxies, dont la Voie lactée est un membre périphérique. Diamètre ~15 millions d\'al.',
    category: 'galactique',
    color: '#9b59b6',
    lightTimeNote: '⏱️ ~15-60 millions d\'ans — La lumière met des dizaines de millions d\'années pour traverser l\'amas de la Vierge, notre groupe local de galaxies.',
  },
  // --- Cosmologique ---
  {
    name: 'Superamas Laniakea',
    size: 5e24,
    description: 'Notre superamas local de galaxies, nommé Laniakea ("ciel immense" en hawaiien). Contient ~100 000 galaxies sur 520 millions d\'al.',
    category: 'cosmologique',
    color: '#e84393',
    lightTimeNote: '⏱️ ~520 millions d\'ans — La lumière met plus de 500 millions d\'années pour traverser Laniakea, notre superamas. Les dinosaures n\'étaient pas encore apparus quand cette lumière a été émise.',
  },
  {
    name: 'Univers observable',
    size: 8.8e26,
    description: 'Sphère de 93 milliards d\'années-lumière de diamètre centrée sur l\'observateur. Au-delà, la lumière n\'a pas eu le temps de nous atteindre.',
    category: 'cosmologique',
    color: '#e84393',
    lightTimeNote: '⏱️ 13,8 milliards d\'ans — L\'univers a 13,8 milliards d\'années. La lumière des objets les plus lointains a voyagé pendant presque toute l\'histoire de l\'univers pour nous atteindre. C\'est le fond diffus cosmologique, le "baby picture" de l\'univers.',
  },
];

export const MIN_LOG_SIZE = Math.log10(1.616e-35); // ~ -34.8
export const MAX_LOG_SIZE = Math.log10(8.8e26); // ~ 26.9

const C_LIGHT = 299792458; // vitesse de la lumière en m/s

export function formatSize(meters: number): string {
  if (meters < 1e-9) return `${formatNumber(meters * 1e12)} pm`;
  if (meters < 1e-6) return `${formatNumber(meters * 1e9)} nm`;
  if (meters < 1e-3) return `${formatNumber(meters * 1e6)} µm`;
  if (meters < 1) return `${formatNumber(meters * 1e3)} mm`;
  if (meters < 1e3) return `${formatNumber(meters)} m`;
  if (meters < 1e6) return `${formatNumber(meters / 1e3)} km`;
  if (meters < 1.496e11) return `${formatNumber(meters / 1e3)} km`;
  if (meters < 9.461e15) return `${formatNumber(meters / 1.496e11)} UA`;
  const al = meters / 9.461e15;
  if (al < 1e3) return `${formatNumber(al)} al`;
  if (al < 1e6) return `${formatNumber(al / 1e3)} 000 al`;
  if (al < 1e9) return `${formatNumber(al / 1e6)} millions al`;
  return `${formatNumber(al / 1e9)} milliards al`;
}

function formatNumber(n: number): string {
  if (n >= 100) return Math.round(n).toLocaleString('fr-FR');
  if (n >= 10) return n.toFixed(0);
  if (n >= 1) return n.toFixed(1);
  if (n >= 0.1) return n.toFixed(2);
  return n.toPrecision(2);
}

export function lightTimeSeconds(meters: number): number {
  return meters / C_LIGHT;
}

export function formatLightTime(meters: number): string {
  const s = lightTimeSeconds(meters);
  if (s < 1e-15) return `${formatNumber(s * 1e18)} as`;
  if (s < 1e-12) return `${formatNumber(s * 1e15)} fs`;
  if (s < 1e-9) return `${formatNumber(s * 1e12)} ps`;
  if (s < 1e-6) return `${formatNumber(s * 1e9)} ns`;
  if (s < 1e-3) return `${formatNumber(s * 1e6)} µs`;
  if (s < 1) return `${formatNumber(s * 1e3)} ms`;
  if (s < 90) return `${formatNumber(s)} s`;
  if (s < 5400) return `${formatNumber(s / 60)} min`;
  if (s < 172800) return `${formatNumber(s / 3600)} h`;
  if (s < 3.156e7) return `${formatNumber(s / 86400)} jours`;
  const years = s / 3.156e7;
  if (years < 1e3) return `${formatNumber(years)} ans`;
  if (years < 1e6) return `${formatNumber(years / 1e3)} 000 ans`;
  if (years < 1e9) return `${formatNumber(years / 1e6)} millions d'ans`;
  return `${formatNumber(years / 1e9)} milliards d'ans`;
}
