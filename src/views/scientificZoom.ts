/**
 * Moteur de zoom scientifique continu.
 *
 * Principe physique : la caméra a une position logarithmique P (log10 des mètres).
 * Chaque objet de taille logarithmique S est rendu à l'écran avec un rayon
 * proportionnel à 10^(S-P).
 *
 * - S = P  → l'objet est à taille "naturelle" à l'écran (sujet principal)
 * - S < P  → l'objet est plus petit que l'échelle de la caméra → petit point
 * - S > P  → l'objet est plus grand que l'échelle → on est À L'INTÉRIEUR
 *
 * C'est un zoom continu réel, pas des scènes découpées.
 */

export interface Landmark {
  id: string;
  name: string;
  logSize: number; // log10 de la taille caractéristique en mètres
  color: string;
  description: string;
  // Niveau de détail : 0 = point, 1 = forme simple, 2 = détaillé, 3 = très détaillé
  render: (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, time: number, detail: number) => void;
}

// ---------- Rendu des landmarks ----------

function renderAtom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  if (detail < 1) {
    // Point simple
    ctx.fillStyle = '#66aaff';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Noyau
  const nucleusR = r * 0.15;
  const ng = ctx.createRadialGradient(x, y, 0, x, y, nucleusR * 3);
  ng.addColorStop(0, 'rgba(255, 100, 100, 0.9)');
  ng.addColorStop(1, 'rgba(255, 100, 100, 0)');
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.arc(x, y, nucleusR * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5555';
  ctx.beginPath();
  ctx.arc(x, y, nucleusR, 0, Math.PI * 2);
  ctx.fill();

  if (detail >= 2) {
    // Orbitales électroniques
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI + time * 0.2;
      const orbR = r * (0.5 + i * 0.2);
      ctx.strokeStyle = `rgba(100, 180, 255, ${0.3 - i * 0.07})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, y, orbR, orbR * 0.4, angle, 0, Math.PI * 2);
      ctx.stroke();

      // Électron
      const ea = time * (1 + i * 0.3) + i * 2;
      const ex = x + Math.cos(ea) * orbR * Math.cos(angle) - Math.sin(ea) * orbR * 0.4 * Math.sin(angle);
      const ey = y + Math.cos(ea) * orbR * Math.sin(angle) + Math.sin(ea) * orbR * 0.4 * Math.cos(angle);
      ctx.fillStyle = '#aaddff';
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(1.5, r * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function renderHuman(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, _time: number, detail: number): void {
  if (detail < 1) {
    ctx.fillStyle = '#ffcc99';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Silhouette humaine stylisée (vue de face)
  const headR = r * 0.15;
  const bodyH = r * 1.2;
  const bodyW = r * 0.35;

  // Corps
  ctx.fillStyle = '#4a6fa5';
  ctx.beginPath();
  ctx.roundRect(x - bodyW / 2, y - bodyH * 0.3, bodyW, bodyH * 0.7, bodyW * 0.3);
  ctx.fill();

  // Tête
  ctx.fillStyle = '#ffcc99';
  ctx.beginPath();
  ctx.arc(x, y - bodyH * 0.45, headR, 0, Math.PI * 2);
  ctx.fill();

  // Jambes
  ctx.strokeStyle = '#2a3a5a';
  ctx.lineWidth = bodyW * 0.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - bodyW * 0.2, y + bodyH * 0.35);
  ctx.lineTo(x - bodyW * 0.25, y + bodyH * 0.6);
  ctx.moveTo(x + bodyW * 0.2, y + bodyH * 0.35);
  ctx.lineTo(x + bodyW * 0.25, y + bodyH * 0.6);
  ctx.stroke();

  if (detail >= 2) {
    // Bras
    ctx.strokeStyle = '#4a6fa5';
    ctx.lineWidth = bodyW * 0.25;
    ctx.beginPath();
    ctx.moveTo(x - bodyW * 0.4, y - bodyH * 0.2);
    ctx.lineTo(x - bodyW * 0.6, y + bodyH * 0.1);
    ctx.moveTo(x + bodyW * 0.4, y - bodyH * 0.2);
    ctx.lineTo(x + bodyW * 0.6, y + bodyH * 0.1);
    ctx.stroke();
  }
}

function renderEarth(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  if (detail < 1) {
    ctx.fillStyle = '#4a9eff';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Halo atmosphérique
  const atmo = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.15);
  atmo.addColorStop(0, 'rgba(80, 180, 255, 0)');
  atmo.addColorStop(0.5, 'rgba(80, 180, 255, 0.3)');
  atmo.addColorStop(1, 'rgba(80, 180, 255, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Océan
  const ocean = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  ocean.addColorStop(0, '#2a7aca');
  ocean.addColorStop(1, '#0a2a5a');
  ctx.fillStyle = ocean;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  if (detail >= 2) {
    // Continents
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    const rot = time * 0.02;
    const continents = [
      { dx: 0.2, dy: 0.1, rx: 0.3, ry: 0.2, rot: 0.3 },
      { dx: -0.2, dy: 0.15, rx: 0.15, ry: 0.25, rot: -0.2 },
      { dx: 0.05, dy: -0.25, rx: 0.25, ry: 0.12, rot: 0.5 },
      { dx: -0.25, dy: -0.1, rx: 0.12, ry: 0.18, rot: 0.1 },
    ];
    continents.forEach((c) => {
      ctx.fillStyle = '#3a9a4a';
      ctx.beginPath();
      ctx.ellipse(x + (c.dx + Math.sin(rot) * 0.05) * r, y + c.dy * r, c.rx * r, c.ry * r, c.rot + rot, 0, Math.PI * 2);
      ctx.fill();
    });

    // Nuages
    for (let i = 0; i < 6; i++) {
      const ca = (i / 6) * Math.PI * 2 + rot * 1.5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(ca) * r * 0.5, y + Math.sin(ca) * r * 0.3, r * 0.15, r * 0.05, ca, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function renderSun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  // Halo solaire (toujours visible, même de loin)
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  glow.addColorStop(0, 'rgba(255, 250, 200, 0.9)');
  glow.addColorStop(0.2, 'rgba(255, 220, 100, 0.5)');
  glow.addColorStop(0.5, 'rgba(255, 180, 50, 0.15)');
  glow.addColorStop(1, 'rgba(255, 150, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 4, 0, Math.PI * 2);
  ctx.fill();

  // Disque solaire
  ctx.fillStyle = '#fffef0';
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
  ctx.fill();

  if (detail >= 2 && r > 20) {
    // Granulation solaire
    ctx.fillStyle = 'rgba(255, 200, 80, 0.3)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time * 0.1;
      const d = r * 0.5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function renderSolarSystem(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  if (detail < 1) {
    ctx.fillStyle = '#ffcc66';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Le Soleil au centre
  const sunR = r * 0.08;
  const sunGlow = ctx.createRadialGradient(x, y, 0, x, y, sunR * 4);
  sunGlow.addColorStop(0, 'rgba(255, 250, 200, 0.9)');
  sunGlow.addColorStop(1, 'rgba(255, 200, 50, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(x, y, sunR * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffef0';
  ctx.beginPath();
  ctx.arc(x, y, sunR, 0, Math.PI * 2);
  ctx.fill();

  if (detail >= 2) {
    // Orbites planétaires
    const planets = [
      { dist: 0.15, size: 0.02, color: '#c0c0c0', speed: 2.0 },
      { dist: 0.25, size: 0.03, color: '#f0d080', speed: 1.5 },
      { dist: 0.35, size: 0.03, color: '#4a9eff', speed: 1.2 },
      { dist: 0.45, size: 0.025, color: '#e06040', speed: 1.0 },
      { dist: 0.65, size: 0.06, color: '#d8b088', speed: 0.6 },
      { dist: 0.85, size: 0.05, color: '#e8d8a0', speed: 0.4 },
    ];

    planets.forEach((p, i) => {
      const orbitR = p.dist * r;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, orbitR, orbitR * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      const a = time * p.speed * 0.3 + i * 1.7;
      const px = x + Math.cos(a) * orbitR;
      const py = y + Math.sin(a) * orbitR * 0.3;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1, p.size * r), 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function renderGalaxy(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  if (detail < 1) {
    ctx.fillStyle = '#ccccff';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Halo galactique
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 1.5);
  halo.addColorStop(0, 'rgba(255, 240, 200, 0.15)');
  halo.addColorStop(0.5, 'rgba(200, 180, 255, 0.05)');
  halo.addColorStop(1, 'rgba(200, 180, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  if (detail >= 2) {
    // Bras spiraux
    const arms = 4;
    const rotation = time * 0.05;
    for (let arm = 0; arm < arms; arm++) {
      const armAngle = (arm / arms) * Math.PI * 2 + rotation;
      for (let s = 0; s < 80; s++) {
        const t = s / 80;
        const spiralT = t * 4 * Math.PI;
        const sr = t * r;
        const angle = armAngle + spiralT;
        const sx = x + Math.cos(angle) * sr;
        const sy = y + Math.sin(angle) * sr * 0.35;
        const brightness = 0.3 + (1 - t) * 0.5;
        ctx.fillStyle = `hsla(${t < 0.3 ? 50 : 280}, 70%, 75%, ${brightness * 0.5})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, r * 0.01 * (1 - t + 0.3)), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bulbe central
    const bulge = ctx.createRadialGradient(x, y, 0, x, y, r * 0.2);
    bulge.addColorStop(0, 'rgba(255, 250, 220, 0.8)');
    bulge.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = bulge;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderUniverse(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, detail: number): void {
  // L'univers est partout — on dessine des filaments cosmiques
  if (detail < 1) return;

  const nodes: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i < 20; i++) {
    const seed = i * 7919;
    const nx = x + (((seed * 137.5) % 100) / 100 - 0.5) * r * 2;
    const ny = y + (((seed * 89.7) % 100) / 100 - 0.5) * r * 2;
    nodes.push({ x: nx, y: ny, s: 2 + ((seed * 7) % 4) });
  }

  // Filaments
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < r * 0.5) {
        ctx.strokeStyle = `rgba(140, 100, 220, ${(1 - dist / (r * 0.5)) * 0.2})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Nœuds
  nodes.forEach((n, i) => {
    const pulse = Math.sin(time * 1.5 + i) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(255, 240, 220, ${0.7 * pulse})`;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.s * pulse, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ---------- Definition des landmarks ----------

export const LANDMARKS: Landmark[] = [
  {
    id: 'atom',
    name: 'Atome',
    logSize: -10,
    color: '#66aaff',
    description: 'Noyau et cortège électronique — 0,1 nanomètre',
    render: renderAtom,
  },
  {
    id: 'human',
    name: 'Être humain',
    logSize: 0,
    color: '#ffcc99',
    description: 'Environ 1,7 mètre — votre échelle de référence',
    render: renderHuman,
  },
  {
    id: 'earth',
    name: 'Terre',
    logSize: 7,
    color: '#4a9eff',
    description: 'Diamètre de 12 742 km — notre planète',
    render: renderEarth,
  },
  {
    id: 'sun',
    name: 'Soleil',
    logSize: 9,
    color: '#ffcc00',
    description: 'Diamètre de 1,4 million de km — notre étoile',
    render: renderSun,
  },
  {
    id: 'solar-system',
    name: 'Système solaire',
    logSize: 13,
    color: '#ffaa44',
    description: 'Environ 9 milliards de km — jusqu\'à l\'orbite de Neptune',
    render: renderSolarSystem,
  },
  {
    id: 'galaxy',
    name: 'Voie lactée',
    logSize: 21,
    color: '#ccccff',
    description: '100 000 années-lumière — notre galaxie',
    render: renderGalaxy,
  },
  {
    id: 'universe',
    name: 'Univers observable',
    logSize: 27,
    color: '#aa88ff',
    description: '93 milliards d\'années-lumière — tout ce que nous pouvons voir',
    render: renderUniverse,
  },
];

export const MIN_LOG = -12;
export const MAX_LOG = 27;
