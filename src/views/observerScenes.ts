/**
 * Scènes immersives pour le Cosmic Observer — Version 2.
 * 6 scènes claires, graphismes lumineux, transitions nettes (pas de flou).
 * L'observateur est POSITIONNÉ à chaque échelle.
 */

export interface SceneContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  progress: number; // 0-1 : progression dans la plage de l'échelle
  time: number;
  zoom: number;
}

export type SceneRenderFn = (sc: SceneContext) => void;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawStarfield(sc: SceneContext, count: number, maxSize: number, speed = 1): void {
  const { ctx, width, height, time } = sc;
  for (let i = 0; i < count; i++) {
    const seed = i * 9973;
    const x = ((seed * 137.5 + time * speed * 2) % width + width) % width;
    const y = (seed * 89.7) % height;
    const size = ((seed * 7) % 100) / 100 * maxSize + 0.5;
    const alpha = 0.4 + ((seed * 13) % 10) / 12;
    const twinkle = Math.sin(time * 2 + i) * 0.2 + 0.8;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- SCÈNE 1 : ATOME (10⁻¹⁵ → 10⁻⁸ m) ----------
// Noyau central lumineux, orbitales électroniques bien visibles.

export const atomeScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond bleu nuit lumineux
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.8);
  bg.addColorStop(0, '#1a2a5a');
  bg.addColorStop(0.5, '#0a1530');
  bg.addColorStop(1, '#030510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Noyau central — gros et lumineux au début, rétrécit avec le zoom
  const nucleusSize = lerp(50, 12, easeInOut(progress));

  // Halo du noyau
  const nucleusGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, nucleusSize * 5);
  nucleusGlow.addColorStop(0, 'rgba(255, 120, 120, 0.8)');
  nucleusGlow.addColorStop(0.3, 'rgba(255, 80, 80, 0.3)');
  nucleusGlow.addColorStop(1, 'rgba(255, 80, 80, 0)');
  ctx.fillStyle = nucleusGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, nucleusSize * 5, 0, Math.PI * 2);
  ctx.fill();

  // Nucléons (protons rouges, neutrons bleus)
  const nucleonCount = 12;
  for (let i = 0; i < nucleonCount; i++) {
    const a = (i / nucleonCount) * Math.PI * 2 + time * 0.4;
    const r = nucleusSize * 0.5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    const isProton = i % 2 === 0;

    // Brillance
    const ng = ctx.createRadialGradient(px, py, 0, px, py, nucleusSize * 0.35);
    ng.addColorStop(0, isProton ? '#ff6666' : '#66aaff');
    ng.addColorStop(1, isProton ? '#cc2222' : '#2255cc');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(px, py, nucleusSize * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbitales électroniques — ellipses lumineuses bien visibles
  const orbitals = [
    { rx: 0.20, ry: 0.10, angle: 0, speed: 1.5, color: '80, 200, 255', width: 2 },
    { rx: 0.32, ry: 0.16, angle: Math.PI / 3, speed: 1.0, color: '100, 220, 255', width: 2 },
    { rx: 0.44, ry: 0.22, angle: -Math.PI / 4, speed: 0.7, color: '120, 180, 255', width: 2 },
  ];

  const orbitScale = lerp(0.6, 1.8, easeInOut(progress));

  orbitals.forEach((orb, idx) => {
    const rx = orb.rx * width * orbitScale;
    const ry = orb.ry * height * orbitScale;

    // Trace de l'orbitale (ellipse complète, lumineuse)
    ctx.strokeStyle = `rgba(${orb.color}, 0.25)`;
    ctx.lineWidth = orb.width;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, orb.angle, 0, Math.PI * 2);
    ctx.stroke();

    // Électron avec traînée lumineuse
    const electronT = time * orb.speed + idx * 2.1;
    const ex = Math.cos(electronT) * rx;
    const ey = Math.sin(electronT) * ry;
    const cosA = Math.cos(orb.angle);
    const sinA = Math.sin(orb.angle);
    const px = cx + ex * cosA - ey * sinA;
    const py = cy + ex * sinA + ey * cosA;

    // Traînée
    for (let t = 1; t <= 5; t++) {
      const tt = electronT - t * 0.08;
      const tx = Math.cos(tt) * rx;
      const ty = Math.sin(tt) * ry;
      const tpx = cx + tx * cosA - ty * sinA;
      const tpy = cy + tx * sinA + ty * cosA;
      ctx.fillStyle = `rgba(${orb.color}, ${0.3 - t * 0.05})`;
      ctx.beginPath();
      ctx.arc(tpx, tpy, 3 - t * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Électron
    const eg = ctx.createRadialGradient(px, py, 0, px, py, 12);
    eg.addColorStop(0, `rgba(${orb.color}, 1)`);
    eg.addColorStop(0.3, `rgba(${orb.color}, 0.5)`);
    eg.addColorStop(1, `rgba(${orb.color}, 0)`);
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Noyau atomique', cx, cy + nucleusSize * 5 + 30);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillText('protons ●  neutrons ●  électrons ○', cx, cy + nucleusSize * 5 + 50);
};

// ---------- SCÈNE 2 : HUMAIN (10⁻⁸ → 10³ m) ----------
// Du microscopique au paysage. Zoom progressif qui révèle le monde.

export const humainScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const horizon = height * 0.55;

  // Ciel lumineux — dégradé jour
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#4a90d9');
  sky.addColorStop(0.5, '#87ceeb');
  sky.addColorStop(1, '#c8e6f0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  // Soleil brillant
  const sunX = width * 0.75;
  const sunY = horizon * 0.25;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 100);
  sunGlow.addColorStop(0, 'rgba(255, 250, 220, 1)');
  sunGlow.addColorStop(0.2, 'rgba(255, 230, 150, 0.6)');
  sunGlow.addColorStop(1, 'rgba(255, 230, 150, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffef0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 25, 0, Math.PI * 2);
  ctx.fill();

  // Nuages blancs et visibles
  for (let i = 0; i < 5; i++) {
    const cloudX = ((i * 250 + time * 8) % (width + 300)) - 150;
    const cloudY = 50 + i * 35;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 70, 25, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX + 50, cloudY + 8, 50, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX - 40, cloudY + 5, 40, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sol — vert lumineux
  const ground = ctx.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, '#5aa04a');
  ground.addColorStop(0.5, '#3a7a2a');
  ground.addColorStop(1, '#1a4a10');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, width, height - horizon);

  // Collines lointaines
  ctx.fillStyle = '#4a8a3a';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= width; x += 20) {
    ctx.lineTo(x, horizon - Math.sin(x * 0.005) * 40 - Math.sin(x * 0.013) * 20);
  }
  ctx.lineTo(width, horizon);
  ctx.fill();

  // Arbre — grand et bien visible
  const treeX = width * 0.15;
  const treeScale = lerp(0.8, 1.5, progress);
  // Tronc
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(treeX - 8 * treeScale, horizon - 100 * treeScale, 16 * treeScale, 100 * treeScale);
  // Feuillage
  ctx.fillStyle = '#2a7a1a';
  ctx.beginPath();
  ctx.arc(treeX, horizon - 120 * treeScale, 45 * treeScale, 0, Math.PI * 2);
  ctx.arc(treeX - 35 * treeScale, horizon - 95 * treeScale, 30 * treeScale, 0, Math.PI * 2);
  ctx.arc(treeX + 35 * treeScale, horizon - 95 * treeScale, 30 * treeScale, 0, Math.PI * 2);
  ctx.fill();
  // Reflets sur le feuillage
  ctx.fillStyle = 'rgba(80, 180, 60, 0.5)';
  ctx.beginPath();
  ctx.arc(treeX - 10, horizon - 130 * treeScale, 20 * treeScale, 0, Math.PI * 2);
  ctx.fill();

  // Maison au loin (apparaît avec le progress)
  if (progress > 0.3) {
    const houseX = width * 0.75;
    const houseScale = lerp(0.3, 1, (progress - 0.3) / 0.7);
    ctx.fillStyle = '#e8d8c0';
    ctx.fillRect(houseX - 30 * houseScale, horizon - 40 * houseScale, 60 * houseScale, 40 * houseScale);
    // Toit
    ctx.fillStyle = '#a04030';
    ctx.beginPath();
    ctx.moveTo(houseX - 35 * houseScale, horizon - 40 * houseScale);
    ctx.lineTo(houseX, horizon - 65 * houseScale);
    ctx.lineTo(houseX + 35 * houseScale, horizon - 40 * houseScale);
    ctx.fill();
    // Fenêtre
    ctx.fillStyle = '#ffe080';
    ctx.fillRect(houseX - 10 * houseScale, horizon - 30 * houseScale, 20 * houseScale, 15 * houseScale);
  }

  // Silhouette humaine au centre — l'observateur
  const personX = width * 0.5;
  const personH = 80 * (1 + progress * 0.2);
  ctx.fillStyle = 'rgba(30, 30, 50, 0.9)';
  // Tête
  ctx.beginPath();
  ctx.arc(personX, horizon - personH, personH * 0.13, 0, Math.PI * 2);
  ctx.fill();
  // Corps
  ctx.beginPath();
  ctx.moveTo(personX - personH * 0.12, horizon - personH * 0.82);
  ctx.lineTo(personX + personH * 0.12, horizon - personH * 0.82);
  ctx.lineTo(personX + personH * 0.09, horizon);
  ctx.lineTo(personX - personH * 0.09, horizon);
  ctx.fill();
  // Bras
  ctx.strokeStyle = 'rgba(30, 30, 50, 0.9)';
  ctx.lineWidth = personH * 0.06;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(personX - personH * 0.1, horizon - personH * 0.7);
  ctx.lineTo(personX - personH * 0.2, horizon - personH * 0.4);
  ctx.moveTo(personX + personH * 0.1, horizon - personH * 0.7);
  ctx.lineTo(personX + personH * 0.2, horizon - personH * 0.4);
  ctx.stroke();

  // Oiseaux
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 180 + time * 40) % (width + 100)) - 50;
    const by = 80 + i * 30 + Math.sin(time * 2 + i) * 8;
    ctx.strokeStyle = 'rgba(40, 40, 60, 0.7)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.quadraticCurveTo(bx - 5, by - 7, bx, by);
    ctx.quadraticCurveTo(bx + 5, by - 7, bx + 10, by);
    ctx.stroke();
  }

  // Label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Votre échelle — le monde quotidien', width / 2, height - 20);
};

// ---------- SCÈNE 3 : TERRE (10³ → 10⁸ m) ----------
// La Terre vue de l'espace, lumineuse et détaillée.

export const terreScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2 + height * 0.25;

  // Espace avec étoiles brillantes
  ctx.fillStyle = '#030510';
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 150, 1.5, 0.3);

  // Taille de la Terre selon le progress
  const earthRadius = lerp(width * 1.2, width * 0.22, easeInOut(progress));

  // Halo atmosphérique lumineux
  const atmoGlow = ctx.createRadialGradient(cx, cy, earthRadius * 0.9, cx, cy, earthRadius * 1.2);
  atmoGlow.addColorStop(0, 'rgba(80, 180, 255, 0)');
  atmoGlow.addColorStop(0.4, 'rgba(80, 180, 255, 0.4)');
  atmoGlow.addColorStop(0.7, 'rgba(100, 200, 255, 0.2)');
  atmoGlow.addColorStop(1, 'rgba(100, 200, 255, 0)');
  ctx.fillStyle = atmoGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius * 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Océan — bleu vibrant
  const oceanGrad = ctx.createRadialGradient(cx - earthRadius * 0.3, cy - earthRadius * 0.3, 0, cx, cy, earthRadius);
  oceanGrad.addColorStop(0, '#2a7aca');
  oceanGrad.addColorStop(0.5, '#1a5aaa');
  oceanGrad.addColorStop(1, '#0a2a5a');
  ctx.fillStyle = oceanGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // Continents — verts et visibles
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.clip();

  const rotation = time * 0.03;
  const continents = [
    { x: 0.25, y: 0.2, w: 0.3, h: 0.18, rot: 0.3, color: '#3a9a4a' },
    { x: -0.15, y: 0.15, w: 0.18, h: 0.28, rot: -0.2, color: '#2a8a3a' },
    { x: 0.05, y: -0.25, w: 0.25, h: 0.12, rot: 0.5, color: '#4aaa5a' },
    { x: -0.25, y: -0.15, w: 0.15, h: 0.2, rot: 0.1, color: '#3a9a4a' },
    { x: 0.3, y: -0.05, w: 0.12, h: 0.22, rot: -0.4, color: '#2a8a3a' },
  ];

  continents.forEach((cont) => {
    const px = cx + (cont.x + Math.sin(rotation + cont.rot) * 0.08) * earthRadius;
    const py = cy + cont.y * earthRadius;
    ctx.fillStyle = cont.color;
    ctx.beginPath();
    ctx.ellipse(px, py, cont.w * earthRadius, cont.h * earthRadius, cont.rot + rotation, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nuages blancs
  for (let i = 0; i < 10; i++) {
    const cloudAngle = (i / 10) * Math.PI * 2 + rotation * 1.5;
    const cloudDist = earthRadius * (0.2 + (i % 4) * 0.18);
    const px = cx + Math.cos(cloudAngle) * cloudDist;
    const py = cy + Math.sin(cloudAngle) * cloudDist * 0.6;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(px, py, earthRadius * 0.1, earthRadius * 0.04, cloudAngle, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Reflet lumineux sur l'océan (côté jour)
  const shineGrad = ctx.createRadialGradient(cx - earthRadius * 0.4, cy - earthRadius * 0.4, 0, cx - earthRadius * 0.4, cy - earthRadius * 0.4, earthRadius * 0.6);
  shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
  shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shineGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // Lune (apparaît avec le progress)
  if (progress > 0.4) {
    const moonAppear = (progress - 0.4) / 0.6;
    const moonDist = lerp(earthRadius * 1.8, earthRadius * 3.5, moonAppear);
    const moonAngle = time * 0.08 + 1;
    const moonX = cx + Math.cos(moonAngle) * moonDist;
    const moonY = cy + Math.sin(moonAngle) * moonDist * 0.25 - earthRadius * 0.3;
    const moonR = Math.max(8, earthRadius * 0.25 * moonAppear);

    // Halo lunaire
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonR * 2);
    moonGlow.addColorStop(0, 'rgba(220, 220, 230, 0.3)');
    moonGlow.addColorStop(1, 'rgba(220, 220, 230, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c8c8d0';
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();
    // Cratères
    ctx.fillStyle = '#a8a8b0';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.2, moonR * 0.22, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.25, moonY + moonR * 0.3, moonR * 0.15, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.1, moonY - moonR * 0.4, moonR * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Label Lune
    if (moonAppear > 0.5) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Lune', moonX, moonY + moonR + 16);
    }
  }

  // Label Terre
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Planète Terre', cx, cy + earthRadius + 30);
};

// ---------- SCÈNE 4 : SYSTÈME SOLAIRE (10⁸ → 10¹⁶ m) ----------
// Le Soleil et les planètes en orbite, lumineux et coloré.

export const systemeSolaireScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond spatial
  ctx.fillStyle = '#030510';
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 200, 1.5, 0.2);

  // Soleil — gros et lumineux
  const sunRadius = lerp(35, 12, progress);
  const sunGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sunRadius * 6);
  sunGlow.addColorStop(0, 'rgba(255, 250, 200, 1)');
  sunGlow.addColorStop(0.15, 'rgba(255, 220, 100, 0.6)');
  sunGlow.addColorStop(0.4, 'rgba(255, 180, 50, 0.2)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, sunRadius * 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffef0';
  ctx.beginPath();
  ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // Planètes
  const planets = [
    { name: 'Mercure', dist: 0.10, size: 3, color: '#c0c0c0', speed: 2.5 },
    { name: 'Vénus', dist: 0.15, size: 5, color: '#f0d080', speed: 2.0 },
    { name: 'Terre', dist: 0.22, size: 5, color: '#4a9eff', speed: 1.5 },
    { name: 'Mars', dist: 0.30, size: 4, color: '#e06040', speed: 1.2 },
    { name: 'Jupiter', dist: 0.45, size: 14, color: '#d8b088', speed: 0.8 },
    { name: 'Saturne', dist: 0.62, size: 11, color: '#e8d8a0', speed: 0.6, ring: true },
    { name: 'Uranus', dist: 0.78, size: 8, color: '#a0e0e0', speed: 0.4 },
    { name: 'Neptune', dist: 0.92, size: 8, color: '#4060e0', speed: 0.3 },
  ];

  const systemScale = lerp(0.4, 1.0, easeInOut(Math.min(1, progress * 1.5)));
  const maxDist = Math.min(width, height) * 0.42 * systemScale;

  planets.forEach((planet, i) => {
    const orbitR = planet.dist * maxDist * 1.3;

    // Orbite visible
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitR, orbitR * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Position de la planète
    const angle = time * planet.speed * 0.4 + i * 1.7;
    const px = cx + Math.cos(angle) * orbitR;
    const py = cy + Math.sin(angle) * orbitR * 0.35;
    const pSize = Math.max(2, planet.size * systemScale);

    // Anneau de Saturne
    if (planet.ring) {
      ctx.strokeStyle = 'rgba(230, 210, 170, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(px, py, pSize * 2, pSize * 0.6, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200, 180, 140, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(px, py, pSize * 2.3, pSize * 0.7, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Planète avec dégradé
    const pg = ctx.createRadialGradient(px - pSize * 0.3, py - pSize * 0.3, 0, px, py, pSize);
    pg.addColorStop(0, planet.color);
    pg.addColorStop(1, darkenColor(planet.color, 40));
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pSize, 0, Math.PI * 2);
    ctx.fill();

    // Label
    if (systemScale > 0.5) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(planet.name, px, py - pSize - 8);
    }
  });

  // Étoiles proches (fin de scène)
  if (progress > 0.7) {
    const starAppear = (progress - 0.7) / 0.3;
    const nearbyStars = [
      { name: 'Proxima Centauri', x: 0.85, y: 0.15, dist: '4,2 al', color: '#ff8060' },
      { name: 'Sirius', x: 0.12, y: 0.85, dist: '8,6 al', color: '#a0c0ff' },
    ];

    nearbyStars.forEach((star) => {
      const sx = star.x * width;
      const sy = star.y * height;
      const sSize = 4 * starAppear;

      const starGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sSize * 5);
      starGlow.addColorStop(0, star.color + 'aa');
      starGlow.addColorStop(1, star.color + '00');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(sx, sy, sSize * 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(sx, sy, sSize, 0, Math.PI * 2);
      ctx.fill();

      if (starAppear > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${star.name} · ${star.dist}`, sx, sy + sSize + 16);
      }
    });
  }

  // Label Soleil
  ctx.fillStyle = 'rgba(255, 240, 150, 0.9)';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('☉ Soleil', cx, cy + sunRadius + 20);
};

// Helper pour assombrir une couleur hex
function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - percent);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - percent);
  const b = Math.max(0, (num & 0x0000ff) - percent);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// ---------- SCÈNE 5 : GALAXIE (10¹⁶ → 10²³ m) ----------
// La Voie lactée : bande laiteuse puis spirale complète, lumineuse.

export const galaxieScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond spatial
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, width);
  bg.addColorStop(0, '#0a0a20');
  bg.addColorStop(1, '#020208');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 250, 1.5, 0.15);

  if (progress < 0.4) {
    // Vue de l'intérieur : la bande laiteuse
    const bandProgress = progress / 0.4;
    const bandY = cy;

    // Bande laiteuse lumineuse
    const bandGrad = ctx.createLinearGradient(0, bandY - 100, 0, bandY + 100);
    bandGrad.addColorStop(0, 'rgba(200, 210, 255, 0)');
    bandGrad.addColorStop(0.3, `rgba(200, 210, 255, ${0.1 + bandProgress * 0.15})`);
    bandGrad.addColorStop(0.5, `rgba(255, 245, 230, ${0.25 + bandProgress * 0.2})`);
    bandGrad.addColorStop(0.7, `rgba(200, 210, 255, ${0.1 + bandProgress * 0.15})`);
    bandGrad.addColorStop(1, 'rgba(200, 210, 255, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, bandY - 100, width, 200);

    // Étoiles dans la bande
    for (let i = 0; i < 80; i++) {
      const sx = (i * 271) % width;
      const sy = bandY + Math.sin(i * 1.7) * 60;
      const brightness = 0.4 + Math.sin(time * 2 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Position du Soleil
    const sunX = width * 0.65;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sunX, bandY, 18 + Math.sin(time * 3) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 100, 0.9)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☉ Vous êtes ici', sunX, bandY - 30);
  } else {
    // Vue externe : spirale complète
    const spiralProgress = (progress - 0.4) / 0.6;
    const galaxyRadius = lerp(width * 0.15, width * 0.38, easeInOut(spiralProgress));
    const rotation = time * 0.08;

    // Halo galactique
    const haloGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, galaxyRadius * 1.5);
    haloGrad.addColorStop(0, 'rgba(255, 240, 200, 0.2)');
    haloGrad.addColorStop(0.3, 'rgba(200, 180, 255, 0.08)');
    haloGrad.addColorStop(1, 'rgba(200, 180, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, galaxyRadius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Bras spiraux — plus denses et lumineux
    const arms = 4;
    const starsPerArm = 300;
    for (let arm = 0; arm < arms; arm++) {
      const armAngle = (arm / arms) * Math.PI * 2 + rotation;
      for (let s = 0; s < starsPerArm; s++) {
        const t = s / starsPerArm;
        const spiralT = t * 4 * Math.PI;
        const r = t * galaxyRadius;
        const angle = armAngle + spiralT;
        const spread = (1 - t) * 25 + 8;
        const sx = cx + Math.cos(angle) * r + Math.sin(s * 12.3) * spread;
        const sy = cy + Math.sin(angle) * r * 0.35 + Math.cos(s * 7.7) * spread * 0.35;

        const brightness = 0.3 + (1 - t) * 0.6;
        const hue = t < 0.3 ? 50 : t < 0.6 ? 280 : 210;
        ctx.fillStyle = `hsla(${hue}, 80%, 75%, ${brightness * 0.7})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8 + (1 - t) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bulbe central lumineux
    const bulgeGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, galaxyRadius * 0.25);
    bulgeGrad.addColorStop(0, 'rgba(255, 250, 220, 0.9)');
    bulgeGrad.addColorStop(0.4, 'rgba(255, 220, 140, 0.5)');
    bulgeGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = bulgeGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, galaxyRadius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Position du Soleil
    const sunAngle = rotation + 2.5;
    const sunDist = galaxyRadius * 0.55;
    const sunX = cx + Math.cos(sunAngle) * sunDist;
    const sunY = cy + Math.sin(sunAngle) * sunDist * 0.35;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 6 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 100, 1)';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☉ Soleil', sunX, sunY - 14);

    // Andromède (fin de scène)
    if (spiralProgress > 0.6) {
      const andromedaAppear = (spiralProgress - 0.6) / 0.4;
      const ax = width * 0.12;
      const ay = height * 0.2;
      const aSize = 40 * andromedaAppear;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(0.5);
      const aGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, aSize);
      aGrad.addColorStop(0, `rgba(255, 245, 230, ${0.7 * andromedaAppear})`);
      aGrad.addColorStop(0.4, `rgba(220, 200, 255, ${0.3 * andromedaAppear})`);
      aGrad.addColorStop(1, 'rgba(220, 200, 255, 0)');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, aSize, aSize * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (andromedaAppear > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Andromède · 2,5 M al', ax, ay + aSize + 14);
      }
    }
  }
};

// ---------- SCÈNE 6 : UNIVERS (10²³ → 10²⁷ m) ----------
// La toile cosmique, lumineuse et structurée.

export const universScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;

  // Fond très sombre bleu
  ctx.fillStyle = '#020208';
  ctx.fillRect(0, 0, width, height);

  // Nœuds (amas de galaxies)
  const nodes: { x: number; y: number; size: number }[] = [];
  const nodeCount = 25;

  for (let i = 0; i < nodeCount; i++) {
    const seed = i * 7919;
    const x = ((seed * 137.5) % 100) / 100 * width;
    const y = ((seed * 89.7) % 100) / 100 * height;
    const size = 3 + ((seed * 7) % 6);
    nodes.push({ x, y, size });
  }

  // Filaments lumineux entre nœuds proches
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < width * 0.3) {
        const alpha = (1 - dist / (width * 0.3)) * 0.25;
        const pulse = Math.sin(time * 0.5 + i + j) * 0.08;
        ctx.strokeStyle = `rgba(140, 100, 220, ${Math.max(0, alpha + pulse)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Nœuds lumineux (amas de galaxies)
  nodes.forEach((node, i) => {
    const pulse = Math.sin(time * 1.5 + i) * 0.3 + 0.7;
    const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.size * 5);
    glow.addColorStop(0, `rgba(255, 230, 190, ${0.6 * pulse})`);
    glow.addColorStop(0.3, `rgba(200, 160, 255, ${0.25 * pulse})`);
    glow.addColorStop(1, 'rgba(200, 160, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 245, 225, ${0.9 * pulse})`;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Label Laniakea
  if (progress > 0.2 && progress < 0.6) {
    const lx = width * 0.5;
    const ly = height * 0.5;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.ellipse(lx, ly, width * 0.22, height * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Laniakea — notre superamas', lx, ly - height * 0.18 - 12);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255, 220, 100, 0.6)';
    ctx.fillText('520 millions d\'années-lumière', lx, ly - height * 0.18 + 4);
  }

  // Fond diffus cosmologique (fin de scène)
  if (progress > 0.7) {
    const cmbAppear = (progress - 0.7) / 0.3;
    ctx.globalAlpha = cmbAppear * 0.25;

    const cellSize = 25;
    for (let x = 0; x < width; x += cellSize) {
      for (let y = 0; y < height; y += cellSize) {
        const noise = Math.sin(x * 0.04 + time * 0.1) * Math.cos(y * 0.04 + time * 0.08);
        const temp = (noise + 1) / 2;
        const r = Math.round(temp * 120);
        const g = Math.round(temp * 60);
        const b = Math.round((1 - temp) * 120);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = `rgba(255, 255, 255, ${cmbAppear * 0.8})`;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Fond diffus cosmologique — la lumière du Big Bang', width / 2, height - 30);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = `rgba(255, 255, 255, ${cmbAppear * 0.6})`;
    ctx.fillText('13,8 milliards d\'années', width / 2, height - 14);
  }
};

// ---------- Registry des scènes ----------

export interface SceneDef {
  id: string;
  name: string;
  icon: string;
  logMin: number;
  logMax: number;
  render: SceneRenderFn;
  description: string;
  observerNote: string;
}

export const SCENES: SceneDef[] = [
  {
    id: 'atome',
    name: 'Atome',
    icon: '⚛',
    logMin: -15,
    logMax: -8,
    render: atomeScene,
    description: 'Noyau et électrons',
    observerNote: 'Vous êtes dans l\'atome. Le noyau est au centre, les électrons tournent dans leurs orbitales.',
  },
  {
    id: 'humain',
    name: 'Humain',
    icon: '🧍',
    logMin: -8,
    logMax: 3,
    render: humainScene,
    description: 'Le monde quotidien',
    observerNote: 'Vous êtes debout dans un paysage. Un arbre, une maison, des oiseaux, le Soleil. C\'est votre échelle.',
  },
  {
    id: 'terre',
    name: 'Terre',
    icon: '🌍',
    logMin: 3,
    logMax: 8,
    render: terreScene,
    description: 'La planète vue de l\'espace',
    observerNote: 'Vous vous élevez au-dessus de la Terre. Les continents, les océans, l\'atmosphère. La Lune apparaît.',
  },
  {
    id: 'systeme',
    name: 'Système solaire',
    icon: '☀',
    logMin: 8,
    logMax: 16,
    render: systemeSolaireScene,
    description: 'Soleil et planètes',
    observerNote: 'Vous voyez le système solaire. Huit planètes tournent autour du Soleil. Les étoiles proches apparaissent au loin.',
  },
  {
    id: 'galaxie',
    name: 'Galaxie',
    icon: '🌌',
    logMin: 16,
    logMax: 23,
    render: galaxieScene,
    description: 'La Voie lactée',
    observerNote: 'La bande laiteuse vue de l\'intérieur, puis la spirale complète. Andromède se profile au loin.',
  },
  {
    id: 'univers',
    name: 'Univers',
    icon: '✵',
    logMin: 23,
    logMax: 27,
    render: universScene,
    description: 'La toile cosmique',
    observerNote: 'Vous voyez la toile cosmique : filaments de galaxies et vides immenses. Le fond diffus du Big Bang apparaît.',
  },
];

// Helper exporté pour assombrir les couleurs
export { darkenColor };
