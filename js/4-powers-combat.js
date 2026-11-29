// ============================================================================
// MODULE 4: MAP SPAWNERS, LEFT-CLICK ACTIVE CLASS SKILLS & BOSS COMBAT AI
// ============================================================================
for (let i = 0; i < 8; i++) {
  bgEpics.push({
    x: (Math.random() - 0.5) * 2400, y: (Math.random() - 0.5) * 2400,
    angle: Math.random() * Math.PI * 2, speed: 35 + Math.random() * 25,
    scale: 2.5 + (i % 3) * 0.7
  });
}

function countOrgan(id) {
  let c = 0;
  for (const s of state.bodySlots) if (s === id) c++;
  return c;
}

function addParticles(x, y, color, count = 8, speed = 100, scale = 1) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.8) * speed * scale;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (2.5 + Math.random() * 3.5) * scale, color, life: 0.5 });
  }
}
function addFloatText(x, y, text, color = '#fde047') { floatTexts.push({ x, y, text, color, life: 1.0 }); }

function populateOcean() {
  foods.length = 0; creatures.length = 0; projectiles.length = 0; meteors.length = 0; algaeBushes.length = 0; currents.length = 0;
  for (let i = 0; i < 85; i++) spawnFood(player.x, player.y);
  for (let i = 0; i < 14; i++) spawnAlgaeBush();
  for (let i = 0; i < 6; i++) spawnMeteor();
  for (let i = 0; i < 5; i++) spawnCurrent();
  for (let i = 0; i < 15; i++) spawnCreature(false);
}

function spawnFood(cx, cy, forceType = null, near = false) {
  const span = getSpan(), a = Math.random() * Math.PI * 2;
  const d = near ? (15 + Math.random() * 45) : (60 + Math.random() * span * 0.95);
  const meatChance = state.lineage === 'carnivore' ? 0.62 : state.lineage === 'herbivore' ? 0.25 : 0.45;
  const isMeat = forceType ? (forceType === 'meat') : (Math.random() < meatChance);
  const baseR = massToWorldR(player.mass);
  const stageScale = 1 + state.stageIdx * 1.4;
  foods.push({
    x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d,
    vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18,
    r: Math.max(4, baseR * (isMeat ? 0.26 : 0.21)),
    type: isMeat ? 'meat' : 'plant', dna: isMeat ? 2 : 1,
    massGain: (isMeat ? 1.5 : 1.0) * stageScale,
    phase: Math.random() * Math.PI * 2
  });
}

function spawnAlgaeBush() {
  const span = getSpan(), a = Math.random() * Math.PI * 2, d = 150 + Math.random() * span;
  const r = massToWorldR(player.mass) * (1.8 + Math.random() * 1.4);
  algaeBushes.push({ x: player.x + Math.cos(a) * d, y: player.y + Math.sin(a) * d, r, blobs: 5 + Math.floor(Math.random() * 4) });
}

function spawnMeteor() {
  const span = getSpan(), a = Math.random() * Math.PI * 2, d = 220 + Math.random() * span * 0.9;
  const r = massToWorldR(player.mass) * (1.05 + Math.random() * 0.45);
  meteors.push({ x: player.x + Math.cos(a) * d, y: player.y + Math.sin(a) * d, r, rot: Math.random() * 6 });
}

function spawnCurrent() {
  const span = getSpan(), a = Math.random() * Math.PI * 2, d = 200 + Math.random() * span * 0.85;
  currents.push({ x: player.x + Math.cos(a) * d, y: player.y + Math.sin(a) * d, angle: Math.random() * Math.PI * 2, len: massToWorldR(player.mass) * 9, w: massToWorldR(player.mass) * 2.2 });
}

function spawnCreature(isBoss = false) {
  const st = STAGES[state.stageIdx], span = getSpan(), a = Math.random() * Math.PI * 2;
  const d = isBoss ? (span * 0.38) : (span * (0.45 + Math.random() * 0.55));
  const cx = player.x + Math.cos(a) * d, cy = player.y + Math.sin(a) * d;
  const spec = ENEMY_TEMPLATES[Math.floor(Math.random() * ENEMY_TEMPLATES.length)];
  const cMass = isBoss ? (st.nextMass * 1.65) : Math.max(6, player.mass * spec.massMult * (0.85 + Math.random() * 0.3));
  const baseR = massToWorldR(cMass), slots = isBoss ? st.bossSlots : spec.slots;
  const spine = [];
  for (let i = 0; i < slots.length + 1; i++) spine.push({ x: cx - i * baseR * 0.75, y: cy, r: baseR });

  const finsCount = slots.filter(s => s === 'fins' || s === 'jets').length;
  const worldSpeed = (isBoss ? 128 : (96 + finsCount * 14)) * Math.pow(baseR / 16, 0.54);
  const maxHp = isBoss ? (380 + state.stageIdx * 340) : (60 + Math.pow(cMass, 0.78) * 7.5);

  creatures.push({
    isBoss, name: isBoss ? st.bossName : spec.name,
    x: cx, y: cy, angle: Math.random() * Math.PI * 2,
    mass: cMass, baseR, hp: maxHp, maxHp, speed: worldSpeed,
    palette: PALETTES[isBoss ? st.bossPal : spec.pal],
    pattern: isBoss ? 'spine' : spec.pat,
    widths: isBoss ? [1.35, 1.55, 0.65] : spec.w,
    eyes: isBoss ? 'angler' : 'beady',
    headMouth: isBoss ? 'jaw' : spec.mouth,
    headTier: isBoss ? 5 : spec.mouthTier,
    bodySlots: slots, spine,
    biteTimer: 0, shootCd: 1.8, lungeCd: 3.2, lungeTimer: 0, poisonCd: 0.4, slowTimer: 0
  });

  if (isBoss) {
    sfx.bossAlert();
    showBanner(`⚠️ STAGE BOSS SPAWNED: ${st.bossName}! SLAY IT TO GROW FURTHER!`);
    document.getElementById('boss-hud').style.display = 'block';
    document.getElementById('boss-name').textContent = `⚠️ ${st.bossName} — FOLLOW RED COMPASS ARROW & SLAY BOSS!`;
    document.getElementById('boss-bar-fill').style.width = '100%';
  }
}

function updateSimulation(dt) {
  const headWorldR = massToWorldR(player.mass);
  const desiredScreenR = 23 + Math.min(13, Math.log2(Math.max(1, player.mass / 12)) * 2.1);
  camera.targetZoom = Math.max(0.06, Math.min(1.25, desiredScreenR / headWorldR));
  camera.zoom += (camera.targetZoom - camera.zoom) * Math.min(1, dt * 2.8);

  const st = STAGES[state.stageIdx];
  if (player.mass >= st.nextMass && !state.bossDefeated[state.stageIdx]) {
    player.mass = st.nextMass;
    if (!creatures.some(c => c.isBoss)) spawnCreature(true);
  }

  player.invuln = Math.max(0, player.invuln - dt);
  player.biteAnim = Math.max(0, player.biteAnim - dt * 3.5);
  player.lungeTimer = Math.max(0, player.lungeTimer - dt);
  player.skillCd = Math.max(0, player.skillCd - dt);
  player.harpoonTimer = Math.max(0, player.harpoonTimer - dt);
  player.electricCd = Math.max(0, player.electricCd - dt);
  player.poisonCd = Math.max(0, player.poisonCd - dt);
  player.tentacleCd = Math.max(0, player.tentacleCd - dt);
  state.screenShake = Math.max(0, state.screenShake - dt * 20);

  const dx = input.targetX - W / 2, dy = input.targetY - H / 2, distC = Math.hypot(dx, dy);
  const finsCount = countOrgan('fins'), turnRate = 7.8 + finsCount * 2.2;
  if (distC > 6) {
    const desA = Math.atan2(dy, dx);
    let diff = desA - player.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    player.angle += diff * Math.min(1, turnRate * dt);
  }

  const scaleSpeed = Math.pow(headWorldR / 16, 0.55);
  const speedMult = (state.lineage === 'omnivore' ? 1.15 : 1.0) + finsCount * 0.16 + countOrgan('jets') * 0.22;
  const baseSpeed = 132 * speedMult * scaleSpeed;

  // LEFT-CLICK ACTIVE CLASS SKILLS
  if (input.skill && player.skillCd <= 0 && player.stamina >= 12) {
    if (state.headMouth === 'jaw') {
      player.skillCd = 1.15; player.stamina -= 16; player.lungeTimer = 0.35; player.biteAnim = 1;
      sfx.lunge(); addFloatText(player.x, player.y - headWorldR, 'CHOMP LUNGE!', '#fb7185');
    } else if (state.headMouth === 'spitter') {
      player.skillCd = 0.42; player.stamina -= 9; player.biteAnim = 1; sfx.spit();
      const bSpeed = baseSpeed * 2.5;
      projectiles.push({
        fromPlayer: true,
        x: player.x + Math.cos(player.angle) * headWorldR * 1.4,
        y: player.y + Math.sin(player.angle) * headWorldR * 1.4,
        vx: Math.cos(player.angle) * bSpeed, vy: Math.sin(player.angle) * bSpeed,
        r: headWorldR * (0.3 + state.headTier * 0.05),
        dmg: (28 + state.headTier * 18) * (1 + state.stageIdx * 0.45), life: 1.45
      });
    } else if (state.headMouth === 'proboscis') {
      player.skillCd = 0.95; player.stamina -= 14; player.biteAnim = 1; sfx.harpoon();
      const range = headWorldR * (7.5 + state.headTier * 0.8);
      let best = null, bestD = range;
      for (const c of creatures) {
        const d = Math.hypot(c.x - player.x, c.y - player.y);
        if (d < bestD) { bestD = d; best = c; }
      }
      if (best) {
        const drain = (26 + state.headTier * 16) * (1 + state.stageIdx * 0.4);
        best.hp -= drain; best.slowTimer = 2.0;
        player.hp = Math.min(player.maxHp, player.hp + drain * 0.45);
        state.dna += 2; player.harpoonTarget = best; player.harpoonTimer = 0.28;
        addFloatText(best.x, best.y - best.baseR, `💉 -${Math.round(drain)} (& +2 DNA)`, '#38bdf8');
        updateHud();
      }
    }
  }

  const isBoosting = (input.boost && player.stamina > 5) || player.lungeTimer > 0;
  if (input.boost && player.lungeTimer <= 0) player.stamina = Math.max(0, player.stamina - 32 * dt);
  else if (player.lungeTimer <= 0) player.stamina = Math.min(player.maxStamina, player.stamina + (24 + countOrgan('jets') * 6) * dt);

  const speed = player.lungeTimer > 0 ? baseSpeed * 2.35 : isBoosting ? baseSpeed * 1.68 : baseSpeed;
  const throttle = player.lungeTimer > 0 ? 1 : Math.min(1, distC / 65);
  player.vx = Math.cos(player.angle) * speed * throttle;
  player.vy = Math.sin(player.angle) * speed * throttle;

  for (const cur of currents) {
    if (Math.hypot(player.x - cur.x, player.y - cur.y) < cur.len * 0.55) {
      player.vx += Math.cos(cur.angle) * baseSpeed * 0.4; player.vy += Math.sin(cur.angle) * baseSpeed * 0.4;
    }
  }
  player.x += player.vx * dt; player.y += player.vy * dt;

  // Poison Glands, Spine IK & Regen
  const poisonCount = countOrgan('poison');
  if (poisonCount > 0 && player.poisonCd <= 0 && (isBoosting || Math.random() < 0.15)) {
    player.poisonCd = 0.35;
    const tail = player.spine[player.spine.length - 1];
    poisonClouds.push({ fromPlayer: true, x: tail.x, y: tail.y, r: headWorldR * (1.2 + poisonCount * 0.3), dmg: (26 + poisonCount * 16) * (1 + state.stageIdx * 0.4), life: 2.8, maxLife: 2.8 });
  }

  const totalSegs = state.bodySlots.length + 1;
  while (player.spine.length < totalSegs) {
    const last = player.spine[player.spine.length - 1];
    player.spine.push({ x: last.x, y: last.y, r: last.r });
  }
  player.spine[0].x = player.x; player.spine[0].y = player.y; player.spine[0].r = headWorldR;
  for (let i = 1; i < totalSegs; i++) {
    const prev = player.spine[i - 1], cur = player.spine[i]; cur.r = headWorldR;
    const sdx = cur.x - prev.x, sdy = cur.y - prev.y, d = Math.hypot(sdx, sdy) || 0.001, sp = headWorldR * 0.78;
    cur.x = prev.x + (sdx / d) * sp; cur.y = prev.y + (sdy / d) * sp;
  }
  player.hp = Math.min(player.maxHp, player.hp + ((state.lineage === 'herbivore' ? 7.5 : 3.0) + totalSegs * 0.6) * dt);

  // Tesla Coils & Tentacles
  const elecCount = countOrgan('electric');
  if (elecCount > 0 && player.electricCd <= 0) {
    const range = headWorldR * (6.5 + elecCount * 1.2);
    let target = null, minD = range;
    for (const c of creatures) { const d = Math.hypot(c.x - player.x, c.y - player.y); if (d < minD) { minD = d; target = c; } }
    if (target) {
      player.electricCd = 1.0;
      const dmg = (24 + elecCount * 18) * (1 + state.stageIdx * 0.45);
      target.hp -= dmg; sfx.zap();
      lightningBolts.push({ x1: player.x, y1: player.y, x2: target.x, y2: target.y, life: 0.18 });
      addFloatText(target.x, target.y - target.baseR, `⚡ -${Math.round(dmg)}`, '#38bdf8');
    }
  }

  const tentCount = countOrgan('tentacles');
  if (tentCount > 0 && player.tentacleCd <= 0) {
    const range = headWorldR * (4.5 + tentCount * 0.7);
    for (const c of creatures) {
      if (Math.hypot(c.x - player.x, c.y - player.y) < range + c.baseR) {
        player.tentacleCd = 0.85;
        const dmg = (20 + tentCount * 15) * (1 + state.stageIdx * 0.4);
        c.hp -= dmg; c.slowTimer = 1.5; sfx.crunch();
        addFloatText(c.x, c.y - c.baseR, `🐙 -${Math.round(dmg)}`, '#c084fc'); break;
      }
    }
  }

  // Projectiles, Meteors, Food & Poison
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i]; pr.life -= dt;
    if (pr.life <= 0) { projectiles.splice(i, 1); continue; }
    pr.x += pr.vx * dt; pr.y += pr.vy * dt;
    if (pr.fromPlayer) {
      for (const c of creatures) {
        if (Math.hypot(c.x - pr.x, c.y - pr.y) < c.baseR * 1.2 + pr.r) {
          c.hp -= pr.dmg; sfx.crunch();
          addParticles(pr.x, pr.y, '#4ade80', 7, 90, headWorldR / 16);
          addFloatText(c.x, c.y - c.baseR, `🧪 -${Math.round(pr.dmg)}`, '#4ade80');
          projectiles.splice(i, 1); break;
        }
      }
    } else if (player.invuln <= 0 && Math.hypot(player.x - pr.x, player.y - pr.y) < headWorldR + pr.r) {
      player.hp -= pr.dmg; state.screenShake = 6; sfx.hurt();
      addFloatText(player.x, player.y - headWorldR, `-${Math.round(pr.dmg)} HP`, '#fb7185');
      projectiles.splice(i, 1);
      if (player.hp <= 0) { state.paused = true; cgStop(); document.getElementById('death-modal').classList.add('open'); return null; }
    }
  }

  const maxSpan = getSpan() * 1.25;
  while (meteors.length < 6) spawnMeteor();
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i], d = Math.hypot(player.x - m.x, player.y - m.y);
    if (d > maxSpan) { meteors.splice(i, 1); continue; }
    if (d < headWorldR + m.r) {
      sfx.crunch(); state.screenShake = 8;
      const bonus = Math.round(16 * state.dnaMult); state.dna += bonus;
      addParticles(m.x, m.y, '#fde047', 16, 130, headWorldR / 16);
      addFloatText(m.x, m.y, `☄️ METEOR +${bonus} DNA!`, '#fde047');
      for (let k = 0; k < 4; k++) spawnFood(m.x, m.y, null, true);
      meteors.splice(i, 1); updateHud();
    }
  }

  while (foods.length < 85) spawnFood(player.x, player.y);
  for (let i = foods.length - 1; i >= 0; i--) {
    const f = foods[i]; f.x += f.vx * dt; f.y += f.vy * dt;
    const d = Math.hypot(player.x - f.x, player.y - f.y);
    if (d > maxSpan) { foods.splice(i, 1); continue; }
    if (state.headMouth === 'proboscis' && d < headWorldR * 3.2) {
      f.x += ((player.x - f.x) / d) * baseSpeed * 0.9 * dt; f.y += ((player.y - f.y) / d) * baseSpeed * 0.9 * dt;
    }
    if (d < headWorldR * state.widths[0] + f.r) {
      const canEat = state.lineage === 'omnivore' || (state.lineage === 'carnivore' && f.type === 'meat') || (state.lineage === 'herbivore' && f.type === 'plant');
      if (!canEat) { f.vx = ((f.x - player.x) / (d || 1)) * 95; f.vy = ((f.y - player.y) / (d || 1)) * 95; continue; }
      sfx.eat(); player.biteAnim = 0.85; player.mass += f.massGain;
      state.dna += Math.max(1, Math.round(f.dna * state.dnaMult));
      player.hp = Math.min(player.maxHp, player.hp + 5);
      addParticles(f.x, f.y, f.type === 'meat' ? '#fb7185' : '#4ade80', 5, 70, headWorldR / 16);
      foods.splice(i, 1); updateHud();
    }
  }

  for (let i = poisonClouds.length - 1; i >= 0; i--) {
    const pc = poisonClouds[i]; pc.life -= dt;
    if (pc.life <= 0) { poisonClouds.splice(i, 1); continue; }
    if (pc.fromPlayer) {
      for (const c of creatures) if (Math.hypot(c.x - pc.x, c.y - pc.y) < pc.r + c.baseR) c.hp -= pc.dmg * dt;
    } else if (poisonCount === 0 && player.invuln <= 0 && Math.hypot(player.x - pc.x, player.y - pc.y) < pc.r + headWorldR) {
      player.hp -= pc.dmg * dt;
      if (player.hp <= 0) { state.paused = true; cgStop(); document.getElementById('death-modal').classList.add('open'); return null; }
    }
  }

  // AI Creatures & Boss Loop
  while (creatures.length < 15) spawnCreature(false);
  let activeBoss = null;
  for (let i = creatures.length - 1; i >= 0; i--) {
    const c = creatures[i];
    if (c.isBoss) activeBoss = c;
    if (c.hp <= 0) {
      sfx.crunch(); state.screenShake = c.isBoss ? 18 : 10;
      const bonusDna = Math.round((c.isBoss ? 65 : 10 + Math.pow(c.mass, 0.38) * 2.5) * state.dnaMult);
      state.dna += bonusDna;
      addParticles(c.x, c.y, c.palette.body, c.isBoss ? 32 : 16, 150, c.baseR / 16);
      addFloatText(c.x, c.y, c.isBoss ? `👑 BOSS SLAIN! +${bonusDna} DNA` : `DEVOUR +${bonusDna} DNA!`, '#fde047');
      for (let k = 0; k < (c.isBoss ? 12 : 4); k++) spawnFood(c.x, c.y, 'meat', true);
      if (c.isBoss) {
        state.bossDefeated[state.stageIdx] = true;
        document.getElementById('boss-hud').style.display = 'none';
        sfx.levelUp(); cgHappy();
        if (state.stageIdx < STAGES.length - 1) {
          state.stageIdx++; player.mass = STAGES[state.stageIdx].minMass + 2;
          showBanner(`🌊 BOSS DEFEATED! ENTERING ${STAGES[state.stageIdx].name}!`);
          for (let m = 0; m < 4; m++) spawnMeteor();
        } else {
          state.paused = true; cgStop(); document.getElementById('victory-modal').classList.add('open');
        }
      }
      creatures.splice(i, 1); updateHud(); continue;
    }

    const dToP = Math.hypot(player.x - c.x, player.y - c.y);
    if (!c.isBoss && dToP > maxSpan * 1.15) { creatures.splice(i, 1); continue; }
    if (c.isBoss && dToP > maxSpan * 0.85) {
      const pullA = Math.atan2(player.y - c.y, player.x - c.x);
      c.x += Math.cos(pullA) * c.speed * 1.5 * dt; c.y += Math.sin(pullA) * c.speed * 1.5 * dt;
    }

    c.biteTimer = Math.max(0, c.biteTimer - dt); c.shootCd = Math.max(0, c.shootCd - dt);
    c.lungeCd = Math.max(0, c.lungeCd - dt); c.lungeTimer = Math.max(0, c.lungeTimer - dt);
    c.poisonCd = Math.max(0, c.poisonCd - dt); c.slowTimer = Math.max(0, c.slowTimer - dt);

    if (dToP < headWorldR * 11) {
      const toP = Math.atan2(player.y - c.y, player.x - c.x);
      if (c.isBoss) {
        let diff = toP - c.angle;
        while (diff < -Math.PI) diff += Math.PI * 2; while (diff > Math.PI) diff -= Math.PI * 2;
        c.angle += diff * Math.min(1, 3.2 * dt);
        if (c.lungeCd <= 0 && dToP < c.baseR * 6) {
          c.lungeCd = 3.8; c.lungeTimer = 0.5; sfx.lunge(); addFloatText(c.x, c.y - c.baseR, '⚠️ BOSS CHARGE!', '#fb7185');
        }
        if (c.shootCd <= 0) {
          c.shootCd = 2.6; sfx.spit();
          for (const spread of [-0.28, 0, 0.28]) {
            const ba = toP + spread;
            projectiles.push({ fromPlayer: false, x: c.x, y: c.y, vx: Math.cos(ba) * c.speed * 1.65, vy: Math.sin(ba) * c.speed * 1.65, r: c.baseR * 0.25, dmg: 18 + state.stageIdx * 8, life: 2.2 });
          }
        }
      } else if (c.mass > player.mass * 1.18) {
        let diff = toP - c.angle;
        while (diff < -Math.PI) diff += Math.PI * 2; while (diff > Math.PI) diff -= Math.PI * 2;
        c.angle += diff * Math.min(1, 3.0 * dt);
      } else if (player.mass > c.mass * 1.18) {
        const away = toP + Math.PI; let diff = away - c.angle;
        while (diff < -Math.PI) diff += Math.PI * 2; while (diff > Math.PI) diff -= Math.PI * 2;
        c.angle += diff * Math.min(1, 3.8 * dt);
      }
    } else c.angle += (Math.random() - 0.5) * 2.0 * dt;

    const spd = (c.lungeTimer > 0 ? c.speed * 2.1 : c.speed) * (c.slowTimer > 0 ? 0.5 : 1);
    c.x += Math.cos(c.angle) * spd * dt; c.y += Math.sin(c.angle) * spd * dt;
    c.spine[0].x = c.x; c.spine[0].y = c.y; c.spine[0].r = c.baseR;
    for (let s = 1; s < c.spine.length; s++) {
      const prev = c.spine[s - 1], cur = c.spine[s]; cur.r = c.baseR;
      const sdx = cur.x - prev.x, sdy = cur.y - prev.y, d = Math.hypot(sdx, sdy) || 0.001, sp = c.baseR * 0.78;
      cur.x = prev.x + (sdx / d) * sp; cur.y = prev.y + (sdy / d) * sp;
    }

    const pDmgBase = (28 + (state.headMouth === 'jaw' ? state.headTier * 18 : state.headTier * 10) + countOrgan('spikes') * 12 + countOrgan('legs') * 12) * (state.lineage === 'carnivore' ? 1.35 : 1.0) * (player.lungeTimer > 0 ? 2.2 : 1.0);
    for (let s = 0; s < c.spine.length; s++) {
      const seg = c.spine[s], segR = seg.r * getSegWidthMult(s, c.spine.length, c.widths);
      if (Math.hypot(player.x - seg.x, player.y - seg.y) < headWorldR * state.widths[0] + segR * 0.9 && c.biteTimer <= 0) {
        c.hp -= pDmgBase; c.biteTimer = 0.28; player.biteAnim = 1;
        if (player.lungeTimer > 0) player.hp = Math.min(player.maxHp, player.hp + pDmgBase * 0.3);
        sfx.crunch(); state.screenShake = 5;
        addParticles(seg.x, seg.y, '#fb7185', 7, 100, headWorldR / 16);
        addFloatText(seg.x, seg.y - segR, `-${Math.round(pDmgBase)}`, '#fde047'); break;
      }
    }

    if (player.invuln <= 0) {
      for (let ps = 0; ps < player.spine.length; ps++) {
        const pSeg = player.spine[ps], pSegR = pSeg.r * getSegWidthMult(ps, player.spine.length, state.widths);
        if (Math.hypot(c.x - pSeg.x, c.y - pSeg.y) < c.baseR * c.widths[0] + pSegR * 0.85) {
          const segOrgan = ps > 0 ? state.bodySlots[ps - 1] : 'none';
          if (segOrgan === 'spikes' || segOrgan === 'legs') {
            const thorns = (25 + countOrgan('spikes') * 15) * (1 + state.stageIdx * 0.4);
            c.hp -= thorns; addFloatText(c.x, c.y - c.baseR, `🗡️ PARRIED -${Math.round(thorns)}`, '#38bdf8');
          }
          const armor = Math.min(0.65, countOrgan('legs') * 0.16 + countOrgan('spikes') * 0.12);
          const rawDmg = c.isBoss ? (32 + state.stageIdx * 14) : (16 + Math.pow(c.mass, 0.35) * 3.5);
          const dmg = Math.max(5, rawDmg * (1 - armor));
          player.hp -= dmg; player.invuln = 0.65; state.screenShake = 9; sfx.hurt();
          addParticles(pSeg.x, pSeg.y, '#ef4444', 8, 100, headWorldR / 16);
          addFloatText(player.x, player.y - headWorldR, `-${Math.round(dmg)} HP`, '#fb7185');
          updateHud();
          if (player.hp <= 0) { state.paused = true; cgStop(); document.getElementById('death-modal').classList.add('open'); return null; }
          break;
        }
      }
    }
  }
  if (activeBoss) document.getElementById('boss-bar-fill').style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
  return activeBoss;
}
