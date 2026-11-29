// ============================================================================
// MODULE 5: PER-SEGMENT SLOT EDITOR UI, INPUT & 60FPS MAIN LOOP
// ============================================================================
const input = { targetX: W / 2, targetY: H / 2, boost: false, skill: false };
window.addEventListener('mousemove', e => { input.targetX = e.clientX; input.targetY = e.clientY; });
window.addEventListener('mousedown', e => { sfx.ensure(); if (e.button === 0) input.skill = true; if (e.button === 2) input.boost = true; });
window.addEventListener('mouseup', e => { if (e.button === 0) input.skill = false; if (e.button === 2) input.boost = false; });
window.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => { if (e.code === 'Space') input.boost = true; if (e.code === 'KeyE' && state.inGame) openEditor(); });
window.addEventListener('keyup', e => { if (e.code === 'Space') input.boost = false; });
canvas.addEventListener('touchstart', e => {
  sfx.ensure();
  if (e.touches.length > 0) { input.targetX = e.touches[0].clientX; input.targetY = e.touches[0].clientY; }
  input.skill = true; if (e.touches.length >= 2) input.boost = true;
}, { passive: true });
canvas.addEventListener('touchmove', e => {
  if (e.touches.length > 0) { input.targetX = e.touches[0].clientX; input.targetY = e.touches[0].clientY; }
}, { passive: true });
canvas.addEventListener('touchend', e => { if (e.touches.length === 0) input.skill = false; if (e.touches.length < 2) input.boost = false; });

function initPlayerSpine() {
  player.spine = [];
  const r = massToWorldR(player.mass), totalSegs = state.bodySlots.length + 1;
  for (let i = 0; i < totalSegs; i++) player.spine.push({ x: player.x - i * r * 0.75, y: player.y, r });
  recalcStats(); player.hp = player.maxHp; player.stamina = player.maxStamina;
}

function recalcStats() {
  const segs = state.bodySlots.length + 1;
  player.maxHp = 95 + segs * 35 + countOrgan('spikes') * 35 + countOrgan('legs') * 25;
  player.maxStamina = 100 + countOrgan('jets') * 30 + countOrgan('fins') * 15;
  if (player.hp > player.maxHp) player.hp = player.maxHp;
}

function startLineage(lineage) {
  sfx.ensure(); sfx.levelUp();
  state.lineage = lineage; state.headTier = 1;
  if (lineage === 'carnivore') {
    state.headMouth = 'jaw'; state.paletteIdx = 2; state.pattern = 'spine';
    state.widths = [1.2, 1.15, 0.55]; state.bodySlots = ['fins', 'spikes', 'jets'];
  } else if (lineage === 'herbivore') {
    state.headMouth = 'spitter'; state.paletteIdx = 1; state.pattern = 'spots';
    state.widths = [0.95, 1.45, 0.65]; state.bodySlots = ['fins', 'poison', 'fins'];
  } else {
    state.headMouth = 'proboscis'; state.paletteIdx = 0; state.pattern = 'bioglow';
    state.widths = [0.9, 1.15, 0.55]; state.bodySlots = ['tentacles', 'fins', 'jets'];
  }
  document.getElementById('title-modal').classList.remove('open');
  document.getElementById('hud').style.display = 'flex';
  document.getElementById('boss-hud').style.display = 'none';
  state.inGame = true; state.paused = false; state.stageIdx = 0;
  state.bossDefeated = [false, false, false, false, false];
  player.mass = 12; camera.zoom = 1.15;
  initPlayerSpine(); populateOcean(); updateHud(); cgStart();
}

function openEditor() {
  sfx.click(); state.paused = true; cgStop();
  document.getElementById('sl-front').value = state.widths[0];
  document.getElementById('sl-mid').value = state.widths[1];
  document.getElementById('sl-rear').value = state.widths[2];
  renderEditorUI();
  document.getElementById('editor-modal').classList.add('open');
}

function updateSculpt() {
  state.widths[0] = parseFloat(document.getElementById('sl-front').value);
  state.widths[1] = parseFloat(document.getElementById('sl-mid').value);
  state.widths[2] = parseFloat(document.getElementById('sl-rear').value);
}

function closeEditor() {
  sfx.levelUp();
  document.getElementById('editor-modal').classList.remove('open');
  state.paused = false; recalcStats(); player.hp = player.maxHp;
  updateHud(); cgStart();
}

function selectSlot(idx) { sfx.click(); state.selectedSlotIdx = idx; renderEditorUI(); }

function addBodySegment() {
  const cost = 20 + state.bodySlots.length * 8;
  if (state.bodySlots.length >= 8 || state.dna < cost) return;
  state.dna -= cost;
  state.bodySlots.push('none');
  state.selectedSlotIdx = state.bodySlots.length - 1;
  const last = player.spine[player.spine.length - 1];
  player.spine.push({ x: last.x, y: last.y, r: last.r });
  sfx.levelUp(); recalcStats(); renderEditorUI(); updateHud();
}

function equipMouthOrUpgrade(mouthId) {
  const m = HEAD_MOUTHS.find(x => x.id === mouthId);
  if (!m) return;
  if (state.headMouth === mouthId) {
    const upgCost = m.cost * state.headTier;
    if (state.headTier >= 5 || state.dna < upgCost) return;
    state.dna -= upgCost; state.headTier++; sfx.levelUp();
  } else {
    if (state.dna < m.cost) return;
    state.dna -= m.cost; state.headMouth = mouthId;
    state.lineage = mouthId === 'jaw' ? 'carnivore' : mouthId === 'spitter' ? 'herbivore' : 'omnivore';
    sfx.levelUp();
  }
  renderEditorUI(); updateHud();
}

function equipSegmentOrgan(organId) {
  const slotIdx = state.selectedSlotIdx;
  if (slotIdx < 0 || slotIdx >= state.bodySlots.length) return;
  const curId = state.bodySlots[slotIdx];
  if (curId === organId) return;
  const curOrgan = BODY_ORGANS.find(x => x.id === curId) || BODY_ORGANS[0];
  const newOrgan = BODY_ORGANS.find(x => x.id === organId);
  if (!newOrgan) return;
  const netCost = newOrgan.cost - curOrgan.cost;
  if (state.dna < netCost) return;
  state.dna -= netCost; state.bodySlots[slotIdx] = organId;
  sfx.levelUp(); recalcStats(); renderEditorUI(); updateHud();
}

function renderEditorUI() {
  document.getElementById('editor-dna').textContent = state.dna;
  const segCost = 20 + state.bodySlots.length * 8;
  const segBtn = document.getElementById('add-seg-btn');
  segBtn.textContent = state.bodySlots.length >= 8 ? 'MAX 9 SEGMENTS' : `+ Grow Segment (🧬 ${segCost})`;
  segBtn.disabled = state.bodySlots.length >= 8 || state.dna < segCost;
  segBtn.style.opacity = segBtn.disabled ? '0.5' : '1';

  const strip = document.getElementById('slot-strip');
  const headInfo = HEAD_MOUTHS.find(x => x.id === state.headMouth);
  let html = `
    <div class="slot-pill ${state.selectedSlotIdx === -1 ? 'selected' : ''}" onclick="selectSlot(-1)">
      <span style="color:#fde047;">HEAD MOUTH</span>
      <span>${headInfo ? headInfo.name : ''} (Lv.${state.headTier})</span>
    </div>
  `;
  state.bodySlots.forEach((orgId, idx) => {
    const oInfo = BODY_ORGANS.find(x => x.id === orgId);
    html += `
      <div class="slot-pill ${state.selectedSlotIdx === idx ? 'selected' : ''}" onclick="selectSlot(${idx})">
        <span style="color:#a5f3fc;">SEGMENT ${idx + 1}</span>
        <span>${oInfo ? oInfo.name : 'Empty'}</span>
      </div>
    `;
  });
  strip.innerHTML = html;

  const grid = document.getElementById('organ-grid');
  grid.innerHTML = '';
  if (state.selectedSlotIdx === -1) {
    document.getElementById('slot-picker-title').textContent = 'HEAD SLOT — CHOOSE OR UPGRADE MOUTH WEAPON (ONLY 1 MOUTH AT A TIME):';
    for (const m of HEAD_MOUTHS) {
      const isEq = state.headMouth === m.id;
      const cost = isEq ? (m.cost * state.headTier) : m.cost;
      const isMax = isEq && state.headTier >= 5;
      const canBuy = !isMax && state.dna >= cost;
      const card = document.createElement('div');
      card.className = `organ-card ${isEq ? 'equipped' : ''}`;
      card.innerHTML = `
        <div>
          <div class="organ-top"><span class="organ-name">${m.name}</span><span class="organ-lvl">${isEq ? `TIER ${state.headTier}/5` : 'SWITCH'}</span></div>
          <div class="organ-desc">${m.desc}</div>
        </div>
        <button class="btn ${canBuy ? 'btn-green' : 'btn-secondary'}" style="width:100%; padding:7px; font-size:11px; ${!canBuy ? 'opacity:0.5;' : ''}" ${canBuy ? `onclick="equipMouthOrUpgrade('${m.id}')"` : 'disabled'}>
          ${isMax ? 'MAX TIER 5' : isEq ? `Evolve Tier ${state.headTier + 1} (🧬 ${cost})` : `Equip Mouth (🧬 ${cost})`}
        </button>
      `;
      grid.appendChild(card);
    }
  } else {
    document.getElementById('slot-picker-title').textContent = `SEGMENT ${state.selectedSlotIdx + 1} — CHOOSE SYMMETRICAL ORGAN PAIR (100% REFUND WHEN SWAPPING):`;
    const curId = state.bodySlots[state.selectedSlotIdx];
    const curOrgan = BODY_ORGANS.find(x => x.id === curId) || BODY_ORGANS[0];
    for (const o of BODY_ORGANS) {
      const isEq = curId === o.id;
      const netCost = o.cost - curOrgan.cost;
      const canBuy = !isEq && state.dna >= netCost;
      const card = document.createElement('div');
      card.className = `organ-card ${isEq ? 'equipped' : ''}`;
      card.innerHTML = `
        <div>
          <div class="organ-top"><span class="organ-name">${o.name}</span><span class="organ-lvl">${isEq ? 'MOUNTED' : netCost <= 0 ? `REFUND +${-netCost}` : `🧬 ${netCost}`}</span></div>
          <div class="organ-desc">${o.desc}</div>
        </div>
        <button class="btn ${isEq ? 'btn-secondary' : canBuy ? 'btn-green' : 'btn-secondary'}" style="width:100%; padding:7px; font-size:11px; ${(!canBuy && !isEq) ? 'opacity:0.5;' : ''}" ${canBuy ? `onclick="equipSegmentOrgan('${o.id}')"` : 'disabled'}>
          ${isEq ? '✓ Mounted on Segment' : netCost <= 0 ? `Swap (+${-netCost} DNA)` : `Mount Organ (🧬 ${netCost})`}
        </button>
      `;
      grid.appendChild(card);
    }
  }

  document.getElementById('pattern-btns').innerHTML = PATTERNS.map(pt =>
    `<button class="btn btn-chip ${state.pattern === pt ? 'active' : ''}" onclick="state.pattern='${pt}';sfx.click();renderEditorUI()">${pt}</button>`
  ).join('');
  document.getElementById('eye-btns').innerHTML = EYE_STYLES.map(ey =>
    `<button class="btn btn-chip ${state.eyes === ey.id ? 'active' : ''}" onclick="state.eyes='${ey.id}';sfx.click();renderEditorUI()">${ey.name}</button>`
  ).join('');
  document.getElementById('color-btns').innerHTML = PALETTES.map((pl, idx) =>
    `<button class="btn btn-chip ${state.paletteIdx === idx ? 'active' : ''}" style="border-left:4px solid ${pl.body}" onclick="state.paletteIdx=${idx};sfx.click();renderEditorUI()">${pl.name}</button>`
  ).join('');
}

function updateHud() {
  const st = STAGES[state.stageIdx];
  document.getElementById('stage-name').textContent = st.name;
  document.getElementById('mass-text').textContent = `${Math.floor(player.mass)} / ${st.nextMass} Mass`;
  const pct = Math.min(100, Math.max(4, ((player.mass - st.minMass) / (st.nextMass - st.minMass)) * 100));
  document.getElementById('evo-bar').style.width = `${pct}%`;
  document.getElementById('hp-bar').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
  document.getElementById('stam-bar').style.width = `${Math.max(0, (player.stamina / player.maxStamina) * 100)}%`;
  document.getElementById('dna-text').textContent = state.dna;

  const badge = state.lineage === 'carnivore' ? '🥩 CARNIVORE (L-CLICK: LUNGE)' : state.lineage === 'herbivore' ? '🧪 SPITTER (L-CLICK: ACID BOLT)' : '⚡ OMNIVORE (L-CLICK: HARPOON)';
  document.getElementById('class-badge').textContent = badge;

  const ready = state.dna >= 16 ? Math.floor(state.dna / 18) : 0;
  document.getElementById('parts-ready').textContent = ready;
  const btn = document.getElementById('evolve-btn');
  if (ready > 0) btn.classList.add('pulse'); else btn.classList.remove('pulse');
}

function respawnCell() {
  sfx.click();
  document.getElementById('death-modal').classList.remove('open');
  const st = STAGES[state.stageIdx];
  player.mass = Math.max(st.minMass + 2, player.mass * 0.75);
  player.hp = player.maxHp; player.invuln = 3.5;
  state.paused = false; updateHud(); cgStart();
}

function continueEndless() {
  sfx.click();
  document.getElementById('victory-modal').classList.remove('open');
  state.paused = false; cgStart();
}

function newLineage() {
  sfx.levelUp(); cgHappy();
  state.dnaMult += 0.5; state.dna += 80;
  document.getElementById('victory-modal').classList.remove('open');
  document.getElementById('title-modal').classList.add('open');
}

let bannerTimer = null;
function showBanner(msg) {
  const b = document.getElementById('banner');
  b.textContent = msg; b.style.opacity = '1';
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.style.opacity = '0', 3200);
}

let lastTime = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;

  if (adCooldown > 0) {
    adCooldown = Math.max(0, adCooldown - dt);
    const adBtn = document.getElementById('ad-dna-btn');
    adBtn.textContent = adCooldown > 0 ? `⏳ Ad (${Math.ceil(adCooldown)}s)` : '🎬 +60 DNA (Ad)';
  }

  if (document.getElementById('editor-modal').classList.contains('open')) {
    const pCanvas = document.getElementById('preview-canvas');
    const pCtx = pCanvas.getContext('2d');
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    const segs = state.bodySlots.length + 1;
    const pSpine = [];
    const baseR = Math.max(15, Math.min(26, 175 / (segs + 1)));
    const sp = baseR * 0.92;
    const startX = pCanvas.width * 0.5 + ((segs - 1) * sp) * 0.45;
    for (let i = 0; i < segs; i++) {
      pSpine.push({ x: startX - i * sp, y: pCanvas.height * 0.5 + Math.sin(t * 5 - i * 0.7) * 5, r: baseR });
    }
    drawSmoothOrganism(pCtx, pSpine, 0, PALETTES[state.paletteIdx], state.pattern, state.widths, state.eyes, state.headMouth, state.headTier, state.bodySlots, t, true, null, Math.sin(t * 4) * 0.5 + 0.5, '', state.selectedSlotIdx, false);
    return;
  }

  if (!state.inGame || state.paused) {
    if (!state.inGame) renderOcean(t, dt, true, null);
    return;
  }

  const activeBoss = updateSimulation(dt);
  renderOcean(t, dt, false, activeBoss);
}
requestAnimationFrame(loop);
