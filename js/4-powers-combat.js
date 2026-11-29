// ============================================================================
// SPORELING v5.1: DNA UPGRADE ECONOMY, CARAPACE DEFLECTION & BIOME HAZARDS
// File: js/4-powers-combat.js — PART 1 OF 2 (PASTE THIS FIRST)
// ============================================================================

window.GameCombat = {
    nextEntityId: 1,
    bossReminderTimer: 0,

    // ------------------------------------------------------------------------
    // 1. INITIALIZE STAGE DESTRUCTIBLE BIOME GRID, CORE CHAMBERS & LAVA POOLS
    // ------------------------------------------------------------------------
    initStageWorld(state, stageIndex) {
        const stages = window.GameData.STAGES;
        const idx = Math.max(0, Math.min(stages.length - 1, stageIndex));
        const cfg = stages[idx];

        state.stageIndex = idx;
        state.stageXP = 0;
        state.stageKills = 0;
        state.gridCols = cfg.gridCols;
        state.gridRows = cfg.gridRows;
        state.tileSize = cfg.tileSize;
        state.grid = [];
        state.foods = [];
        state.enemies = [];
        state.projectiles = [];
        state.particles = [];
        state.popups = [];
        state.bossSpawned = false;

        const rows = cfg.gridRows;
        const cols = cfg.gridCols;
        const centerR = Math.floor(rows / 2);
        const centerC = Math.floor(cols / 2);

        // Grid Cell Codes:
        // 0 = Carved open tunnel
        // 1 = Destructible biome tile (Apple Pulp / Forest Loam / Mycelium / Geode / Basalt)
        // 2 = Hard barrier (Woody Apple Seed Core / Knotty Taproot / Quartz Wall / Cooling Magma)
        // 3 = Outer impenetrable boundary (Red Apple Peel / Deep Bedrock)
        // 4 = Environmental Hazard Pool (Bubbling Lava Pool / Toxic Spore Pool / Razor Crystal Spikes)
        for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
                const distFromEdge = Math.min(r, c, rows - 1 - r, cols - 1 - c);
                const distFromCenter = Math.hypot(r - centerR, c - centerC);

                if (distFromEdge <= 1) {
                    row.push(3);
                } else if (idx === 0 && distFromCenter > (cols * 0.46)) {
                    // Stage 1: Circular Red Apple Peel Silhouette!
                    row.push(3);
                } else if (idx === 0 && distFromCenter >= 3.5 && distFromCenter <= 6.2 && ((r + c) % 2 === 0)) {
                    // Stage 1: Woody Apple Core Ring with Embedded Apple Seeds!
                    row.push(2);
                } else if (Math.random() < (0.07 + idx * 0.028)) {
                    row.push(2);
                } else {
                    row.push(1);
                }
            }
            state.grid.push(row);
        }

        // Carve player starting chamber
        const startR = idx === 0 ? Math.floor(rows * 0.22) : centerR;
        const startC = centerC;
        this.carveCircle(state, startC, startR, 3, true);

        // Carve 13 organic subterranean pockets, winding tunnels & Hazard Pools!
        for (let p = 0; p < 13; p++) {
            const pr = 4 + Math.floor(Math.random() * (rows - 8));
            const pc = 4 + Math.floor(Math.random() * (cols - 8));
            if (state.grid[pr][pc] === 3) continue;

            this.carveCircle(state, pc, pr, 2, false);

            // Carve winding tunnel branches connecting pockets
            const len = 5 + Math.floor(Math.random() * 7);
            const dir = Math.random() < 0.5 ? 1 : -1;
            for (let step = 0; step < len; step++) {
                if (pc + step * dir > 2 && pc + step * dir < cols - 3) {
                    if (state.grid[pr][pc + step * dir] !== 3) state.grid[pr][pc + step * dir] = 0;
                }
                if (pr + step > 2 && pr + step < rows - 3) {
                    if (state.grid[pr + step][pc] !== 3) state.grid[pr + step][pc] = 0;
                }
            }

            // Place Environmental Hazard Pools in Stages 3, 4, and 5 (Spore Pools, Crystal Spikes, Bubbling Lava Pools!)
            if (cfg.hazardType !== "none" && Math.hypot(pr - startR, pc - startC) > 6) {
                for (let hr = pr - 1; hr <= pr + 1; hr++) {
                    for (let hc = pc - 1; hc <= pc + 1; hc++) {
                        if (state.grid[hr] && state.grid[hr][hc] === 0 && Math.random() < 0.65) {
                            state.grid[hr][hc] = 4;
                        }
                    }
                }
            }
        }

        // Position player in starting chamber
        const startX = (startC + 0.5) * cfg.tileSize;
        const startY = (startR + 0.5) * cfg.tileSize;
        state.player.x = startX;
        state.player.y = startY;
        for (let i = 0; i < state.player.segments.length; i++) {
            state.player.segments[i].x = startX - i * 16;
            state.player.segments[i].y = startY;
        }
        state.camera.x = startX;
        state.camera.y = startY;

        this.maintainWorldSpawns(state);
    },

    carveCircle(state, centerC, centerR, radiusTiles, forceHard) {
        for (let r = centerR - radiusTiles; r <= centerR + radiusTiles; r++) {
            for (let c = centerC - radiusTiles; c <= centerC + radiusTiles; c++) {
                if (r <= 1 || r >= state.gridRows - 2 || c <= 1 || c >= state.gridCols - 2) continue;
                if (state.grid[r][c] === 3) continue;
                if (!forceHard && state.grid[r][c] === 2) continue;
                if (Math.hypot(r - centerR, c - centerC) <= radiusTiles + 0.35) {
                    state.grid[r][c] = 0;
                }
            }
        }
    },

    // ------------------------------------------------------------------------
    // 2. SPAWN NUTRIENTS, GLOWING BUFF CLUSTERS, BUGS & CHECK 3 BOSS OBJECTIVES
    // ------------------------------------------------------------------------
    maintainWorldSpawns(state) {
        const cfg = window.GameData.STAGES[state.stageIndex];
        const ts = state.tileSize;

        // 1. Maintain 45 Nutrients + 10 Glowing Buff Clusters (Grants DNA + XP + Stage Buff!)
        while (state.foods.length < 55) {
            const r = 3 + Math.floor(Math.random() * (state.gridRows - 6));
            const c = 3 + Math.floor(Math.random() * (state.gridCols - 6));
            if (state.grid[r][c] === 3 || state.grid[r][c] === 4) continue;

            const isSpecial = state.foods.filter(f => f.isSpecialCluster).length < 10 && Math.random() < 0.32;
            if (isSpecial) {
                state.grid[r][c] = 0;
            }
            state.foods.push({
                x: (c + 0.5) * ts + (Math.random() - 0.5) * 16,
                y: (r + 0.5) * ts + (Math.random() - 0.5) * 16,
                r: isSpecial ? 13 : 7,
                xp: isSpecial ? (30 + state.stageIndex * 18) : (10 + state.stageIndex * 5),
                dna: isSpecial ? (20 + state.stageIndex * 10) : (6 + state.stageIndex * 3),
                heal: isSpecial ? 24 : 5,
                isSpecialCluster: isSpecial,
                color: isSpecial ? cfg.specialClusterColor : "#eab308",
                phase: Math.random() * Math.PI * 2
            });
        }

        // 2. Maintain 15 Distinct Subterranean Bugs
        const stageTemplates = window.GameData.ENEMIES.filter(e => e.stage === cfg.id);
        const templates = stageTemplates.length ? stageTemplates : window.GameData.ENEMIES;

        while (state.enemies.filter(e => !e.isBoss).length < 15) {
            const r = 3 + Math.floor(Math.random() * (state.gridRows - 6));
            const c = 3 + Math.floor(Math.random() * (state.gridCols - 6));
            if (state.grid[r][c] === 3) continue;

            const ex = (c + 0.5) * ts;
            const ey = (r + 0.5) * ts;
            if (Math.hypot(ex - state.player.x, ey - state.player.y) < 330) continue;

            this.carveCircle(state, c, r, 1, false);

            const tpl = templates[Math.floor(Math.random() * templates.length)];
            const lv = tpl.minLv + Math.floor(Math.random() * (tpl.maxLv - tpl.minLv + 1));
            const lvScale = 1 + (lv - tpl.minLv) * 0.22;

            state.enemies.push({
                idNum: this.nextEntityId++,
                name: tpl.name,
                bodyType: tpl.bodyType,
                level: lv,
                x: ex,
                y: ey,
                angle: Math.random() * Math.PI * 2,
                hp: Math.round(tpl.hp * lvScale),
                maxHp: Math.round(tpl.hp * lvScale),
                dmg: Math.round(tpl.dmg * lvScale),
                speed: tpl.speed,
                size: tpl.size,
                xp: Math.round(tpl.xp * lvScale),
                dna: Math.round((tpl.dna || 16) * lvScale),
                color: tpl.color,
                accent: tpl.accent,
                behavior: tpl.behavior,
                aura: tpl.aura,
                isBoss: false,
                aiTimer: 0,
                biteCooldown: 0
            });
        }

        // 3. Spawn Stage Boss ONLY when all 3 Stage Objectives are met (XP + Bug Kills + DNA Upgrades!)
        if (!state.bossSpawned) {
            const xpReady = state.stageXP >= cfg.targetXP;
            const killsReady = state.stageKills >= cfg.reqKills;
            const dnaUpgradesReady = state.player.upgradeCount >= cfg.reqUpgrades;

            if (xpReady && killsReady && dnaUpgradesReady) {
                this.spawnStageBoss(state);
            } else if (xpReady && killsReady && !dnaUpgradesReady && this.bossReminderTimer <= 0) {
                this.bossReminderTimer = 6.0;
                this.addPopup(
                    state,
                    state.player.x,
                    state.player.y - 42,
                    `🧬 PRESS [E] TO EVOLVE! (${state.player.upgradeCount}/${cfg.reqUpgrades} Upgrades)`,
                    "Spend your DNA on Organs or Morphology to Awaken the Boss!",
                    "#fbbf24"
                );
            }
        }
    },

    spawnStageBoss(state) {
        const cfg = window.GameData.STAGES[state.stageIndex];
        const bossTpl = window.GameData.BOSSES.find(b => b.stage === cfg.id) || window.GameData.BOSSES[0];
        state.bossSpawned = true;

        const r = Math.floor(state.gridRows * 0.72);
        const c = Math.floor(state.gridCols * 0.5);
        this.carveCircle(state, c, r, 4, true);

        const bx = (c + 0.5) * state.tileSize;
        const by = (r + 0.5) * state.tileSize;

        state.enemies.push({
            idNum: this.nextEntityId++,
            name: bossTpl.name,
            bodyType: bossTpl.bodyType,
            level: bossTpl.level,
            x: bx,
            y: by,
            angle: 0,
            hp: bossTpl.hp,
            maxHp: bossTpl.hp,
            dmg: bossTpl.dmg,
            speed: bossTpl.speed,
            size: bossTpl.size,
            xp: bossTpl.xp,
            dna: bossTpl.dna || 150,
            color: bossTpl.color,
            accent: bossTpl.accent,
            behavior: "aggressive",
            aura: bossTpl.aura,
            isBoss: true,
            aiTimer: 0,
            biteCooldown: 0
        });

        this.addPopup(state, state.player.x, state.player.y - 48, `⚠️ ${bossTpl.name} AWAKENED!`, bossTpl.title, "#f43f5e");
        if (window.GameAudio) window.GameAudio.playSFX("boss");
    },

    // ------------------------------------------------------------------------
    // 3. PLAYER STATS RECALCULATION (DRIVEN BY SPENDING DNA ON MORPHOLOGIES & ORGANS!)
    // ------------------------------------------------------------------------
    recalcPlayerStats(p) {
        const morph = window.GameData.MORPHOLOGIES.find(m => m.id === p.morphologyId) || window.GameData.MORPHOLOGIES[0];
        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];

        let organHp = 0;
        let organDmgMult = 1.0;
        let organSpeedMult = 1.0;
        let organRegen = 1.2;
        let organArmorRed = 0;
        let dnaHarvestMult = 1.0;
        let equippedOrgans = 0;
        let spikeOrgans = 0;

        for (let i = 1; i < p.segmentOrgans.length; i++) {
            const org = p.segmentOrgans[i];
            if (org && org !== "none") equippedOrgans++;
            if (org === "spikes") { organDmgMult += 0.22; spikeOrgans++; }
            if (org === "chitin") { organHp += 45; organArmorRed += 0.08; }
            if (org === "cilia") organSpeedMult += 0.12;
            if (org === "gland") { organRegen += 3.5; dnaHarvestMult += 0.15; }
        }

        const unlockedMorphs = (p.unlockedMorphologies ? p.unlockedMorphologies.length : 1) - 1;
        p.upgradeCount = equippedOrgans + unlockedMorphs * 2;
        p.combatPowerTier = morph.tier + Math.floor(equippedOrgans * 0.85) + Math.floor(spikeOrgans * 0.65);

        const newMaxHp = Math.round((100 + organHp + (p.level - 1) * 10) * morph.hpMult);
        if (p.maxHp && newMaxHp > p.maxHp) {
            p.hp += (newMaxHp - p.maxHp);
        }
        p.maxHp = newMaxHp;
        p.hp = Math.min(p.maxHp, p.hp || p.maxHp);

        p.biteDmg = Math.round((16 + (p.level - 1) * 2) * morph.dmgMult * mouth.dmgMult * organDmgMult);
        p.moveSpeed = 154 * morph.speedMult * mouth.speedMult * organSpeedMult;
        p.drillPower = morph.drillMult + equippedOrgans * 0.25;
        p.hpRegen = organRegen;
        p.armorReduction = Math.min(0.65, organArmorRed);
        p.dnaHarvestMult = dnaHarvestMult;
        p.baseRadius = Math.min(30, 15 + Math.floor(p.level * 0.4) + Math.floor(morph.tier * 0.6));
    },// ------------------------------------------------------------------------
    // 4. UPDATE PLAYER MOVEMENT, DRILLING & ENVIRONMENTAL LAVA/SPORE HAZARDS
    // ------------------------------------------------------------------------
    updatePlayer(state, input, dt) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];

        if (this.bossReminderTimer > 0) this.bossReminderTimer -= dt;
        if (p.skillCooldown > 0) p.skillCooldown = Math.max(0, p.skillCooldown - dt);
        if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
        if (p.biteTimer > 0) p.biteTimer = Math.max(0, p.biteTimer - dt);
        if (p.buffTimer > 0) p.buffTimer = Math.max(0, p.buffTimer - dt);
        if (p.hazardTimer > 0) p.hazardTimer = Math.max(0, p.hazardTimer - dt);

        if (p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + p.hpRegen * dt);
        }

        let dirX = 0;
        let dirY = 0;
        if (input.keys.w || input.keys.ArrowUp) dirY -= 1;
        if (input.keys.s || input.keys.ArrowDown) dirY += 1;
        if (input.keys.a || input.keys.ArrowLeft) dirX -= 1;
        if (input.keys.d || input.keys.ArrowRight) dirX -= 1;

        let isMoving = false;
        if (dirX !== 0 || dirY !== 0) {
            const len = Math.hypot(dirX, dirY);
            dirX /= len;
            dirY /= len;
            isMoving = true;
        } else if (input.pointerActive) {
            const dx = input.pointerWorldX - p.x;
            const dy = input.pointerWorldY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 14) {
                dirX = dx / dist;
                dirY = dy / dist;
                isMoving = true;
            }
        }

        if (p.dashTimer > 0) {
            isMoving = true;
            if (dirX === 0 && dirY === 0) {
                dirX = Math.cos(p.angle);
                dirY = Math.sin(p.angle);
            }
        }

        if (isMoving) {
            const targetAngle = Math.atan2(dirY, dirX);
            let diff = targetAngle - p.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            p.angle += diff * Math.min(1, dt * 14);

            let speed = p.moveSpeed;
            if (p.buffTimer > 0 && (p.buffType === "speed" || p.buffType === "overdrive")) speed *= 1.35;
            if (p.dashTimer > 0) speed *= 2.25;

            const nextX = p.x + Math.cos(p.angle) * speed * dt;
            const nextY = p.y + Math.sin(p.angle) * speed * dt;
            const ts = state.tileSize;
            const c = Math.floor(nextX / ts);
            const r = Math.floor(nextY / ts);

            let canAdvance = true;
            if (r >= 0 && r < state.gridRows && c >= 0 && c < state.gridCols) {
                const cell = state.grid[r][c];
                if (cell === 3) {
                    canAdvance = false;
                } else if (cell === 2) {
                    const reqDrill = 1.35 + state.stageIndex * 0.35;
                    const canBreakHard = p.dashTimer > 0 || (p.buffTimer > 0 && p.buffType === "crit") || p.drillPower >= reqDrill;
                    if (canBreakHard) {
                        this.digTile(state, r, c, cfg, true);
                    } else {
                        canAdvance = false;
                        if (Math.random() < 0.14) {
                            this.addPopup(state, nextX, nextY - 15, "HARD CORE BARRIER!", "Press SPACE (Dash) or Upgrade Drill [E]", "#fbbf24");
                        }
                    }
                } else if (cell === 1) {
                    this.digTile(state, r, c, cfg, false);
                } else if (cell === 4 && p.dashTimer <= 0) {
                    // ENVIRONMENTAL HAZARD TILE (BUBBLING LAVA POOL / SPORE POOL / CRYSTAL SPIKES)
                    const isLavaImmune = p.morphologyId === "magma" || p.morphologyId === "starlight" || (p.buffTimer > 0 && p.buffType === "overdrive");
                    if (!isLavaImmune && (!p.hazardTimer || p.hazardTimer <= 0)) {
                        const burnDmg = 16 + state.stageIndex * 7;
                        p.hp -= burnDmg;
                        p.hazardTimer = 0.55;
                        this.addPopup(
                            state,
                            p.x,
                            p.y - 26,
                            `🔥 -${burnDmg} ${cfg.hazardType === "lava_pool" ? "LAVA BURN!" : "HAZARD DAMAGE!"}`,
                            "Avoid Hazard Pools or Evolve Magma Wyrm [E]",
                            "#ef4444"
                        );
                        if (window.GameAudio) window.GameAudio.playSFX("hit");
                    }
                }
            }

            if (canAdvance) {
                p.x = nextX;
                p.y = nextY;
            }
        }

        // Update Kinematic Body Segments
        p.segments[0].x = p.x;
        p.segments[0].y = p.y;
        const segSpacing = p.baseRadius * 0.92;
        for (let i = 1; i < p.segments.length; i++) {
            const prev = p.segments[i - 1];
            const cur = p.segments[i];
            const dx = prev.x - cur.x;
            const dy = prev.y - cur.y;
            const d = Math.hypot(dx, dy);
            if (d > segSpacing) {
                const a = Math.atan2(dy, dx);
                cur.x = prev.x - Math.cos(a) * segSpacing;
                cur.y = prev.y - Math.sin(a) * segSpacing;
            }
        }

        state.camera.x += (p.x - state.camera.x) * Math.min(1, dt * 8);
        state.camera.y += (p.y - state.camera.y) * Math.min(1, dt * 8);

        const depthProgress = Math.min(1, state.stageXP / cfg.targetXP);
        const nextStage = window.GameData.STAGES[state.stageIndex + 1];
        const maxDepth = nextStage ? nextStage.baseDepthMeters : 6000;
        state.currentDepthMeters = Math.round(cfg.baseDepthMeters + (maxDepth - cfg.baseDepthMeters) * depthProgress);
    },

    digTile(state, r, c, cfg, isHard) {
        state.grid[r][c] = 0;
        const tx = (c + 0.5) * state.tileSize;
        const ty = (r + 0.5) * state.tileSize;

        for (let i = 0; i < 6; i++) {
            state.particles.push({
                x: tx,
                y: ty,
                vx: (Math.random() - 0.5) * 115,
                vy: (Math.random() - 0.5) * 115,
                r: 3 + Math.random() * 3,
                color: isHard ? cfg.tileHard : cfg.tilePrimary,
                life: 0.35,
                maxLife: 0.35
            });
        }

        // Digging dirt NO LONGER auto-levels you for free! Only hard core blocks or rare root fibers yield DNA
        if (isHard || Math.random() < 0.16) {
            const gainDna = isHard ? (5 + state.stageIndex * 2) : 2;
            state.player.dna += gainDna;
            this.grantXP(state, isHard ? 5 : 1);
            this.addPopup(
                state,
                tx,
                ty - 12,
                `+${gainDna} 🧬 DNA`,
                isHard ? "Core Mineral Harvested" : `${cfg.nutrientName}`,
                "#34d399"
            );
        }
        if (window.GameAudio && Math.random() < 0.35) window.GameAudio.playSFX("eat");
    },

    // ------------------------------------------------------------------------
    // 5. ACTIVE SKILL TRIGGER (SPACE / RIGHT-CLICK / BOTTOM SKILL BANNER)
    // ------------------------------------------------------------------------
    triggerActiveSkill(state) {
        const p = state.player;
        if (p.skillCooldown > 0) return;

        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];
        const cdMult = p.morphologyId === "hornet" ? 0.65 : 1.0;
        p.skillCooldown = mouth.cooldown * cdMult;

        if (mouth.id === "crusher") {
            p.dashTimer = 0.85;
            this.addPopup(state, p.x, p.y - 25, "🔥 TECTONIC DASH!", "Armor-Piercing Drill & Invulnerability", "#fbbf24");
            if (window.GameAudio) window.GameAudio.playSFX("dash");
        } else if (mouth.id === "spitter") {
            for (let i = -1; i <= 1; i++) {
                const a = p.angle + i * 0.22;
                state.projectiles.push({
                    x: p.x + Math.cos(a) * p.baseRadius,
                    y: p.y + Math.sin(a) * p.baseRadius,
                    vx: Math.cos(a) * 390,
                    vy: Math.sin(a) * 390,
                    r: 8,
                    dmg: Math.round(p.biteDmg * 1.25),
                    color: "#a3e635",
                    life: 1.25
                });
            }
            if (window.GameAudio) window.GameAudio.playSFX("spit");
        } else if (mouth.id === "leech") {
            const range = 215;
            const hx = p.x + Math.cos(p.angle) * range;
            const hy = p.y + Math.sin(p.angle) * range;
            state.harpoon = { active: true, x: hx, y: hy, timer: 0.28 };

            for (let step = 1; step <= 5; step++) {
                const sx = p.x + Math.cos(p.angle) * (range * step / 5);
                const sy = p.y + Math.sin(p.angle) * (range * step / 5);
                const hc = Math.floor(sx / state.tileSize);
                const hr = Math.floor(sy / state.tileSize);
                if (state.grid[hr] && (state.grid[hr][hc] === 1 || state.grid[hr][hc] === 2)) {
                    state.grid[hr][hc] = 0;
                }
            }

            for (let i = 0; i < state.enemies.length; i++) {
                const e = state.enemies[i];
                if (Math.hypot(e.x - hx, e.y - hy) < e.size + 65) {
                    const dmg = Math.round(p.biteDmg * 1.7);
                    e.hp -= dmg;
                    const heal = Math.round(p.maxHp * 0.25);
                    p.hp = Math.min(p.maxHp, p.hp + heal);
                    this.addPopup(state, e.x, e.y - 20, `-${dmg} HARPOON!`, `+${heal} HP Leeched`, "#fb7185");
                }
            }
            if (window.GameAudio) window.GameAudio.playSFX("hit");
        }
    },

    // ------------------------------------------------------------------------
    // 6. UPDATE NUTRIENTS, ENEMIES, CARAPACE DEFLECTION & COMBAT
    // ------------------------------------------------------------------------
    updateCombatAndEntities(state, dt) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];

        if (state.harpoon && state.harpoon.active) {
            state.harpoon.timer -= dt;
            if (state.harpoon.timer <= 0) state.harpoon.active = false;
        }

        // 1. Eat Nutrients & Glowing Mushroom Clusters (Harvests DNA + XP!)
        for (let i = state.foods.length - 1; i >= 0; i--) {
            const f = state.foods[i];
            if (Math.hypot(f.x - p.x, f.y - p.y) < p.baseRadius + f.r + 8) {
                const dnaGain = Math.round((f.dna || 6) * (p.dnaHarvestMult || 1));
                p.dna += dnaGain;
                p.hp = Math.min(p.maxHp, p.hp + f.heal);
                this.grantXP(state, f.xp);

                if (f.isSpecialCluster) {
                    p.buffTimer = p.morphologyId === "glowing" ? 16.5 : 12.0;
                    p.buffName = cfg.buffName;
                    p.buffType = cfg.buffType;
                    this.addPopup(
                        state,
                        f.x,
                        f.y - 16,
                        `+${dnaGain} 🧬 DNA • ${cfg.specialClusterName}`,
                        `BUFF: ${cfg.buffName}`,
                        cfg.specialClusterColor
                    );
                    if (window.GameAudio) window.GameAudio.playSFX("evolve");
                } else {
                    this.addPopup(state, f.x, f.y - 12, `+${dnaGain} 🧬 DNA (+${f.xp} XP)`, `${cfg.nutrientName}`, "#4ade80");
                    if (window.GameAudio) window.GameAudio.playSFX("eat");
                }
                state.foods.splice(i, 1);
            }
        }

        // 2. Update Acid Projectiles
        for (let i = state.projectiles.length - 1; i >= 0; i--) {
            const pr = state.projectiles[i];
            pr.x += pr.vx * dt;
            pr.y += pr.vy * dt;
            pr.life -= dt;

            const tc = Math.floor(pr.x / state.tileSize);
            const tr = Math.floor(pr.y / state.tileSize);
            if (state.grid[tr] && (state.grid[tr][tc] === 1 || state.grid[tr][tc] === 2)) {
                state.grid[tr][tc] = 0;
                pr.life = 0;
            }

            for (let j = 0; j < state.enemies.length; j++) {
                const e = state.enemies[j];
                if (Math.hypot(e.x - pr.x, e.y - pr.y) < e.size + pr.r) {
                    e.hp -= pr.dmg;
                    this.addPopup(state, e.x, e.y - 18, `-${pr.dmg} ACID`, "Armor Melted", "#a3e635");
                    pr.life = 0;
                    break;
                }
            }
            if (pr.life <= 0) state.projectiles.splice(i, 1);
        }

        // 3. Update Distinct Bugs, Elemental Auras & Strict Armor-Delta Combat
        for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            if (e.biteCooldown > 0) e.biteCooldown -= dt;

            const dx = p.x - e.x;
            const dy = p.y - e.y;
            const dist = Math.hypot(dx, dy);

            e.aiTimer -= dt;
            if (dist < 290 && (e.behavior === "aggressive" || e.isBoss)) {
                e.angle = Math.atan2(dy, dx);
            } else if (dist < 210 && e.behavior === "timid") {
                e.angle = Math.atan2(-dy, -dx);
            } else if (e.aiTimer <= 0) {
                e.angle += (Math.random() - 0.5) * 2.2;
                e.aiTimer = 1.2 + Math.random() * 1.4;
            }

            const nextEX = e.x + Math.cos(e.angle) * e.speed * dt;
            const nextEY = e.y + Math.sin(e.angle) * e.speed * dt;
            const ec = Math.floor(nextEX / state.tileSize);
            const er = Math.floor(nextEY / state.tileSize);

            if (state.grid[er] && state.grid[er][ec] === 0) {
                e.x = nextEX;
                e.y = nextEY;
            } else if (state.grid[er] && state.grid[er][ec] === 1 && (e.isBoss || (e.behavior === "aggressive" && dist < 240))) {
                state.grid[er][ec] = 0;
                e.x = nextEX;
                e.y = nextEY;
            } else {
                e.angle += Math.PI * 0.65;
            }

            if (e.aura && dist < e.size * 1.85 && p.dashTimer <= 0 && p.morphologyId !== "magma") {
                p.hp -= (e.dmg * 0.35) * dt;
            }

            // Head-to-Bug Combat with High-Level Carapace Deflection!
            if (dist < p.baseRadius + e.size) {
                const lvDiff = e.level - p.level;
                const reqPowerTier = Math.ceil(e.level * 0.45);
                const isUndergeared = lvDiff >= 2 && (p.combatPowerTier || 1) < reqPowerTier;

                if (p.biteTimer <= 0 || p.dashTimer > 0) {
                    let dmg = p.biteDmg;
                    let wasDeflected = false;

                    if (isUndergeared && p.dashTimer <= 0) {
                        // 78% of your bite is deflected by higher-level monster carapace!
                        dmg = Math.max(2, Math.round(dmg * 0.22));
                        wasDeflected = true;
                    } else {
                        if (p.dashTimer > 0) dmg = Math.round(dmg * 1.55);
                        if (p.buffTimer > 0 && (p.buffType === "crit" || p.buffType === "sight" || p.buffType === "overdrive")) {
                            dmg = Math.round(dmg * 1.45);
                        }
                    }

                    e.hp -= dmg;
                    p.biteTimer = p.dashTimer > 0 ? 0.2 : 0.44;

                    if (p.morphologyId === "abyssal") {
                        p.hp = Math.min(p.maxHp, p.hp + Math.round(dmg * 0.20));
                    }

                    if (wasDeflected) {
                        this.addPopup(
                            state,
                            e.x,
                            e.y - e.size - 12,
                            `🛡️ -${dmg} CARAPACE DEFLECT!`,
                            `Lv.${e.level} Shell Too Hard! Spend DNA [E]`,
                            "#94a3b8"
                        );
                    } else {
                        this.addPopup(state, e.x, e.y - e.size - 10, `-${dmg}`, p.dashTimer > 0 ? "TECTONIC CRUSH!" : null, "#fbbf24");
                    }
                    if (window.GameAudio) window.GameAudio.playSFX("hit");
                }

                // Enemy Bite (High-level predators deal crushing bonus damage & knock you back!)
                if (e.biteCooldown <= 0 && p.dashTimer <= 0) {
                    let incoming = e.dmg * (1 - (p.armorReduction || 0));
                    if (lvDiff > 0) {
                        incoming *= (1 + lvDiff * 0.45);
                    }
                    if (p.buffTimer > 0 && p.buffType === "armor") {
                        incoming *= 0.55;
                    }
                    incoming = Math.round(incoming);
                    p.hp -= incoming;
                    e.biteCooldown = 0.72;

                    if (lvDiff >= 1) {
                        p.x += Math.cos(e.angle) * 28;
                        p.y += Math.sin(e.angle) * 28;
                    }
                    this.addPopup(
                        state,
                        p.x,
                        p.y - 24,
                        `-${incoming} HP!`,
                        lvDiff >= 2 ? `⚠️ Lv.${e.level} PREDATOR CRUSH!` : `${e.name} Bite`,
                        "#f87171"
                    );
                }
            }

            // Enemy Defeated -> Grant DNA Bounty & Count Stage Kills
            if (e.hp <= 0) {
                state.stageKills++;
                const dnaBounty = Math.round((e.dna || 18) * (p.dnaHarvestMult || 1));
                p.dna += dnaBounty;
                this.grantXP(state, e.xp);
                p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.16));
                state.score += e.xp * 10;

                this.addPopup(state, e.x, e.y, `+${dnaBounty} 🧬 DNA!`, `Hunted ${e.name}`, "#34d399");

                for (let k = 0; k < 14; k++) {
                    state.particles.push({
                        x: e.x,
                        y: e.y,
                        vx: (Math.random() - 0.5) * 180,
                        vy: (Math.random() - 0.5) * 180,
                        r: 4 + Math.random() * 4,
                        color: e.color,
                        life: 0.5,
                        maxLife: 0.5
                    });
                }

                const wasBoss = e.isBoss;
                state.enemies.splice(i, 1);

                if (wasBoss && window.GameMain && window.GameMain.triggerStageCompleteCutscene) {
                    window.GameMain.triggerStageCompleteCutscene();
                    return;
                }
            }
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.life -= dt;
            if (pt.life <= 0) state.particles.splice(i, 1);
        }

        for (let i = state.popups.length - 1; i >= 0; i--) {
            const pop = state.popups[i];
            pop.y -= 28 * dt;
            pop.life -= dt;
            if (pop.life <= 0) state.popups.splice(i, 1);
        }

        this.maintainWorldSpawns(state);
    },

    grantXP(state, amount) {
        const p = state.player;
        state.stageXP += amount;
        state.score += amount * 4;
        p.xp += amount;

        while (p.xp >= p.xpToNext) {
            p.xp -= p.xpToNext;
            p.level += 1;
            p.xpToNext = Math.round(75 * Math.pow(1.24, p.level - 1));

            if (p.segments.length < 14) {
                const tail = p.segments[p.segments.length - 1];
                p.segments.push({ x: tail.x, y: tail.y });
                p.segmentOrgans.push("none");
            }

            this.recalcPlayerStats(p);
            p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.20));

            this.addPopup(
                state,
                p.x,
                p.y - 38,
                `⭐ LEVEL ${p.level}! (+1 Segment Slot)`,
                "Press [E] to Spend 🧬 DNA on Morphologies & Organs!",
                "#fbbf24"
            );
            if (window.GameAudio) window.GameAudio.playSFX("evolve");
        }
    },

    addPopup(state, x, y, text, subText = null, color = "#4ade80") {
        if (state.popups.length > 22) state.popups.shift();
        state.popups.push({ x, y, text, subText, color, life: 1.3, maxLife: 1.3 });
    }
};