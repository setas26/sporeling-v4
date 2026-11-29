// ============================================================================
// MODULE 3: SMOOTH BEZIER MEMBRANE HULL & SUNLIT TURQUOISE MAP RENDERER
// ============================================================================
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W = window.innerWidth, H = window.innerHeight;
function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

function massToWorldR(m) { return 16 * Math.pow(Math.max(6, m) / 12, 0.45); }
function getSpan() { return Math.max(W, H) / Math.max(0.06, camera.zoom); }

function getSegWidthMult(i, total, widths) {
  if (total <= 1) return widths[1];
  const t = i / (total - 1);
  if (t < 0.5) return widths[0] * (1 - t * 2) + widths[1] * (t * 2);
  return widths[1] * (1 - (t - 0.5) * 2) + widths[2] * ((t - 0.5) * 2);
}

function drawSmoothOrganism(ctxRef, spine, angle, pal, pattern, widths, eyes, headMouth, headTier, bodySlots, time, isPlayer, threatMode, biteAnim = 0, label = '', highlightSlot = null, isBoss = false) {
  if (!spine || spine.length < 2) return;
  const segCount = Math.min(spine.length, bodySlots.length + 1);
  const head = spine[0], tail = spine[segCount - 1];

  const radii = [], angles = [];
  for (let i = 0; i < segCount; i++) {
    radii.push(spine[i].r * getSegWidthMult(i, segCount, widths));
    angles.push(i === 0 ? angle : Math.atan2(spine[i - 1].y - spine[i].y, spine[i - 1].x - spine[i].x));
  }

  if (!isPlayer && threatMode) {
    ctxRef.save();
    ctxRef.beginPath();
    ctxRef.arc(head.x, head.y, radii[0] * (isBoss ? 1.85 : 1.5), 0, Math.PI * 2);
    ctxRef.strokeStyle = isBoss ? '#f43f5e' : (threatMode === 'prey' ? 'rgba(74, 222, 128, 0.8)' : threatMode === 'rival' ? 'rgba(250, 204, 21, 0.85)' : 'rgba(251, 113, 133, 0.92)');
    ctxRef.lineWidth = Math.max(1.8, radii[0] * (isBoss ? 0.16 : 0.1));
    ctxRef.setLineDash(threatMode === 'prey' && !isBoss ? [radii[0] * 0.35, radii[0] * 0.22] : []);
    ctxRef.stroke();
    if (label) {
      ctxRef.font = `900 ${Math.max(10, Math.round(radii[0] * 0.42))}px Segoe UI, sans-serif`;
      ctxRef.fillStyle = isBoss ? '#fde047' : '#e0f2fe';
      ctxRef.textAlign = 'center';
      ctxRef.fillText(isBoss ? `👑 ${label}` : label, head.x, head.y - radii[0] * (isBoss ? 2.0 : 1.7));
    }
    ctxRef.restore();
  }

  // Per-Segment Mounted Organs
  for (let i = 1; i < segCount; i++) {
    const organId = bodySlots[i - 1] || 'none';
    const s = spine[i], r = radii[i], segA = angles[i];

    if (highlightSlot === i - 1) {
      ctxRef.save();
      ctxRef.beginPath(); ctxRef.arc(s.x, s.y, r * 1.45, 0, Math.PI * 2);
      ctxRef.strokeStyle = '#fde047'; ctxRef.lineWidth = 3; ctxRef.setLineDash([6, 4]); ctxRef.stroke();
      ctxRef.restore();
    }

    if (organId === 'fins') {
      for (const side of [-1, 1]) {
        const flap = Math.sin(time * 10 - i * 0.9) * 0.22, wingLen = r * 2.15;
        ctxRef.save(); ctxRef.translate(s.x, s.y); ctxRef.rotate(segA + side * (Math.PI * 0.5 + flap));
        ctxRef.beginPath(); ctxRef.moveTo(-r * 0.5, 0);
        ctxRef.quadraticCurveTo(wingLen * 0.55, -r * 0.85 * side, wingLen, -r * 0.35 * side);
        ctxRef.quadraticCurveTo(wingLen * 0.4, r * 0.65 * side, r * 0.45, 0); ctxRef.closePath();
        ctxRef.fillStyle = pal.body; ctxRef.globalAlpha = 0.85; ctxRef.fill();
        ctxRef.globalAlpha = 1; ctxRef.strokeStyle = pal.core; ctxRef.lineWidth = Math.max(1.5, r * 0.08); ctxRef.stroke();
        ctxRef.restore();
      }
    } else if (organId === 'legs') {
      for (const side of [-1, 1]) {
        const swing = Math.sin(time * 14 - i * 1.2) * 0.26, la = segA + side * (Math.PI * 0.52 + swing), legL = r * 1.65;
        ctxRef.save(); ctxRef.translate(s.x, s.y); ctxRef.rotate(la);
        ctxRef.beginPath(); ctxRef.moveTo(0, 0); ctxRef.lineTo(legL * 0.6, -side * r * 0.35); ctxRef.lineTo(legL, side * r * 0.2);
        ctxRef.strokeStyle = pal.rim; ctxRef.lineWidth = Math.max(3, r * 0.22); ctxRef.lineCap = 'round'; ctxRef.stroke();
        ctxRef.strokeStyle = pal.core; ctxRef.lineWidth = Math.max(1.5, r * 0.1); ctxRef.stroke();
        ctxRef.restore();
      }
    } else if (organId === 'spikes') {
      for (const side of [-1, 1]) {
        const sa = segA + side * (Math.PI * 0.62), len = r * 1.65;
        ctxRef.save(); ctxRef.translate(s.x, s.y); ctxRef.rotate(sa);
        ctxRef.beginPath(); ctxRef.moveTo(r * 0.4, -r * 0.26);
        ctxRef.quadraticCurveTo(r * 0.4 + len * 0.6, -r * 0.35 * side, r * 0.4 + len, 0);
        ctxRef.lineTo(r * 0.4, r * 0.22); ctxRef.closePath();
        ctxRef.fillStyle = '#fff1f2'; ctxRef.fill();
        ctxRef.strokeStyle = '#e11d48'; ctxRef.lineWidth = Math.max(1.5, r * 0.09); ctxRef.stroke();
        ctxRef.restore();
      }
    } else if (organId === 'electric') {
      for (const side of [-1, 1]) {
        const ea = segA + side * (Math.PI * 0.5), ex = s.x + Math.cos(ea) * r * 1.45, ey = s.y + Math.sin(ea) * r * 1.45;
        ctxRef.beginPath(); ctxRef.moveTo(s.x, s.y); ctxRef.lineTo(ex, ey);
        ctxRef.strokeStyle = '#fde047'; ctxRef.lineWidth = Math.max(2, r * 0.12); ctxRef.stroke();
        ctxRef.beginPath(); ctxRef.arc(ex, ey, r * 0.28, 0, Math.PI * 2);
        ctxRef.fillStyle = '#38bdf8'; ctxRef.fill();
        ctxRef.strokeStyle = '#fff'; ctxRef.lineWidth = Math.max(1.2, r * 0.06); ctxRef.stroke();
      }
    } else if (organId === 'poison') {
      for (const side of [-1, 1]) {
        const pa = segA + side * (Math.PI * 0.55), px = s.x + Math.cos(pa) * r * 0.95, py = s.y + Math.sin(pa) * r * 0.95;
        ctxRef.beginPath(); ctxRef.arc(px, py, r * 0.42 * (1 + Math.sin(time * 8 + i) * 0.12), 0, Math.PI * 2);
        ctxRef.fillStyle = '#22c55e'; ctxRef.fill();
        ctxRef.strokeStyle = '#bbf7d0'; ctxRef.lineWidth = Math.max(1.5, r * 0.08); ctxRef.stroke();
      }
    } else if (organId === 'tentacles') {
      for (const side of [-1, 1]) {
        const ta = segA + side * (Math.PI * 0.6);
        ctxRef.save(); ctxRef.strokeStyle = pal.body; ctxRef.lineWidth = Math.max(2.5, r * 0.22); ctxRef.lineCap = 'round';
        ctxRef.beginPath(); ctxRef.moveTo(s.x, s.y);
        for (let step = 1; step <= 5; step++) {
          const dist = step * r * 0.5, wave = Math.sin(time * 10 - step * 0.9 + i) * r * 0.32;
          ctxRef.lineTo(s.x + Math.cos(ta) * dist + Math.cos(ta + 1.57) * wave, s.y + Math.sin(ta) * dist + Math.sin(ta + 1.57) * wave);
        }
        ctxRef.stroke(); ctxRef.restore();
      }
    } else if (organId === 'jets') {
      for (const side of [-1, 1]) {
        const ja = segA + Math.PI + side * 0.55;
        ctxRef.save(); ctxRef.translate(s.x, s.y); ctxRef.rotate(ja);
        ctxRef.beginPath(); ctxRef.moveTo(r * 0.3, -r * 0.24); ctxRef.lineTo(r * 1.35, -r * 0.38);
        ctxRef.lineTo(r * 1.35, r * 0.38); ctxRef.lineTo(r * 0.3, r * 0.24); ctxRef.closePath();
        ctxRef.fillStyle = '#0284c7'; ctxRef.fill();
        ctxRef.strokeStyle = '#bae6fd'; ctxRef.lineWidth = Math.max(1.5, r * 0.08); ctxRef.stroke();
        ctxRef.restore();
      }
    }
  }

  // Tail Whip Flagella
  const tailA = angles[segCount - 1] + Math.PI, tailR = radii[segCount - 1];
  ctxRef.save(); ctxRef.strokeStyle = pal.core; ctxRef.lineWidth = Math.max(2, tailR * 0.18); ctxRef.lineCap = 'round';
  for (const side of [-0.25, 0.25]) {
    const ba = tailA + side;
    ctxRef.beginPath(); ctxRef.moveTo(tail.x, tail.y);
    for (let s = 1; s <= 5; s++) {
      const dist = s * tailR * 0.52, wave = Math.sin(time * 16 - s * 0.9 + side * 4) * tailR * 0.26;
      ctxRef.lineTo(tail.x + Math.cos(ba) * dist + Math.cos(ba + 1.57) * wave, tail.y + Math.sin(ba) * dist + Math.sin(ba + 1.57) * wave);
    }
    ctxRef.stroke();
  }
  ctxRef.restore();

  // Continuous Smooth Bezier Membrane Hull
  const leftPts = [], rightPts = [];
  for (let i = 0; i < segCount; i++) {
    const s = spine[i], r = radii[i], a = angles[i];
    leftPts.push({ x: s.x + Math.cos(a + Math.PI * 0.5) * r, y: s.y + Math.sin(a + Math.PI * 0.5) * r });
    rightPts.push({ x: s.x + Math.cos(a - Math.PI * 0.5) * r, y: s.y + Math.sin(a - Math.PI * 0.5) * r });
  }

  ctxRef.save();
  ctxRef.beginPath();
  const noseX = head.x + Math.cos(angle) * radii[0] * 0.95, noseY = head.y + Math.sin(angle) * radii[0] * 0.95;
  ctxRef.moveTo(noseX, noseY);
  for (let i = 0; i < segCount; i++) {
    const p = leftPts[i];
    const next = i < segCount - 1 ? leftPts[i + 1] : { x: tail.x + Math.cos(tailA) * tailR * 0.9, y: tail.y + Math.sin(tailA) * tailR * 0.9 };
    ctxRef.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5);
  }
  ctxRef.lineTo(tail.x + Math.cos(tailA) * tailR * 0.95, tail.y + Math.sin(tailA) * tailR * 0.95);
  for (let i = segCount - 1; i >= 0; i--) {
    const p = rightPts[i], prev = i > 0 ? rightPts[i - 1] : { x: noseX, y: noseY };
    ctxRef.quadraticCurveTo(p.x, p.y, (p.x + prev.x) * 0.5, (p.y + prev.y) * 0.5);
  }
  ctxRef.closePath();

  const hullGrad = ctxRef.createRadialGradient(head.x, head.y, radii[0] * 0.2, spine[Math.floor(segCount / 2)].x, spine[Math.floor(segCount / 2)].y, radii[0] * segCount * 0.9);
  hullGrad.addColorStop(0, pal.core); hullGrad.addColorStop(0.45, pal.body); hullGrad.addColorStop(1, pal.rim);
  ctxRef.fillStyle = hullGrad; ctxRef.fill();
  ctxRef.lineWidth = Math.max(2.2, radii[0] * (isBoss ? 0.16 : 0.11));
  ctxRef.strokeStyle = isBoss ? '#fb7185' : 'rgba(255, 255, 255, 0.72)'; ctxRef.stroke();

  ctxRef.clip();
  for (let i = 0; i < segCount; i++) {
    const s = spine[i], r = radii[i], a = angles[i];
    if (pattern === 'stripes') {
      ctxRef.strokeStyle = pal.rim; ctxRef.lineWidth = r * 0.32;
      ctxRef.beginPath(); ctxRef.moveTo(s.x + Math.cos(a + 1.57) * r * 1.1, s.y + Math.sin(a + 1.57) * r * 1.1);
      ctxRef.lineTo(s.x + Math.cos(a - 1.57) * r * 1.1, s.y + Math.sin(a - 1.57) * r * 1.1); ctxRef.stroke();
    } else if (pattern === 'spots') {
      ctxRef.fillStyle = pal.core; ctxRef.globalAlpha = 0.45;
      ctxRef.beginPath(); ctxRef.arc(s.x + Math.cos(a + 1.2) * r * 0.45, s.y + Math.sin(a + 1.2) * r * 0.45, r * 0.25, 0, Math.PI * 2);
      ctxRef.arc(s.x + Math.cos(a - 1.2) * r * 0.45, s.y + Math.sin(a - 1.2) * r * 0.45, r * 0.22, 0, Math.PI * 2); ctxRef.fill(); ctxRef.globalAlpha = 1;
    } else if (pattern === 'bioglow') {
      ctxRef.fillStyle = '#fde047'; ctxRef.globalAlpha = 0.5 + Math.sin(time * 7 - i) * 0.25;
      ctxRef.beginPath(); ctxRef.arc(s.x, s.y, r * 0.38, 0, Math.PI * 2); ctxRef.fill(); ctxRef.globalAlpha = 1;
    }
  }
  ctxRef.beginPath(); ctxRef.moveTo(head.x, head.y);
  for (let i = 1; i < segCount; i++) ctxRef.lineTo(spine[i].x, spine[i].y);
  ctxRef.strokeStyle = pal.core; ctxRef.globalAlpha = 0.55; ctxRef.lineWidth = radii[0] * 0.26; ctxRef.lineCap = 'round'; ctxRef.stroke();
  ctxRef.restore();

  if (highlightSlot === -1) {
    ctxRef.save(); ctxRef.beginPath(); ctxRef.arc(head.x, head.y, radii[0] * 1.45, 0, Math.PI * 2);
    ctxRef.strokeStyle = '#fde047'; ctxRef.lineWidth = 3; ctxRef.setLineDash([6, 4]); ctxRef.stroke(); ctxRef.restore();
  }

  // Evolving Head Mouth Weapon
  const headR = radii[0], tierScale = 1 + (headTier - 1) * 0.16;
  ctxRef.save(); ctxRef.translate(head.x, head.y); ctxRef.rotate(angle);
  if (headMouth === 'jaw') {
    const jawOpen = 0.2 + Math.sin(biteAnim * Math.PI) * 0.5, jawLen = headR * 1.05 * tierScale;
    for (const side of [-1, 1]) {
      ctxRef.save(); ctxRef.rotate(side * jawOpen);
      ctxRef.beginPath(); ctxRef.moveTo(headR * 0.55, side * headR * 0.35);
      ctxRef.quadraticCurveTo(headR * 0.55 + jawLen * 0.65, side * headR * 0.85, headR * 0.55 + jawLen, side * headR * 0.04);
      ctxRef.lineTo(headR * 0.6, side * headR * 0.15);
      if (headTier >= 3) ctxRef.lineTo(headR * 0.55 + jawLen * 0.45, side * headR * 0.08);
      ctxRef.closePath(); ctxRef.fillStyle = '#fff1f2'; ctxRef.fill();
      ctxRef.strokeStyle = '#be123c'; ctxRef.lineWidth = Math.max(1.8, headR * 0.09); ctxRef.stroke();
      ctxRef.restore();
    }
  } else if (headMouth === 'spitter') {
    const nozL = headR * 0.9 * tierScale;
    ctxRef.beginPath(); ctxRef.moveTo(headR * 0.55, -headR * 0.42); ctxRef.lineTo(headR * 0.55 + nozL, -headR * 0.26);
    ctxRef.lineTo(headR * 0.55 + nozL, headR * 0.26); ctxRef.lineTo(headR * 0.55, headR * 0.42); ctxRef.closePath();
    ctxRef.fillStyle = '#10b981'; ctxRef.fill(); ctxRef.strokeStyle = '#bbf7d0'; ctxRef.lineWidth = Math.max(1.5, headR * 0.08); ctxRef.stroke();
    ctxRef.beginPath(); ctxRef.arc(headR * 0.55 + nozL, 0, headR * 0.24 * (1 + biteAnim * 0.5), 0, Math.PI * 2); ctxRef.fillStyle = '#fde047'; ctxRef.fill();
  } else if (headMouth === 'proboscis') {
    const spearL = headR * 1.35 * tierScale;
    ctxRef.beginPath(); ctxRef.moveTo(headR * 0.6, -headR * 0.22); ctxRef.lineTo(headR * 0.6 + spearL, 0); ctxRef.lineTo(headR * 0.6, headR * 0.22); ctxRef.closePath();
    ctxRef.fillStyle = '#fde047'; ctxRef.fill(); ctxRef.strokeStyle = '#0284c7'; ctxRef.lineWidth = Math.max(1.8, headR * 0.08); ctxRef.stroke();
  }

  // Eyes
  if (eyes === 'angler') {
    const lx = headR * 1.5, ly = Math.sin(time * 8) * headR * 0.25;
    ctxRef.beginPath(); ctxRef.moveTo(headR * 0.4, 0); ctxRef.quadraticCurveTo(headR * 1.0, -headR * 0.55, lx, ly);
    ctxRef.strokeStyle = pal.core; ctxRef.lineWidth = Math.max(1.5, headR * 0.08); ctxRef.stroke();
    ctxRef.beginPath(); ctxRef.arc(lx, ly, headR * 0.24, 0, Math.PI * 2); ctxRef.fillStyle = '#fde047'; ctxRef.fill();
  }
  for (const side of [-1, 1]) {
    let ex = headR * 0.45, ey = side * headR * 0.56, er = headR * 0.24;
    if (eyes === 'stalk') {
      ex = headR * 0.35; ey = side * headR * 1.08;
      ctxRef.beginPath(); ctxRef.moveTo(headR * 0.2, side * headR * 0.52); ctxRef.lineTo(ex, ey);
      ctxRef.strokeStyle = pal.body; ctxRef.lineWidth = Math.max(2.2, headR * 0.16); ctxRef.stroke();
    }
    ctxRef.beginPath(); ctxRef.arc(ex, ey, er, 0, Math.PI * 2); ctxRef.fillStyle = '#ffffff'; ctxRef.fill();
    ctxRef.lineWidth = Math.max(1.2, headR * 0.06); ctxRef.strokeStyle = '#0f172a'; ctxRef.stroke();
    ctxRef.beginPath(); ctxRef.arc(ex + er * 0.32, ey, er * 0.48, 0, Math.PI * 2); ctxRef.fillStyle = '#0f172a'; ctxRef.fill();
    ctxRef.beginPath(); ctxRef.arc(ex + er * 0.45, ey - er * 0.2, er * 0.18, 0, Math.PI * 2); ctxRef.fillStyle = '#ffffff'; ctxRef.fill();
  }
  ctxRef.restore();
}

function renderOcean(t, dt, isTitleBg, activeBoss = null) {
  const st = STAGES[state.stageIdx];
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.4, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.9);
  bgGrad.addColorStop(0, st.c1); bgGrad.addColorStop(1, st.c2);
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);

  // Sunlit Caustic Rays
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const rx = ((i * 380 + t * 20) % (W + 400)) - 200;
    const rayGrad = ctx.createLinearGradient(rx, 0, rx + 200, H);
    rayGrad.addColorStop(0, 'rgba(165, 243, 252, 0.13)'); rayGrad.addColorStop(1, 'rgba(165, 243, 252, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 150, 0); ctx.lineTo(rx + 360, H); ctx.lineTo(rx + 170, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  const shakeX = (Math.random() - 0.5) * state.screenShake, shakeY = (Math.random() - 0.5) * state.screenShake;
  ctx.save();
  ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-player.x, -player.y);

  const baseR = massToWorldR(player.mass);
  for (const ep of bgEpics) {
    ep.x += Math.cos(ep.angle) * ep.speed * dt; ep.y += Math.sin(ep.angle) * ep.speed * dt;
    ctx.save(); ctx.translate(ep.x, ep.y); ctx.rotate(ep.angle);
    ctx.fillStyle = 'rgba(4, 24, 36, 0.24)';
    const er = baseR * ep.scale;
    ctx.beginPath(); ctx.ellipse(0, 0, er * 2.3, er * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // Currents, Poison Clouds & Breakable Meteors
  for (const cur of currents) {
    ctx.save(); ctx.translate(cur.x, cur.y); ctx.rotate(cur.angle);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.25)'; ctx.lineWidth = cur.w * 0.12; ctx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      const off = ((t * 140 + b * 40) % cur.len) - cur.len * 0.5;
      ctx.moveTo(off, b * cur.w * 0.28); ctx.lineTo(off + cur.len * 0.22, b * cur.w * 0.28); ctx.stroke();
    }
    ctx.restore();
  }

  for (const pc of poisonClouds) {
    ctx.save(); ctx.globalAlpha = (pc.life / pc.maxLife) * 0.52;
    ctx.fillStyle = pc.fromPlayer ? '#22c55e' : '#a855f7';
    ctx.beginPath(); ctx.arc(pc.x, pc.y, pc.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  for (const m of meteors) {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot + t * 0.5);
    ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(2, m.r * 0.12);
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2, rad = m.r * (k % 2 === 0 ? 1.0 : 0.72);
      if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  // Food & Projectiles
  for (const f of foods) {
    const pulse = 1 + Math.sin(t * 6 + f.phase) * 0.14;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * pulse, 0, Math.PI * 2);
    ctx.fillStyle = f.type === 'meat' ? '#fb7185' : '#4ade80'; ctx.fill();
    ctx.lineWidth = Math.max(1, f.r * 0.22); ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }

  for (const pr of projectiles) {
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    ctx.fillStyle = pr.fromPlayer ? '#fde047' : '#fb7185'; ctx.fill();
    ctx.lineWidth = Math.max(1.5, pr.r * 0.25); ctx.strokeStyle = '#fff'; ctx.stroke();
  }

  // Harpoon Tongue Line
  if (player.harpoonTimer > 0 && player.harpoonTarget) {
    ctx.save();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(3, baseR * 0.18);
    ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(player.harpoonTarget.x, player.harpoonTarget.y); ctx.stroke();
    ctx.restore();
  }

  // AI Creatures & Bosses
  for (const c of creatures) {
    const threat = c.isBoss ? 'predator' : (c.mass < player.mass * 0.9 ? 'prey' : c.mass > player.mass * 1.15 ? 'predator' : 'rival');
    drawSmoothOrganism(ctx, c.spine, c.angle, c.palette, c.pattern, c.widths, c.eyes, c.headMouth, c.headTier, c.bodySlots, t, false, threat, 0, c.name, null, c.isBoss);
    if (c.hp < c.maxHp) {
      const bw = c.baseR * 2.4, bh = Math.max(4, c.baseR * 0.26);
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(c.x - bw / 2, c.y - c.baseR * 1.65, bw, bh);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(c.x - bw / 2, c.y - c.baseR * 1.65, bw * Math.max(0, c.hp / c.maxHp), bh);
    }
  }

  // Player Organism
  if (!isTitleBg && player.spine.length > 0) {
    if (player.invuln > 0 && Math.floor(t * 16) % 2 === 0) ctx.globalAlpha = 0.55;
    drawSmoothOrganism(ctx, player.spine, player.angle, PALETTES[state.paletteIdx], state.pattern, state.widths, state.eyes, state.headMouth, state.headTier, state.bodySlots, t, true, null, player.biteAnim, '', null, false);
    ctx.globalAlpha = 1;
  }

  // Translucent Algae Bushes
  for (const b of algaeBushes) {
    ctx.save(); ctx.fillStyle = 'rgba(16, 185, 129, 0.32)'; ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
    ctx.lineWidth = Math.max(2, b.r * 0.05);
    for (let k = 0; k < b.blobs; k++) {
      const a = (k / b.blobs) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * b.r * 0.35, b.y + Math.sin(a) * b.r * 0.35, b.r * 0.6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Lightning, Particles & Floating Combat Text
  for (let i = lightningBolts.length - 1; i >= 0; i--) {
    const lb = lightningBolts[i]; lb.life -= dt;
    if (lb.life <= 0) { lightningBolts.splice(i, 1); continue; }
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(2.5, baseR * 0.14);
    ctx.beginPath(); ctx.moveTo(lb.x1, lb.y1);
    ctx.lineTo((lb.x1 + lb.x2) * 0.5 + (Math.random() - 0.5) * baseR, (lb.y1 + lb.y2) * 0.5 + (Math.random() - 0.5) * baseR);
    ctx.lineTo(lb.x2, lb.y2); ctx.stroke();
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }

  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const ft = floatTexts[i]; ft.life -= dt;
    if (ft.life <= 0) { floatTexts.splice(i, 1); continue; }
    ft.y -= baseR * 1.4 * dt;
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = `900 ${Math.max(12, Math.round(baseR * 0.55))}px Segoe UI, sans-serif`;
    ctx.fillStyle = ft.color; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Screen-Space Boss Compass Arrow
  if (activeBoss && !isTitleBg) {
    const bAngle = Math.atan2(activeBoss.y - player.y, activeBoss.x - player.x);
    const compassR = Math.min(W, H) * 0.36;
    const ax = W / 2 + Math.cos(bAngle) * compassR, ay = H / 2 + Math.sin(bAngle) * compassR;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(bAngle);
    ctx.fillStyle = '#f43f5e'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
