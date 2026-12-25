/**
 * Scènes immersives pour le Cosmic Observer.
 * Chaque échelle a sa propre scène rendue en canvas 2D avec perspective.
 * L'observateur est POSITIONNÉ à chaque échelle et voit le monde depuis ce point de vue.
 */

export interface SceneContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  progress: number; // 0-1 : progression dans la plage de l'échelle
  time: number; // temps en secondes pour les animations
  zoom: number; // facteur de zoom local (0.5 = dézoumé, 2 = zoomé)
}

export type SceneRenderFn = (sc: SceneContext) => void;

// ---------- Utilitaires ----------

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
    const size = ((seed * 7) % 100) / 100 * maxSize + 0.3;
    const alpha = 0.2 + ((seed * 13) % 10) / 15;
    const twinkle = Math.sin(time * 2 + i) * 0.2 + 0.8;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- SCÈNE 1 : SUBATOMIQUE (10⁻³⁵ → 10⁻¹⁵ m) ----------
// L'observateur est dans la mousse quantique. Particules virtuelles qui apparaissent/disparaissent.

export const subatomiqueScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;

  // Fond : dégradé violet/noir profond
  const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
  bg.addColorStop(0, '#1a0533');
  bg.addColorStop(0.5, '#0d0220');
  bg.addColorStop(1, '#000005');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Mousse quantique : fluctuations d'énergie
  const foamCount = 40;
  for (let i = 0; i < foamCount; i++) {
    const seed = i * 7919;
    const angle = (seed % 360) * (Math.PI / 180);
    const dist = ((seed * 31) % 100) / 100;
    const pulse = Math.sin(time * 3 + i * 1.7) * 0.5 + 0.5;
    const x = width / 2 + Math.cos(angle + time * 0.1) * dist * width * 0.4;
    const y = height / 2 + Math.sin(angle + time * 0.1) * dist * height * 0.4;
    const size = pulse * 3 + 1;
    const hue = 280 + pulse * 40;
    ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${pulse * 0.6})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lignes de fluctuation quantique
  ctx.strokeStyle = 'rgba(180, 100, 255, 0.15)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    const yBase = (i / 8) * height;
    for (let x = 0; x <= width; x += 10) {
      const y = yBase + Math.sin(x * 0.02 + time * 2 + i) * 20 * Math.sin(time + i);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // À mesure qu'on zoome (progress → 1), un noyau commence à apparaître
  if (progress > 0.6) {
    const appear = (progress - 0.6) / 0.4;
    const nucleusSize = appear * 30;
    const nx = width / 2;
    const ny = height / 2;

    // Halo du noyau
    const halo = ctx.createRadialGradient(nx, ny, 0, nx, ny, nucleusSize * 3);
    halo.addColorStop(0, `rgba(255, 80, 80, ${appear * 0.4})`);
    halo.addColorStop(1, 'rgba(255, 80, 80, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(nx, ny, nucleusSize * 3, 0, Math.PI * 2);
    ctx.fill();

    // Nucléons
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + time * 0.5;
      const r = nucleusSize * 0.5;
      const px = nx + Math.cos(a) * r;
      const py = ny + Math.sin(a) * r;
      ctx.fillStyle = i % 2 === 0 ? '#ff5555' : '#5599ff';
      ctx.beginPath();
      ctx.arc(px, py, nucleusSize * 0.3 * appear, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

// ---------- SCÈNE 2 : ATOMIQUE (10⁻¹⁵ → 10⁻⁹ m) ----------
// L'observateur est dans l'atome. Noyau central, orbitales électroniques en nuages de probabilité.

export const atomiqueScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond sombre bleu-nuit
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.7);
  bg.addColorStop(0, '#0a1530');
  bg.addColorStop(1, '#020208');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Noyau central (rétrécit à mesure qu'on zoome vers l'extérieur)
  const nucleusSize = lerp(40, 8, easeInOut(progress));
  const nucleusGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, nucleusSize * 4);
  nucleusGlow.addColorStop(0, 'rgba(255, 100, 100, 0.6)');
  nucleusGlow.addColorStop(0.3, 'rgba(255, 60, 60, 0.2)');
  nucleusGlow.addColorStop(1, 'rgba(255, 60, 60, 0)');
  ctx.fillStyle = nucleusGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, nucleusSize * 4, 0, Math.PI * 2);
  ctx.fill();

  // Nucléons
  const nucleonCount = 8;
  for (let i = 0; i < nucleonCount; i++) {
    const a = (i / nucleonCount) * Math.PI * 2 + time * 0.3;
    const r = nucleusSize * 0.4;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    const isProton = i % 2 === 0;
    ctx.fillStyle = isProton ? '#ff4444' : '#4488ff';
    ctx.beginPath();
    ctx.arc(px, py, nucleusSize * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbitales électroniques : nuages de probabilité (ellipses)
  const orbitals = [
    { rx: 0.15, ry: 0.08, angle: 0, speed: 1.2, color: '80, 180, 255' },
    { rx: 0.25, ry: 0.12, angle: Math.PI / 3, speed: 0.8, color: '100, 200, 255' },
    { rx: 0.35, ry: 0.18, angle: -Math.PI / 4, speed: 0.6, color: '120, 160, 255' },
    { rx: 0.42, ry: 0.25, angle: Math.PI / 6, speed: 0.4, color: '140, 140, 255' },
  ];

  const orbitScale = lerp(0.5, 1.5, easeInOut(progress));

  orbitals.forEach((orb, idx) => {
    const rx = orb.rx * width * orbitScale;
    const ry = orb.ry * height * orbitScale;

    // Nuage de probabilité (pointillés le long de l'ellipse)
    const dots = 60;
    for (let d = 0; d < dots; d++) {
      const t = (d / dots) * Math.PI * 2;
      const ex = Math.cos(t) * rx;
      const ey = Math.sin(t) * ry;
      const cosA = Math.cos(orb.angle);
      const sinA = Math.sin(orb.angle);
      const px = cx + ex * cosA - ey * sinA;
      const py = cy + ex * sinA + ey * cosA;
      const alpha = 0.1 + Math.sin(t * 3 + time * orb.speed + idx) * 0.08;
      ctx.fillStyle = `rgba(${orb.color}, ${Math.max(0, alpha)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Électron sur son orbitale
    const electronT = time * orb.speed + idx * 2;
    const ex = Math.cos(electronT) * rx;
    const ey = Math.sin(electronT) * ry;
    const cosA = Math.cos(orb.angle);
    const sinA = Math.sin(orb.angle);
    const px = cx + ex * cosA - ey * sinA;
    const py = cy + ex * sinA + ey * cosA;

    // Traînée de l'électron
    ctx.fillStyle = `rgba(${orb.color}, 0.8)`;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${orb.color}, 0.2)`;
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Transition vers le microscopique : des structures moléculaires apparaissent
  if (progress > 0.7) {
    const appear = (progress - 0.7) / 0.3;
    ctx.globalAlpha = appear * 0.5;
    for (let i = 0; i < 5; i++) {
      const mx = (i * 173) % width;
      const my = (i * 297) % height;
      ctx.strokeStyle = 'rgba(100, 200, 200, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mx, my, 20 + i * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx + 15, my + 10, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
};

// ---------- SCÈNE 3 : MICROSCOPIQUE (10⁻⁹ → 10⁻⁴ m) ----------
// Vue microscope : cellules, bactéries, virus flottant dans le champ de vision.

export const microscopiqueScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;

  // Fond : fluide biologique, vert-bleu sombre
  const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
  bg.addColorStop(0, '#0a2a2a');
  bg.addColorStop(0.6, '#051515');
  bg.addColorStop(1, '#020808');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Particules en suspension (mouvement brownien)
  for (let i = 0; i < 80; i++) {
    const seed = i * 3571;
    const baseX = (seed * 137.5) % width;
    const baseY = (seed * 89.7) % height;
    const x = baseX + Math.sin(time * 0.5 + i) * 15;
    const y = baseY + Math.cos(time * 0.3 + i * 1.3) * 15;
    const size = 1 + ((seed * 7) % 3);
    ctx.fillStyle = `rgba(100, 200, 180, ${0.1 + (i % 5) * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cellules : grands cercles avec noyau
  const cellCount = Math.floor(lerp(2, 6, progress));
  for (let i = 0; i < cellCount; i++) {
    const seed = i * 12347;
    const cx = ((seed * 137.5) % (width * 0.8)) + width * 0.1 + Math.sin(time * 0.2 + i) * 20;
    const cy = ((seed * 89.7) % (height * 0.7)) + height * 0.15 + Math.cos(time * 0.15 + i) * 15;
    const radius = lerp(30, 80, ((seed * 7) % 100) / 100) * (1 + progress * 0.5);

    // Membrane cellulaire
    const cellGrad = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius);
    cellGrad.addColorStop(0, 'rgba(60, 180, 160, 0.15)');
    cellGrad.addColorStop(0.8, 'rgba(40, 140, 120, 0.08)');
    cellGrad.addColorStop(1, 'rgba(60, 200, 180, 0.25)');
    ctx.fillStyle = cellGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(80, 220, 200, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Noyau
    ctx.fillStyle = 'rgba(100, 80, 200, 0.3)';
    ctx.beginPath();
    ctx.arc(cx + Math.sin(time * 0.3 + i) * 5, cy + Math.cos(time * 0.2 + i) * 5, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Organites
    for (let o = 0; o < 5; o++) {
      const oa = (o / 5) * Math.PI * 2 + time * 0.1;
      const or = radius * 0.5;
      ctx.fillStyle = 'rgba(80, 200, 160, 0.2)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(oa) * or, cy + Math.sin(oa) * or, radius * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bactéries : petits bâtonnets qui nagent (apparaissent avec le progress)
  if (progress > 0.3) {
    const bactCount = Math.floor((progress - 0.3) * 20);
    for (let i = 0; i < bactCount; i++) {
      const seed = i * 5431;
      const bx = ((seed * 137.5 + time * 20) % width + width) % width;
      const by = (seed * 89.7) % height + Math.sin(time + i) * 10;
      const angle = Math.sin(time * 0.5 + i) * 0.5;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(200, 255, 100, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Flagelle
      ctx.strokeStyle = 'rgba(200, 255, 100, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.quadraticCurveTo(-15, Math.sin(time * 5 + i) * 5, -20, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Réticule de microscope
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.4, 0, Math.PI * 2);
  ctx.stroke();
};

// ---------- SCÈNE 4 : HUMAIN (10⁻⁴ → 10² m) ----------
// Perspective humaine : on est debout dans un paysage, on voit des objets à notre échelle.

export const humainScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const horizon = height * 0.55;

  // Ciel : dégradé jour/coucher de soleil selon le progress
  const skyHue = lerp(210, 30, progress * 0.5);
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, `hsl(${skyHue}, 60%, 25%)`);
  sky.addColorStop(0.7, `hsl(${skyHue + 20}, 50%, 45%)`);
  sky.addColorStop(1, `hsl(${skyHue + 40}, 60%, 60%)`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  // Soleil
  const sunX = width * 0.7;
  const sunY = horizon * 0.3;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 80);
  sunGlow.addColorStop(0, 'rgba(255, 240, 200, 0.8)');
  sunGlow.addColorStop(0.3, 'rgba(255, 200, 100, 0.3)');
  sunGlow.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();

  // Nuages
  for (let i = 0; i < 4; i++) {
    const cloudX = ((i * 300 + time * 5) % (width + 200)) - 100;
    const cloudY = 40 + i * 30;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 60, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX + 40, cloudY + 5, 40, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sol
  const ground = ctx.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, '#3a5a2a');
  ground.addColorStop(1, '#1a2a10');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, width, height - horizon);

  // Collines lointaines
  ctx.fillStyle = '#2a4a20';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= width; x += 20) {
    ctx.lineTo(x, horizon - Math.sin(x * 0.005) * 30 - Math.sin(x * 0.013) * 15);
  }
  ctx.lineTo(width, horizon);
  ctx.fill();

  // Arbre à gauche (référence d'échelle humaine)
  const treeX = width * 0.15;
  const treeScale = lerp(0.5, 1.2, progress);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(treeX - 5 * treeScale, horizon - 80 * treeScale, 10 * treeScale, 80 * treeScale);
  ctx.fillStyle = '#2a5a1a';
  ctx.beginPath();
  ctx.arc(treeX, horizon - 90 * treeScale, 35 * treeScale, 0, Math.PI * 2);
  ctx.arc(treeX - 25 * treeScale, horizon - 75 * treeScale, 25 * treeScale, 0, Math.PI * 2);
  ctx.arc(treeX + 25 * treeScale, horizon - 75 * treeScale, 25 * treeScale, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette humaine au centre (l'observateur)
  const personX = width * 0.5;
  const personH = 60 * (1 + progress * 0.3);
  ctx.fillStyle = 'rgba(20, 20, 30, 0.8)';
  // Tête
  ctx.beginPath();
  ctx.arc(personX, horizon - personH, personH * 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Corps
  ctx.beginPath();
  ctx.moveTo(personX - personH * 0.1, horizon - personH * 0.85);
  ctx.lineTo(personX + personH * 0.1, horizon - personH * 0.85);
  ctx.lineTo(personX + personH * 0.08, horizon);
  ctx.lineTo(personX - personH * 0.08, horizon);
  ctx.fill();

  // Oiseaux
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 200 + time * 30) % (width + 100)) - 50;
    const by = 60 + i * 25 + Math.sin(time * 2 + i) * 5;
    ctx.strokeStyle = 'rgba(30, 30, 40, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 8, by);
    ctx.stroke();
  }
};

// ---------- SCÈNE 5 : TERRESTRE (10² → 10⁷ m) ----------
// Vue depuis l'espace : la Terre avec sa courbure, son atmosphère, les continents.

export const terrestreScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2 + height * 0.3;

  // Espace noir avec étoiles
  ctx.fillStyle = '#000005';
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 100, 1.2, 0.5);

  // La Terre grossit à mesure qu'on dézoome (progress 0 = proche, 1 = loin)
  const earthRadius = lerp(width * 1.5, width * 0.25, easeInOut(progress));

  // Halo atmosphérique
  const atmoGlow = ctx.createRadialGradient(cx, cy, earthRadius * 0.95, cx, cy, earthRadius * 1.15);
  atmoGlow.addColorStop(0, 'rgba(80, 160, 255, 0)');
  atmoGlow.addColorStop(0.5, 'rgba(80, 160, 255, 0.3)');
  atmoGlow.addColorStop(1, 'rgba(80, 160, 255, 0)');
  ctx.fillStyle = atmoGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Océan (base de la Terre)
  const oceanGrad = ctx.createRadialGradient(cx - earthRadius * 0.3, cy - earthRadius * 0.3, 0, cx, cy, earthRadius);
  oceanGrad.addColorStop(0, '#1a5aaa');
  oceanGrad.addColorStop(0.7, '#0a3a7a');
  oceanGrad.addColorStop(1, '#051a3a');
  ctx.fillStyle = oceanGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // Continents (formes simplifiées qui tournent lentement)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.clip();

  const rotation = time * 0.02;
  const continents = [
    { x: 0.3, y: 0.3, w: 0.25, h: 0.15, rot: 0.3 },
    { x: -0.2, y: 0.1, w: 0.15, h: 0.25, rot: -0.2 },
    { x: 0.1, y: -0.3, w: 0.2, h: 0.1, rot: 0.5 },
    { x: -0.3, y: -0.2, w: 0.12, h: 0.18, rot: 0.1 },
    { x: 0.35, y: -0.1, w: 0.1, h: 0.2, rot: -0.4 },
  ];

  continents.forEach((cont) => {
    const px = cx + (cont.x + Math.sin(rotation + cont.rot) * 0.1) * earthRadius;
    const py = cy + cont.y * earthRadius;
    ctx.fillStyle = '#2a6a3a';
    ctx.beginPath();
    ctx.ellipse(px, py, cont.w * earthRadius, cont.h * earthRadius, cont.rot + rotation, 0, Math.PI * 2);
    ctx.fill();
    // Terres plus claires
    ctx.fillStyle = '#3a8a4a';
    ctx.beginPath();
    ctx.ellipse(px + 5, py - 3, cont.w * earthRadius * 0.6, cont.h * earthRadius * 0.6, cont.rot + rotation, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nuages
  for (let i = 0; i < 8; i++) {
    const cloudAngle = (i / 8) * Math.PI * 2 + rotation * 2;
    const cloudDist = earthRadius * (0.3 + (i % 3) * 0.2);
    const px = cx + Math.cos(cloudAngle) * cloudDist;
    const py = cy + Math.sin(cloudAngle) * cloudDist * 0.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.ellipse(px, py, earthRadius * 0.08, earthRadius * 0.03, cloudAngle, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Terminator (ligne jour/nuit)
  const termGrad = ctx.createLinearGradient(cx - earthRadius, cy, cx + earthRadius, cy);
  termGrad.addColorStop(0, 'rgba(0, 0, 10, 0.7)');
  termGrad.addColorStop(0.5, 'rgba(0, 0, 10, 0)');
  termGrad.addColorStop(1, 'rgba(0, 0, 10, 0)');
  ctx.fillStyle = termGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // Lune (apparaît quand on dézoome)
  if (progress > 0.5) {
    const moonAppear = (progress - 0.5) / 0.5;
    const moonDist = lerp(earthRadius * 1.5, earthRadius * 3, moonAppear);
    const moonAngle = time * 0.05;
    const moonX = cx + Math.cos(moonAngle) * moonDist;
    const moonY = cy + Math.sin(moonAngle) * moonDist * 0.3;
    const moonR = earthRadius * 0.27 * moonAppear;

    ctx.fillStyle = '#aaa';
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();
    // Cratères
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.2, moonR * 0.2, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.2, moonY + moonR * 0.3, moonR * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
};

// ---------- SCÈNE 6 : STELLAIRE (10⁷ → 10¹⁶ m) ----------
// Le système solaire vu de l'extérieur, puis les étoiles proches.

export const stellaireScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond spatial
  ctx.fillStyle = '#000005';
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 200, 1.5, 0.3);

  // Le Soleil au centre
  const sunRadius = lerp(30, 8, progress);
  const sunGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sunRadius * 5);
  sunGlow.addColorStop(0, 'rgba(255, 240, 150, 0.8)');
  sunGlow.addColorStop(0.2, 'rgba(255, 200, 50, 0.4)');
  sunGlow.addColorStop(0.5, 'rgba(255, 150, 0, 0.1)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, sunRadius * 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff8d0';
  ctx.beginPath();
  ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // Orbites et planètes
  const planets = [
    { name: 'Mercure', dist: 0.08, size: 2, color: '#aaa', speed: 2.0 },
    { name: 'Vénus', dist: 0.12, size: 4, color: '#e8c080', speed: 1.5 },
    { name: 'Terre', dist: 0.17, size: 4, color: '#4a9eff', speed: 1.2 },
    { name: 'Mars', dist: 0.22, size: 3, color: '#e06040', speed: 1.0 },
    { name: 'Jupiter', dist: 0.35, size: 10, color: '#d8b088', speed: 0.6 },
    { name: 'Saturne', dist: 0.48, size: 8, color: '#e8d8a0', speed: 0.45, ring: true },
    { name: 'Uranus', dist: 0.60, size: 6, color: '#a0e0e0', speed: 0.3 },
    { name: 'Neptune', dist: 0.70, size: 6, color: '#4060e0', speed: 0.25 },
  ];

  const systemScale = lerp(0.3, 1.0, easeInOut(Math.min(1, progress * 2)));
  const maxDist = Math.min(width, height) * 0.45 * systemScale;

  planets.forEach((planet, i) => {
    const orbitR = planet.dist * maxDist * 1.4;

    // Orbite
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitR, orbitR * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Planète
    const angle = time * planet.speed * 0.3 + i * 1.7;
    const px = cx + Math.cos(angle) * orbitR;
    const py = cy + Math.sin(angle) * orbitR * 0.4;
    const pSize = planet.size * systemScale;

    // Anneau de Saturne
    if (planet.ring) {
      ctx.strokeStyle = 'rgba(220, 200, 160, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px, py, pSize * 1.8, pSize * 0.5, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = planet.color;
    ctx.beginPath();
    ctx.arc(px, py, pSize, 0, Math.PI * 2);
    ctx.fill();

    // Label pour les planètes principales
    if (systemScale > 0.6 && (planet.name === 'Terre' || planet.name === 'Jupiter' || planet.name === 'Saturne')) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(planet.name, px, py - pSize - 5);
    }
  });

  // Étoiles proches (apparaissent quand on dézoome davantage)
  if (progress > 0.6) {
    const starAppear = (progress - 0.6) / 0.4;
    const nearbyStars = [
      { name: 'Proxima', x: 0.8, y: 0.2, dist: 4.24, color: '#ff8060' },
      { name: 'α Centauri', x: 0.85, y: 0.25, dist: 4.37, color: '#ffe080' },
      { name: 'Barnard', x: 0.15, y: 0.3, dist: 5.96, color: '#ff6040' },
      { name: 'Sirius', x: 0.2, y: 0.8, dist: 8.6, color: '#a0c0ff' },
    ];

    nearbyStars.forEach((star) => {
      const sx = star.x * width;
      const sy = star.y * height;
      const sSize = 3 * starAppear;

      const starGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sSize * 4);
      starGlow.addColorStop(0, star.color + '88');
      starGlow.addColorStop(1, star.color + '00');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(sx, sy, sSize * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(sx, sy, sSize, 0, Math.PI * 2);
      ctx.fill();

      if (starAppear > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '9px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${star.name} (${star.dist} al)`, sx, sy + sSize + 12);
      }
    });
  }
};

// ---------- SCÈNE 7 : GALACTIQUE (10¹⁶ → 10²³ m) ----------
// La Voie lactée vue de l'intérieur puis de l'extérieur, puis les galaxies proches.

export const galactiqueScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;
  const cx = width / 2;
  const cy = height / 2;

  // Fond spatial profond
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, width);
  bg.addColorStop(0, '#0a0518');
  bg.addColorStop(1, '#000002');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  drawStarfield(sc, 300, 1.5, 0.2);

  // Phase 1 (progress 0-0.5) : vue de l'intérieur de la galaxie — bande laiteuse
  // Phase 2 (progress 0.5-1) : vue de l'extérieur — spirale complète

  if (progress < 0.5) {
    // Vue interne : la bande de la Voie lactée traverse le ciel
    const bandProgress = progress * 2;
    const bandY = cy + Math.sin(time * 0.1) * 10;

    // Bande laiteuse (dégradé horizontal flou)
    const bandGrad = ctx.createLinearGradient(0, bandY - 80, 0, bandY + 80);
    bandGrad.addColorStop(0, 'rgba(200, 200, 255, 0)');
    bandGrad.addColorStop(0.3, `rgba(200, 200, 255, ${0.05 + bandProgress * 0.1})`);
    bandGrad.addColorStop(0.5, `rgba(255, 240, 220, ${0.15 + bandProgress * 0.15})`);
    bandGrad.addColorStop(0.7, `rgba(200, 200, 255, ${0.05 + bandProgress * 0.1})`);
    bandGrad.addColorStop(1, 'rgba(200, 200, 255, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, bandY - 80, width, 160);

    // Poussière interstellaire (zones sombres dans la bande)
    for (let i = 0; i < 15; i++) {
      const dx = ((i * 173 + time * 2) % width);
      const dy = bandY + Math.sin(i * 2.3) * 30;
      ctx.fillStyle = `rgba(10, 5, 20, ${0.3 + (i % 3) * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 30 + (i % 5) * 10, 8 + (i % 3) * 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Étoiles brillantes dans la bande
    for (let i = 0; i < 50; i++) {
      const sx = (i * 271) % width;
      const sy = bandY + Math.sin(i * 1.7) * 50;
      const brightness = 0.3 + Math.sin(time * 2 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Indication : "Vous êtes ici" — position du Soleil
    const sunX = width * 0.7;
    const sunY = bandY;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 15 + Math.sin(time * 3) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☉ Vous êtes ici', sunX, sunY - 25);
  } else {
    // Vue externe : la spirale de la Voie lactée
    const spiralProgress = (progress - 0.5) * 2;
    const galaxyRadius = lerp(width * 0.1, width * 0.35, easeInOut(spiralProgress));
    const rotation = time * 0.05;

    // Halo galactique
    const haloGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, galaxyRadius * 1.5);
    haloGrad.addColorStop(0, 'rgba(255, 240, 200, 0.15)');
    haloGrad.addColorStop(0.3, 'rgba(200, 180, 255, 0.05)');
    haloGrad.addColorStop(1, 'rgba(200, 180, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, galaxyRadius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Bras spiraux
    const arms = 4;
    const starsPerArm = 200;
    for (let arm = 0; arm < arms; arm++) {
      const armAngle = (arm / arms) * Math.PI * 2 + rotation;
      for (let s = 0; s < starsPerArm; s++) {
        const t = s / starsPerArm;
        const spiralT = t * 4 * Math.PI;
        const r = t * galaxyRadius;
        const angle = armAngle + spiralT;
        const spread = (1 - t) * 20 + 5;
        const sx = cx + Math.cos(angle) * r + (Math.random() - 0.5) * spread;
        const sy = cy + Math.sin(angle) * r * 0.4 + (Math.random() - 0.5) * spread * 0.4;

        const brightness = 0.2 + (1 - t) * 0.5;
        const hue = t < 0.3 ? 60 : t < 0.6 ? 280 : 210;
        ctx.fillStyle = `hsla(${hue}, 70%, 80%, ${brightness * 0.6})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.5 + (1 - t) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bulbe central
    const bulgeGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, galaxyRadius * 0.2);
    bulgeGrad.addColorStop(0, 'rgba(255, 240, 200, 0.8)');
    bulgeGrad.addColorStop(0.5, 'rgba(255, 200, 120, 0.3)');
    bulgeGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = bulgeGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, galaxyRadius * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Position du Soleil dans la galaxie
    const sunAngle = rotation + 2.5;
    const sunDist = galaxyRadius * 0.55;
    const sunX = cx + Math.cos(sunAngle) * sunDist;
    const sunY = cy + Math.sin(sunAngle) * sunDist * 0.4;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 5 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 100, 0.9)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☉ Soleil', sunX, sunY - 12);

    // Galaxies proches (apparaissent à la fin)
    if (spiralProgress > 0.7) {
      const galAppear = (spiralProgress - 0.7) / 0.3;
      const galaxies = [
        { name: 'Andromède', x: 0.15, y: 0.2, size: 30, angle: 0.5 },
        { name: 'Triangle', x: 0.85, y: 0.25, size: 15, angle: -0.3 },
        { name: 'LMC', x: 0.8, y: 0.8, size: 12, angle: 0.8 },
      ];

      galaxies.forEach((gal) => {
        const gx = gal.x * width;
        const gy = gal.y * height;
        const gSize = gal.size * galAppear;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(gal.angle);
        const galGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, gSize);
        galGrad.addColorStop(0, `rgba(255, 240, 220, ${0.6 * galAppear})`);
        galGrad.addColorStop(0.5, `rgba(200, 180, 255, ${0.2 * galAppear})`);
        galGrad.addColorStop(1, 'rgba(200, 180, 255, 0)');
        ctx.fillStyle = galGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, gSize, gSize * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (galAppear > 0.5) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.font = '9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(gal.name, gx, gy + gSize + 10);
        }
      });
    }
  }
};

// ---------- SCÈNE 8 : COSMOLOGIQUE (10²³ → 10²⁷ m) ----------
// La toile cosmique : filaments de galaxies, vides, et le fond diffus cosmologique.

export const cosmologiqueScene: SceneRenderFn = (sc) => {
  const { ctx, width, height, progress, time } = sc;

  // Fond très sombre
  ctx.fillStyle = '#000002';
  ctx.fillRect(0, 0, width, height);

  // Toile cosmique : filaments de matière noire et galaxies
  const nodes: { x: number; y: number; size: number }[] = [];
  const nodeCount = 30;

  // Générer des nœuds (amas de galaxies) de manière déterministe
  for (let i = 0; i < nodeCount; i++) {
    const seed = i * 7919;
    const x = ((seed * 137.5) % 100) / 100 * width;
    const y = ((seed * 89.7) % 100) / 100 * height;
    const size = 2 + ((seed * 7) % 5);
    nodes.push({ x, y, size });
  }

  // Filaments : lignes entre nœuds proches
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < width * 0.25) {
        const alpha = (1 - dist / (width * 0.25)) * 0.15;
        const pulse = Math.sin(time * 0.5 + i + j) * 0.05;
        ctx.strokeStyle = `rgba(120, 80, 200, ${alpha + pulse})`;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Nœuds : amas de galaxies (points lumineux)
  nodes.forEach((node, i) => {
    const pulse = Math.sin(time * 1.5 + i) * 0.3 + 0.7;
    const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.size * 4);
    glow.addColorStop(0, `rgba(255, 220, 180, ${0.5 * pulse})`);
    glow.addColorStop(0.3, `rgba(200, 150, 255, ${0.2 * pulse})`);
    glow.addColorStop(1, 'rgba(200, 150, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 240, 220, ${0.8 * pulse})`;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Vides cosmiques : grandes zones sombres
  for (let i = 0; i < 5; i++) {
    const vx = ((i * 331) % width);
    const vy = ((i * 197) % height);
    const vRadius = 60 + (i % 3) * 30;
    const voidGrad = ctx.createRadialGradient(vx, vy, 0, vx, vy, vRadius);
    voidGrad.addColorStop(0, 'rgba(0, 0, 5, 0.8)');
    voidGrad.addColorStop(1, 'rgba(0, 0, 5, 0)');
    ctx.fillStyle = voidGrad;
    ctx.beginPath();
    ctx.arc(vx, vy, vRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fond diffus cosmologique (apparaît à la fin) : fluctuations de température
  if (progress > 0.7) {
    const cmbAppear = (progress - 0.7) / 0.3;
    ctx.globalAlpha = cmbAppear * 0.3;

    const cellSize = 20;
    for (let x = 0; x < width; x += cellSize) {
      for (let y = 0; y < height; y += cellSize) {
        const noise = Math.sin(x * 0.05 + time * 0.1) * Math.cos(y * 0.05 + time * 0.08);
        const temp = (noise + 1) / 2;
        const r = Math.round(temp * 100);
        const g = Math.round(temp * 50);
        const b = Math.round((1 - temp) * 100);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = `rgba(255, 255, 255, ${cmbAppear * 0.7})`;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Fond diffus cosmologique — la lumière du Big Bang (13,8 milliards d\'ans)', width / 2, height - 20);
  }

  // Label Laniakea
  if (progress > 0.3 && progress < 0.7) {
    const lx = width * 0.5;
    const ly = height * 0.5;
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(lx, ly, width * 0.2, height * 0.15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 220, 100, 0.7)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Laniakea — notre superamas (520 millions d\'al)', lx, ly - height * 0.15 - 10);
  }
};

// ---------- Registry des scènes ----------

export interface SceneDef {
  name: string;
  logMin: number;
  logMax: number;
  render: SceneRenderFn;
  description: string;
  observerNote: string;
}

export const SCENES: SceneDef[] = [
  {
    name: 'Mousse quantique',
    logMin: -35,
    logMax: -15,
    render: subatomiqueScene,
    description: 'Échelle de Planck → noyau atomique',
    observerNote: 'Vous êtes dans la mousse quantique. Des particules virtuelles apparaissent et disparaissent. Au centre, un noyau commence à se former.',
  },
  {
    name: 'Dans l\'atome',
    logMin: -15,
    logMax: -9,
    render: atomiqueScene,
    description: 'Noyau → atome → molécule',
    observerNote: 'Vous êtes à l\'intérieur d\'un atome. Le noyau est au centre, les électrons dansent dans leurs orbitales comme des nuages de probabilité.',
  },
  {
    name: 'Monde microscopique',
    logMin: -9,
    logMax: -4,
    render: microscopiqueScene,
    description: 'Virus → bactéries → cellules',
    observerNote: 'Vous flottez dans un fluide biologique. Des cellules pulsent autour de vous, des bactéries nagent. C\'est le monde du microscope.',
  },
  {
    name: 'Échelle humaine',
    logMin: -4,
    logMax: 2,
    render: humainScene,
    description: 'Objets quotidiens → paysage',
    observerNote: 'Vous êtes debout dans un paysage. Un arbre, des oiseaux, le Soleil. C\'est le monde à votre échelle — celui que vous connaissez.',
  },
  {
    name: 'Planète Terre',
    logMin: 2,
    logMax: 7,
    render: terrestreScene,
    description: 'Paysage → planète vue de l\'espace',
    observerNote: 'Vous vous élevez au-dessus de la Terre. La courbure de la planète apparaît, l\'atmosphère bleute, la Lune se dévoile.',
  },
  {
    name: 'Système solaire',
    logMin: 7,
    logMax: 16,
    render: stellaireScene,
    description: 'Terre → orbites planétaires → étoiles proches',
    observerNote: 'Vous voyez le système solaire entier. Les planètes tournent autour du Soleil. Au loin, les étoiles les plus proches apparaissent.',
  },
  {
    name: 'Galaxie',
    logMin: 16,
    logMax: 23,
    render: galactiqueScene,
    description: 'Voie lactée de l\'intérieur → spirale → galaxies voisines',
    observerNote: 'D\'abord la bande laiteuse vu de l\'intérieur, puis la spirale complète de la Voie lactée. Andromède se profile au loin.',
  },
  {
    name: 'Univers observable',
    logMin: 23,
    logMax: 27,
    render: cosmologiqueScene,
    description: 'Amas de galaxies → toile cosmique → fond diffus',
    observerNote: 'Vous voyez la toile cosmique : des filaments de galaxies entourant d\'immenses vides. Au fond, le rayonnement fossile du Big Bang.',
  },
];
