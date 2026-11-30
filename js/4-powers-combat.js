// ============================================================================
// SPORELING v5.5: REAL BOSS ATTACK PHASES, NO STUN-LOCK & BALANCED XP CURVE
// File: js/4-powers-combat.js — PART 1 OF 2 (PASTE THIS FIRST)
// ============================================================================

window.GameCombat = {
    nextEntityId: 1,
    bossReminderTimer: 0,

    // ------------------------------------------------------------------------
    // 1. INITIALIZE STAGE BIOME GRID, LAVA POOLS & BURIED GOLDEN AMBER CHESTS
    // ------------------------------------------------------------------------
    initStageWorld(state, stageIndex) {
        const stages = window.GameData.STAGES;
        const idx = Math.max(0, Math.min(stages.length - 1, stageIndex));
        const cfg = stages[idx];

        cfg.targetXP = cfg.xpPerLevelBase * 5;

        state.stageIndex = idx;
        state.stageXP = 0;
        state.stageKills = 0;
        state.stageEliteKills = 0;
        state.comboCount = 0;
        state.comboTimer = 0;
        state.gridCols = cfg.gridCols;
        state.gridRows = cfg.gridRows;
        state.tileSize = cfg.tileSize;
        state.grid = [];
        state.foods = [];
        state.enemies = [];
        state.projectiles = [];
        state.particles = [];
        state.popups = [];
        state.slashEffects = [];
        state.bossSpawned = false;

        // Enforce strict stage morphology cap (removes any leaked higher-stage morphology!)
        const maxTier = this.getStageMaxTier(idx);
        const curMorph = window.GameData.MORPHOLOGIES.find(m => m.id === state.player.morphologyId);
        if (curMorph && curMorph.tier > maxTier) {
            state.player.morphologyId = "segmented";
        }
        this.recalcPlayerStats(state.player, idx);

        state.player.xp = 0;
        state.player.xpToNext = this.getXpRequiredForLevel(state.player.level, cfg);

        const rows = cfg.gridRows;
        const cols = cfg.gridCols;
        const centerR = Math.floor(rows / 2);
        const centerC = Math.floor(cols / 2);

        for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
                const distFromEdge = Math.min(r, c, rows - 1 - r, cols - 1 - c);
                const distFromCenter = Math.hypot(r - centerR, c - centerC);

                if (distFromEdge <= 1) {
                    row.push(3);
                } else if (idx === 0 && distFromCenter > (cols * 0.46)) {
                    row.push(3);
                } else if (idx === 0 && distFromCenter >= 3.5 && distFromCenter <= 6.2 && ((r + c) % 2 === 0)) {
                    row.push(2);
                } else if (Math.random() < (0.06 + idx * 0.025)) {
                    row.push(2);
                } else {
                    row.push(1);
                }
            }
            state.grid.push(row);
        }

        const startR = idx === 0 ? Math.floor(rows * 0.22) : centerR;
        const startC = centerC;
        this.carveCircle(state, startC, startR, 3, true);

        for (let p = 0; p < 13; p++) {
            const pr = 4 + Math.floor(Math.random() * (rows - 8));
            const pc = 4 + Math.floor(Math.random() * (cols - 8));
            if (state.grid[pr][pc] === 3) continue;

            this.carveCircle(state, pc, pr, 2, false);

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

            if (cfg.hazardType !== "none" && Math.hypot(pr - startR, pc - startC) > 7) {
                for (let hr = pr - 1; hr <= pr + 1; hr++) {
                    for (let hc = pc - 1; hc <= pc + 1; hc++) {
                        if (state.grid[hr] && state.grid[hr][hc] === 0 && Math.random() < 0.55) {
                            state.grid[hr][hc] = 4;
                        }
                    }
                }
            }
        }

        // Bury 3 Golden Amber Treasure Fossil Blocks (cell === 5)
        let amberPlaced = 0;
        for (let attempt = 0; attempt < 60 && amberPlaced < 3; attempt++) {
            const ar = 4 + Math.floor(Math.random() * (rows - 8));
            const ac = 4 + Math.floor(Math.random() * (cols - 8));
            if (state.grid[ar][ac] === 1 && Math.hypot(ar - startR, ac - startC) > 8) {
                state.grid[ar][ac] = 5;
                amberPlaced++;
            }
        }

        const startX = (startC + 0.5) * cfg.tileSize;
        const startY = (startR + 0.5) * cfg.tileSize;
        state.player.x = startX;
        state.player.y = startY;
        state.player.invulnTimer = 1.2;
        for (let i = 0; i < state.player.segments.length; i++) {
            state.player.segments[i].x = startX - i * 16;
            state.player.segments[i].y = startY;
        }
        state.camera.x = startX;
        state.camera.y = startY;

        this.maintainWorldSpawns(state);

        if (idx > 0 && state.player.level < cfg.minMobLevel) {
            this.addPopup(
                state,
                startX,
                startY - 40,
                `⚠️ STRATUM MOBS START AT LV.${cfg.minMobLevel}!`,
                `Eat ${cfg.nutrientName} & ${cfg.specialClusterName} to reach Lv.${cfg.minMobLevel}!`,
                "#fbbf24"
            );
        }
    },

    // Deliberate RPG XP curve (requires hunting 4-6 equal-level monsters per level!)
    getXpRequiredForLevel(level, cfg) {
        const stageStartLv = Math.max(1, cfg.minMobLevel - 2);
        const stepInStage = Math.max(0, level - stageStartLv);
        return Math.round(cfg.xpPerLevelBase * 1.85 * (1 + stepInStage * 0.32));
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
    // 2. BALANCED 3-TIER MOB SPAWNER & BOSS AWAKENING GATE
    // ------------------------------------------------------------------------
    maintainWorldSpawns(state) {
        const cfg = window.GameData.STAGES[state.stageIndex];
        const ts = state.tileSize;

        while (state.foods.length < 48) {
            const r = 3 + Math.floor(Math.random() * (state.gridRows - 6));
            const c = 3 + Math.floor(Math.random() * (state.gridCols - 6));
            if (state.grid[r][c] === 3 || state.grid[r][c] === 4) continue;

            const isSpecial = state.foods.filter(f => f.isSpecialCluster).length < 7 && Math.random() < 0.25;
            if (isSpecial) state.grid[r][c] = 0;

            state.foods.push({
                x: (c + 0.5) * ts + (Math.random() - 0.5) * 16,
                y: (r + 0.5) * ts + (Math.random() - 0.5) * 16,
                r: isSpecial ? 13 : 7,
                xp: isSpecial ? Math.round(cfg.xpPerLevelBase * 0.24) : Math.round(cfg.xpPerLevelBase * 0.08),
                dna: isSpecial ? (5 + state.stageIndex * 2) : 1,
                heal: isSpecial ? 20 : 4,
                isSpecialCluster: isSpecial,
                color: isSpecial ? cfg.specialClusterColor : "#eab308",
                phase: Math.random() * Math.PI * 2
            });
        }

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

            const nonBoss = state.enemies.filter(e => !e.isBoss);
            const tpl = templates[nonBoss.length % templates.length];
            const lv = tpl.minLv + Math.floor(Math.random() * (tpl.maxLv - tpl.minLv + 1));

            state.enemies.push({
                idNum: this.nextEntityId++,
                name: tpl.name,
                bodyType: tpl.bodyType,
                level: lv,
                isElite: !!tpl.isElite,
                x: ex,
                y: ey,
                angle: Math.random() * Math.PI * 2,
                hp: Math.round(tpl.hp * 1.25),
                maxHp: Math.round(tpl.hp * 1.25),
                dmg: tpl.dmg,
                speed: tpl.speed,
                size: tpl.size,
                xp: tpl.xp,
                dna: Math.max(4, Math.round(tpl.dna * 0.55)),
                color: tpl.color,
                accent: tpl.accent,
                behavior: tpl.behavior,
                aura: tpl.aura,
                isBoss: false,
                aiTimer: 0,
                biteCooldown: 0,
                stunTimer: 0,
                shootTimer: 1.5 + Math.random() * 2.0,
                chargeTimer: 0,
                chargeActive: 0
            });
        }

        if (!state.bossSpawned) {
            const p = state.player;
            const lvReady = p.level >= cfg.levelCap;
            const killsReady = state.stageKills >= cfg.reqKills;
            const eliteReady = (state.stageEliteKills || 0) >= (cfg.reqEliteKills || 2);
            const dnaUpgradesReady = p.upgradeCount >= cfg.reqUpgrades;

            if (lvReady && killsReady && eliteReady && dnaUpgradesReady) {
                this.spawnStageBoss(state);
            } else if (lvReady && this.bossReminderTimer <= 0) {
                this.bossReminderTimer = 6.0;
                if (!dnaUpgradesReady) {
                    this.addPopup(state, p.x, p.y - 42, `🧬 PRESS [E] TO EVOLVE! (${p.upgradeCount}/${cfg.reqUpgrades} Upgrades)`, "Equip DNA Upgrades to Awaken the Stage Boss!", "#fbbf24");
                } else if (!eliteReady || !killsReady) {
                    this.addPopup(state, p.x, p.y - 42, `🎯 HUNT STAGE PREDATORS!`, `Kills: ${state.stageKills}/${cfg.reqKills} • Elite Kills: ${state.stageEliteKills || 0}/${cfg.reqEliteKills || 2}`, "#fbbf24");
                }
            }
        }
    },

    spawnStageBoss(state) {
        const cfg = window.GameData.STAGES[state.stageIndex];
        const bossTpl = window.GameData.BOSSES.find(b => b.stage === cfg.id) || window.GameData.BOSSES[0];
        state.bossSpawned = true;

        const r = Math.floor(state.gridRows * 0.72);
        const c = Math.floor(state.gridCols * 0.5);
        this.carveCircle(state, c, r, 5, true);

        const bx = (c + 0.5) * state.tileSize;
        const by = (r + 0.5) * state.tileSize;

        state.enemies.push({
            idNum: this.nextEntityId++,
            name: bossTpl.name,
            bodyType: bossTpl.bodyType,
            level: bossTpl.level,
            isElite: true,
            x: bx,
            y: by,
            angle: 0,
            hp: Math.round(bossTpl.hp * 1.65),
            maxHp: Math.round(bossTpl.hp * 1.65),
            dmg: Math.round(bossTpl.dmg * 1.25),
            speed: bossTpl.speed,
            size: bossTpl.size,
            xp: bossTpl.xp,
            dna: 45 + state.stageIndex * 25,
            color: bossTpl.color,
            accent: bossTpl.accent,
            behavior: "aggressive",
            aura: bossTpl.aura,
            isBoss: true,
            enraged: false,
            aiTimer: 0,
            biteCooldown: 0,
            stunTimer: 0,
            shootTimer: 2.2,
            chargeTimer: 3.8,
            chargeActive: 0
        });

        this.addPopup(state, state.player.x, state.player.y - 48, `⚠️ ${bossTpl.name} (Lv.${bossTpl.level}) AWAKENED!`, "Beware Boss Projectile Rings & Charge Attacks!", "#f43f5e");
        if (window.GameAudio) window.GameAudio.playSFX("boss");
    },

    // ------------------------------------------------------------------------
    // 3. STAGE-CAPPED PLAYER STATS (2 MORPHOLOGY TIERS PER STAGE)
    // ------------------------------------------------------------------------
    getStageMaxTier(stageIndex) {
        return Math.min(10, (stageIndex + 1) * 2);
    },

    recalcPlayerStats(p, stageIndex = 0) {
        const maxStageTier = this.getStageMaxTier(stageIndex);
        let morph = window.GameData.MORPHOLOGIES.find(m => m.id === p.morphologyId) || window.GameData.MORPHOLOGIES[0];
        if (morph.tier > maxStageTier) {
            morph = window.GameData.MORPHOLOGIES[0];
            p.morphologyId = morph.id;
        }
        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];

        let organHp = 0;
        let organDmgMult = 1.0;
        let organSpeedMult = 1.0;
        let organRegen = 1.2;
        let organArmorRed = 0;
        let equippedOrgans = 0;
        let spikeOrgans = 0;

        for (let i = 1; i < p.segmentOrgans.length; i++) {
            const org = p.segmentOrgans[i];
            if (org && org !== "none") equippedOrgans++;
            if (org === "spikes") { organDmgMult += 0.14; spikeOrgans++; }
            if (org === "chitin") { organHp += 35; organArmorRed += 0.06; }
            if (org === "cilia") organSpeedMult += 0.08;
            if (org === "gland") organRegen += 2.5;
        }

        const validUnlocked = (p.unlockedMorphologies || ["segmented"]).filter(id => {
            const mObj = window.GameData.MORPHOLOGIES.find(x => x.id === id);
            return mObj && mObj.tier <= maxStageTier;
        });
        p.upgradeCount = equippedOrgans + Math.max(0, validUnlocked.length - 1);

        const rawTier = morph.tier + Math.floor(equippedOrgans / 3) + (spikeOrgans >= 2 ? 1 : 0);
        p.combatPowerTier = Math.min(maxStageTier, rawTier);

        const newMaxHp = Math.round((105 + organHp + (p.level - 1) * 16) * morph.hpMult);
        if (p.maxHp && newMaxHp > p.maxHp) {
            p.hp += (newMaxHp - p.maxHp);
        }
        p.maxHp = newMaxHp;
        p.hp = Math.min(p.maxHp, p.hp || p.maxHp);

        p.biteDmg = Math.round((16 + (p.level - 1) * 4) * morph.dmgMult * mouth.dmgMult * organDmgMult);
        p.moveSpeed = 162 * morph.speedMult * mouth.speedMult * organSpeedMult;
        p.drillPower = morph.drillMult + equippedOrgans * 0.25;
        p.hpRegen = organRegen;
        p.armorReduction = Math.min(0.55, organArmorRed);
        p.baseRadius = Math.min(28, 15 + Math.floor(p.level * 0.35) + Math.floor(morph.tier * 0.5));
    },// ------------------------------------------------------------------------
    // 4. DIRECT VECTOR WASD MOVEMENT, AMBER TREASURE BLOCKS & COMBO TIMER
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
        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

        if (state.comboTimer > 0) {
            state.comboTimer = Math.max(0, state.comboTimer - dt);
            if (state.comboTimer <= 0) state.comboCount = 0;
        }

        if (p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + p.hpRegen * dt);
        }

        let dirX = 0;
        let dirY = 0;
        if (input.keys.w || input.keys.KeyW || input.keys.ArrowUp) dirY -= 1;
        if (input.keys.s || input.keys.KeyS || input.keys.ArrowDown) dirY += 1;
        if (input.keys.a || input.keys.KeyA || input.keys.ArrowLeft) dirX -= 1;
        if (input.keys.d || input.keys.KeyD || input.keys.ArrowRight) dirX += 1;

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
            p.angle = Math.atan2(dirY, dirX);

            let speed = p.moveSpeed;
            if (p.buffTimer > 0 && (p.buffType === "speed" || p.buffType === "overdrive")) speed *= 1.35;
            if (p.dashTimer > 0) speed *= 2.25;

            const stepX = dirX * speed * dt;
            const stepY = dirY * speed * dt;

            if (this.tryMoveToTile(state, p.x + stepX, p.y, cfg)) {
                p.x += stepX;
            }
            if (this.tryMoveToTile(state, p.x, p.y + stepY, cfg)) {
                p.y += stepY;
            }
        }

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

        state.camera.x += (p.x - state.camera.x) * Math.min(1, dt * 10);
        state.camera.y += (p.y - state.camera.y) * Math.min(1, dt * 10);

        const lvProgress = Math.min(1, Math.max(0, (p.level - Math.max(1, cfg.minMobLevel - 2)) / 5));
        const nextStage = window.GameData.STAGES[state.stageIndex + 1];
        const maxDepth = nextStage ? nextStage.baseDepthMeters : 6000;
        state.currentDepthMeters = Math.round(cfg.baseDepthMeters + (maxDepth - cfg.baseDepthMeters) * lvProgress);
    },

    tryMoveToTile(state, targetX, targetY, cfg) {
        const p = state.player;
        const ts = state.tileSize;
        const c = Math.floor(targetX / ts);
        const r = Math.floor(targetY / ts);
        if (r < 0 || r >= state.gridRows || c < 0 || c >= state.gridCols) return false;

        const cell = state.grid[r][c];
        if (cell === 3) return false;

        if (cell === 5) {
            state.grid[r][c] = 0;
            const tx = (c + 0.5) * ts;
            const ty = (r + 0.5) * ts;
            const bonusDna = 14 + state.stageIndex * 5;
            const bonusXp = Math.round(cfg.xpPerLevelBase * 0.35);
            p.dna += bonusDna;
            this.grantXP(state, bonusXp);
            p.buffTimer = 8.0;
            p.buffName = "Golden Amber Frenzy (+35% Speed & Bite)";
            p.buffType = "overdrive";
            if (state.camera) state.camera.shake = 10;

            for (let i = 0; i < 14; i++) {
                state.particles.push({
                    x: tx,
                    y: ty,
                    vx: (Math.random() - 0.5) * 210,
                    vy: (Math.random() - 0.5) * 210,
                    r: 4 + Math.random() * 4,
                    color: "#fbbf24",
                    life: 0.55,
                    maxLife: 0.55
                });
            }
            this.addPopup(state, tx, ty - 18, `🎁 GOLDEN AMBER FOSSIL! (+${bonusDna} 🧬 DNA)`, `⚡ 8s Golden Frenzy Activated!`, "#fbbf24");
            if (window.GameAudio) window.GameAudio.playSFX("evolve");
            return true;
        }

        if (cell === 2) {
            const reqDrill = 1.35 + state.stageIndex * 0.35;
            const canBreakHard = p.dashTimer > 0 || (p.buffTimer > 0 && p.buffType === "crit") || p.drillPower >= reqDrill;
            if (canBreakHard) {
                this.digTile(state, r, c, cfg, true);
                return true;
            }
            if (Math.random() < 0.08) {
                this.addPopup(state, targetX, targetY - 15, "HARD CORE!", "Press SPACE (Dash) or Upgrade Drill [E]", "#fbbf24");
            }
            return false;
        }

        if (cell === 1) {
            this.digTile(state, r, c, cfg, false);
            return true;
        }

        if (cell === 4 && p.dashTimer <= 0 && p.invulnTimer <= 0) {
            const isLavaImmune = p.morphologyId === "magma" || p.morphologyId === "starlight" || (p.buffTimer > 0 && p.buffType === "overdrive");
            if (!isLavaImmune && (!p.hazardTimer || p.hazardTimer <= 0)) {
                const burnDmg = 16 + state.stageIndex * 8;
                p.hp -= burnDmg;
                p.hazardTimer = 0.75;
                p.invulnTimer = 0.5;
                this.addPopup(state, p.x, p.y - 26, `🔥 -${burnDmg} HAZARD BURN!`, "Avoid Pools or Evolve Magma Wyrm [E]", "#ef4444");
            }
        }
        return true;
    },

    digTile(state, r, c, cfg, isHard) {
        state.grid[r][c] = 0;
        const tx = (c + 0.5) * state.tileSize;
        const ty = (r + 0.5) * state.tileSize;

        for (let i = 0; i < 4; i++) {
            state.particles.push({
                x: tx,
                y: ty,
                vx: (Math.random() - 0.5) * 110,
                vy: (Math.random() - 0.5) * 110,
                r: 3 + Math.random() * 3,
                color: isHard ? cfg.tileHard : cfg.tilePrimary,
                life: 0.30,
                maxLife: 0.30
            });
        }

        if (isHard) {
            state.player.dna += 2;
            this.grantXP(state, 3);
            this.addPopup(state, tx, ty - 12, "+2 🧬 DNA", "Core Mineral Crushed", "#34d399");
        }
        if (window.GameAudio && Math.random() < 0.25) window.GameAudio.playSFX("eat");
    },

    triggerActiveSkill(state) {
        const p = state.player;
        if (p.skillCooldown > 0) return;

        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];
        const cdMult = p.morphologyId === "hornet" ? 0.65 : 1.0;
        p.skillCooldown = mouth.cooldown * cdMult;

        if (mouth.id === "crusher") {
            p.dashTimer = 0.85;
            p.invulnTimer = 0.90;
            if (state.camera) state.camera.shake = 7;
            this.addPopup(state, p.x, p.y - 25, "🔥 TECTONIC DASH!", "Invulnerable Armor-Piercing Drill", "#fbbf24");
            if (window.GameAudio) window.GameAudio.playSFX("dash");
        } else if (mouth.id === "spitter") {
            for (let i = -1; i <= 1; i++) {
                const a = p.angle + i * 0.22;
                state.projectiles.push({
                    x: p.x + Math.cos(a) * p.baseRadius,
                    y: p.y + Math.sin(a) * p.baseRadius,
                    vx: Math.cos(a) * 400,
                    vy: Math.sin(a) * 400,
                    r: 9,
                    dmg: Math.round(p.biteDmg * 1.35),
                    color: "#a3e635",
                    fromEnemy: false,
                    life: 1.3
                });
            }
            if (window.GameAudio) window.GameAudio.playSFX("spit");
        } else if (mouth.id === "leech") {
            const range = 220;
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
                    const dmg = (e.level > p.level) ? Math.max(4, Math.round(p.biteDmg * 0.35)) : Math.round(p.biteDmg * 1.65);
                    e.hp -= dmg;
                    const heal = Math.round(p.maxHp * 0.22);
                    p.hp = Math.min(p.maxHp, p.hp + heal);
                    this.addPopup(state, e.x, e.y - 20, `-${dmg} HARPOON!`, `+${heal} HP Leeched`, "#fb7185");
                }
            }
            if (window.GameAudio) window.GameAudio.playSFX("hit");
        }
    },

    // ------------------------------------------------------------------------
    // 5. REAL BOSS ATTACK PHASES, ZERO STUN-LOCK & LEVEL-GATED COMBAT
    // ------------------------------------------------------------------------
    updateCombatAndEntities(state, dt) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];

        if (state.harpoon && state.harpoon.active) {
            state.harpoon.timer -= dt;
            if (state.harpoon.timer <= 0) state.harpoon.active = false;
        }

        if (!state.slashEffects) state.slashEffects = [];
        for (let i = state.slashEffects.length - 1; i >= 0; i--) {
            state.slashEffects[i].life -= dt;
            if (state.slashEffects[i].life <= 0) state.slashEffects.splice(i, 1);
        }

        // 1. Eat Nutrients & Glowing Clusters (BOTH diminish once you reach minMobLevel so you MUST hunt mobs!)
        for (let i = state.foods.length - 1; i >= 0; i--) {
            const f = state.foods[i];
            if (Math.hypot(f.x - p.x, f.y - p.y) < p.baseRadius + f.r + 10) {
                const outleveled = p.level >= cfg.minMobLevel;
                const xpGain = outleveled ? Math.max(1, Math.round(f.xp * 0.20)) : f.xp;
                const dnaGain = outleveled ? (f.isSpecialCluster ? 3 : 1) : (f.dna || 1);

                p.dna += dnaGain;
                p.hp = Math.min(p.maxHp, p.hp + f.heal);
                this.grantXP(state, xpGain);

                if (f.isSpecialCluster) {
                    p.buffTimer = p.morphologyId === "glowing" ? 15.0 : 10.0;
                    p.buffName = cfg.buffName;
                    p.buffType = cfg.buffType;
                    this.addPopup(state, f.x, f.y - 16, `+${dnaGain} 🧬 DNA (+${xpGain} XP)`, `BUFF: ${cfg.buffName}`, cfg.specialClusterColor);
                    if (window.GameAudio) window.GameAudio.playSFX("evolve");
                } else {
                    this.addPopup(
                        state,
                        f.x,
                        f.y - 12,
                        `+${dnaGain} 🧬 DNA (+${xpGain} XP)`,
                        outleveled ? "⬇️ Low-Yield Pellet (Hunt Mobs!)" : `${cfg.nutrientName}`,
                        outleveled ? "#94a3b8" : "#4ade80"
                    );
                    if (window.GameAudio) window.GameAudio.playSFX("eat");
                }
                state.foods.splice(i, 1);
            }
        }

        // 2. Player Acid Projectiles AND Enemy/Boss Venom/Magma Projectiles!
        for (let i = state.projectiles.length - 1; i >= 0; i--) {
            const pr = state.projectiles[i];
            pr.x += pr.vx * dt;
            pr.y += pr.vy * dt;
            pr.life -= dt;

            const tc = Math.floor(pr.x / state.tileSize);
            const tr = Math.floor(pr.y / state.tileSize);
            if (state.grid[tr] && state.grid[tr][tc] === 3) {
                pr.life = 0;
                continue;
            }
            if (!pr.fromEnemy && state.grid[tr] && (state.grid[tr][tc] === 1 || state.grid[tr][tc] === 2)) {
                state.grid[tr][tc] = 0;
                pr.life = 0;
                continue;
            }

            if (pr.fromEnemy) {
                // Boss / Elite Projectile hitting Player!
                if (p.dashTimer <= 0 && p.invulnTimer <= 0 && Math.hypot(p.x - pr.x, p.y - pr.y) < p.baseRadius + pr.r) {
                    const hitDmg = Math.max(4, Math.round(pr.dmg * (1 - (p.armorReduction || 0))));
                    p.hp -= hitDmg;
                    p.invulnTimer = 0.55;
                    if (state.camera) state.camera.shake = 6;
                    this.addPopup(state, p.x, p.y - 24, `💥 -${hitDmg} VENOM SHOT!`, "Sidestep Enemy Projectiles!", "#f43f5e");
                    if (window.GameAudio) window.GameAudio.playSFX("hit");
                    pr.life = 0;
                }
            } else {
                // Player Projectile hitting Enemy
                for (let j = 0; j < state.enemies.length; j++) {
                    const e = state.enemies[j];
                    if (Math.hypot(e.x - pr.x, e.y - pr.y) < e.size + pr.r) {
                        const acidDmg = (e.level > p.level) ? Math.max(3, Math.round(pr.dmg * 0.20)) : pr.dmg;
                        e.hp -= acidDmg;
                        this.addPopup(state, e.x, e.y - 18, `-${acidDmg} ACID`, e.level > p.level ? `🛡️ Need Lv.${e.level}!` : "Armor Melted", "#a3e635");
                        pr.life = 0;
                        break;
                    }
                }
            }
            if (pr.life <= 0) state.projectiles.splice(i, 1);
        }

        const jawX = p.x + Math.cos(p.angle) * (p.baseRadius + 20);
        const jawY = p.y + Math.sin(p.angle) * (p.baseRadius + 20);
        const jawReach = p.baseRadius + 22;

        // 3. Enemies AI, Boss 3-Phase Attacks & Zero-Stun-Lock Combat
        for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            if (e.biteCooldown > 0) e.biteCooldown -= dt;
            if (e.stunTimer > 0) e.stunTimer -= dt;
            if (e.chargeActive > 0) e.chargeActive -= dt;

            const dx = p.x - e.x;
            const dy = p.y - e.y;
            const distToBody = Math.hypot(dx, dy);

            // BOSS & ELITE SPECIAL ATTACKS (Projectile Rings, Telegraphed Charges & Enrage!)
            if (e.isBoss) {
                if (!e.enraged && e.hp < e.maxHp * 0.45) {
                    e.enraged = true;
                    e.speed = Math.round(e.speed * 1.28);
                    if (state.camera) state.camera.shake = 12;
                    this.addPopup(state, e.x, e.y - e.size - 20, `🔥 ${e.name} ENRAGED!`, "Speed & Projectile Volleys Increased!", "#f43f5e");
                    if (window.GameAudio) window.GameAudio.playSFX("boss");
                }

                // Boss 8-Way (or 12-Way Enraged) Projectile Ring Volley
                e.shootTimer = (e.shootTimer || 2.5) - dt;
                if (e.shootTimer <= 0 && distToBody < 520) {
                    e.shootTimer = e.enraged ? 2.1 : 3.1;
                    const count = e.enraged ? 12 : 8;
                    for (let k = 0; k < count; k++) {
                        const a = (Math.PI * 2 * k) / count + (e.enraged ? e.angle : 0);
                        state.projectiles.push({
                            x: e.x + Math.cos(a) * (e.size * 0.8),
                            y: e.y + Math.sin(a) * (e.size * 0.8),
                            vx: Math.cos(a) * 235,
                            vy: Math.sin(a) * 235,
                            r: 9,
                            dmg: Math.round(e.dmg * 0.75),
                            color: "#f43f5e",
                            fromEnemy: true,
                            life: 2.2
                        });
                    }
                    this.addPopup(state, e.x, e.y - e.size - 14, `☄️ BOSS VOLLEY!`, "Dodge the Ring!", "#fda4af");
                    if (window.GameAudio) window.GameAudio.playSFX("spit");
                }

                // Boss Telegraphed High-Speed Charge Lunge
                e.chargeTimer = (e.chargeTimer || 4.0) - dt;
                if (e.chargeTimer <= 0 && distToBody < 450) {
                    e.chargeTimer = e.enraged ? 3.2 : 4.5;
                    e.chargeActive = 0.75;
                    e.angle = Math.atan2(dy, dx);
                    this.addPopup(state, e.x, e.y - e.size - 16, `⚡ BOSS CHARGING!`, "Sidestep Now!", "#fbbf24");
                    if (window.GameAudio) window.GameAudio.playSFX("dash");
                }
            } else if (e.isElite && distToBody < 330) {
                // Elite Predators fire aimed Venom/Acid Shots every 2.8s!
                e.shootTimer = (e.shootTimer || 2.8) - dt;
                if (e.shootTimer <= 0) {
                    e.shootTimer = 2.8;
                    const aimA = Math.atan2(dy, dx);
                    state.projectiles.push({
                        x: e.x + Math.cos(aimA) * e.size,
                        y: e.y + Math.sin(aimA) * e.size,
                        vx: Math.cos(aimA) * 250,
                        vy: Math.sin(aimA) * 250,
                        r: 7,
                        dmg: Math.round(e.dmg * 0.70),
                        color: "#fb7185",
                        fromEnemy: true,
                        life: 1.6
                    });
                }
            }

            if (e.stunTimer <= 0) {
                e.aiTimer -= dt;
                if (e.chargeActive > 0) {
                    // Keep charging along locked angle!
                } else if (distToBody < 300 && (e.behavior === "aggressive" || e.isBoss || e.isElite || e.level >= p.level)) {
                    e.angle = Math.atan2(dy, dx);
                } else if (distToBody < 190 && e.behavior === "timid" && p.level > e.level) {
                    e.angle = Math.atan2(-dy, -dx);
                } else if (e.aiTimer <= 0) {
                    e.angle += (Math.random() - 0.5) * 2.2;
                    e.aiTimer = 1.2 + Math.random() * 1.4;
                }

                const curSpd = e.chargeActive > 0 ? e.speed * 2.3 : e.speed;
                const nextEX = e.x + Math.cos(e.angle) * curSpd * dt;
                const nextEY = e.y + Math.sin(e.angle) * curSpd * dt;
                const ec = Math.floor(nextEX / state.tileSize);
                const er = Math.floor(nextEY / state.tileSize);

                if (state.grid[er] && state.grid[er][ec] === 0) {
                    e.x = nextEX;
                    e.y = nextEY;
                } else if (state.grid[er] && state.grid[er][ec] === 1 && (e.isBoss || e.isElite || (e.behavior === "aggressive" && distToBody < 240))) {
                    state.grid[er][ec] = 0;
                    e.x = nextEX;
                    e.y = nextEY;
                } else {
                    e.angle += Math.PI * 0.65;
                }
            }

            // A. PLAYER FORWARD JAW SLASH ATTACK (ZERO PERMA-STUN ON BOSSES & ELITES!)
            const distToJaws = Math.hypot(e.x - jawX, e.y - jawY);
            if ((distToJaws < jawReach + e.size || (p.dashTimer > 0 && distToBody < p.baseRadius + e.size + 12)) && p.biteTimer <= 0) {
                const enemyHigherLv = e.level > p.level;
                const playerHigherLv = p.level > e.level;

                const enemyToPlayerAngle = Math.atan2(p.y - e.y, p.x - e.x);
                let angleDiff = Math.abs(enemyToPlayerAngle - e.angle);
                while (angleDiff > Math.PI) angleDiff = Math.abs(angleDiff - Math.PI * 2);
                const isFlankHit = angleDiff > 1.15;

                let dmg = p.biteDmg;
                let wasDeflected = false;

                if (enemyHigherLv) {
                    dmg = Math.max(2, Math.round(dmg * (p.dashTimer > 0 ? 0.30 : 0.14)));
                    wasDeflected = true;
                } else {
                    if (playerHigherLv) dmg = Math.round(dmg * 1.25);
                    if (isFlankHit) dmg = Math.round(dmg * 1.45);
                    if (p.dashTimer > 0) dmg = Math.round(dmg * 1.45);
                    if (p.buffTimer > 0 && (p.buffType === "crit" || p.buffType === "sight" || p.buffType === "overdrive")) {
                        dmg = Math.round(dmg * 1.30);
                    }
                }

                e.hp -= dmg;
                // Bosses & Elites CANNOT be stun-locked!
                e.stunTimer = (e.isBoss || e.isElite || wasDeflected) ? 0 : 0.08;
                p.biteTimer = p.dashTimer > 0 ? 0.22 : 0.44;
                if (state.camera) state.camera.shake = isFlankHit ? 6 : 3;

                // Bosses are immune to knockback; Elites only nudge 8px; small grubs knock back 20px
                if (!e.isBoss) {
                    const pushAngle = Math.atan2(e.y - p.y, e.x - p.x);
                    const pushDist = wasDeflected ? 6 : (e.isElite ? 8 : 20);
                    const pushX = e.x + Math.cos(pushAngle) * pushDist;
                    const pushY = e.y + Math.sin(pushAngle) * pushDist;
                    const pc = Math.floor(pushX / state.tileSize);
                    const pr = Math.floor(pushY / state.tileSize);
                    if (state.grid[pr] && state.grid[pr][pc] !== 3) {
                        e.x = pushX;
                        e.y = pushY;
                    }
                }

                state.slashEffects.push({
                    x: jawX,
                    y: jawY,
                    angle: p.angle,
                    r: p.baseRadius + 24,
                    color: wasDeflected ? "#94a3b8" : (isFlankHit ? "#34d399" : "#fbbf24"),
                    life: 0.20,
                    maxLife: 0.20
                });

                if (p.morphologyId === "abyssal" && !wasDeflected) {
                    p.hp = Math.min(p.maxHp, p.hp + Math.round(dmg * 0.15));
                }

                if (wasDeflected) {
                    this.addPopup(state, e.x, e.y - e.size - 12, `🛡️ -${dmg} NEED LV.${e.level}!`, `Too High Level! Hunt Lv.${p.level} Prey First`, "#f87171");
                } else if (isFlankHit) {
                    this.addPopup(state, e.x, e.y - e.size - 12, `💥 -${dmg} FLANK CRIT!`, playerHigherLv ? "Level Dominance + Ambush" : "Rear/Side Ambush", "#34d399");
                } else {
                    this.addPopup(state, e.x, e.y - e.size - 10, `⚔️ -${dmg}`, playerHigherLv ? "Level Dominance (+25%)" : null, "#fbbf24");
                }
                if (window.GameAudio) window.GameAudio.playSFX("hit");
            }

            // B. ENEMY & BOSS BITE ATTACK (Bosses & Elites fight back fiercely!)
            if (distToBody < p.baseRadius * 0.90 + e.size * 0.90 && e.biteCooldown <= 0 && p.dashTimer <= 0 && p.invulnTimer <= 0) {
                const enemyToPlayerAngle = Math.atan2(p.y - e.y, p.x - e.x);
                let angleDiff = Math.abs(enemyToPlayerAngle - e.angle);
                while (angleDiff > Math.PI) angleDiff = Math.abs(angleDiff - Math.PI * 2);

                if (angleDiff < 1.35 || e.isBoss || e.chargeActive > 0) {
                    const lvDiff = e.level - p.level;
                    let incoming = e.dmg * (1 - (p.armorReduction || 0));
                    if (e.chargeActive > 0) incoming *= 1.35;
                    if (lvDiff < 0) {
                        incoming *= 0.60;
                    } else if (lvDiff > 0) {
                        incoming *= (1 + lvDiff * 0.45);
                    }
                    if (p.buffTimer > 0 && p.buffType === "armor") incoming *= 0.55;

                    incoming = Math.max(3, Math.round(incoming));
                    p.hp -= incoming;
                    p.invulnTimer = 0.60;
                    e.biteCooldown = e.isBoss ? 0.75 : 0.90;
                    if (state.camera) state.camera.shake = e.isBoss ? 10 : 6;

                    // Push player back on Boss Charge hit, or recoil normal enemy
                    if (e.isBoss) {
                        const kbX = p.x + Math.cos(e.angle) * 34;
                        const kbY = p.y + Math.sin(e.angle) * 34;
                        const kc = Math.floor(kbX / state.tileSize);
                        const kr = Math.floor(kbY / state.tileSize);
                        if (state.grid[kr] && state.grid[kr][kc] !== 3) {
                            p.x = kbX;
                            p.y = kbY;
                        }
                    } else {
                        const recoilX = e.x - Math.cos(e.angle) * 36;
                        const recoilY = e.y - Math.sin(e.angle) * 36;
                        const rc = Math.floor(recoilX / state.tileSize);
                        const rr = Math.floor(recoilY / state.tileSize);
                        if (state.grid[rr] && state.grid[rr][rc] !== 3) {
                            e.x = recoilX;
                            e.y = recoilY;
                        }
                    }

                    this.addPopup(state, p.x, p.y - 24, `-${incoming} HP!`, e.isBoss ? `👑 ${e.name} CRUSH!` : `${e.name} Bite`, "#f87171");
                }
            }

            // C. Enemy / Boss Defeated
            if (e.hp <= 0) {
                const wasBoss = e.isBoss;
                const lvBelow = p.level - e.level;
                let yieldMult = 1.0;
                let yieldTag = "";
                if (!wasBoss) {
                    if (lvBelow === 1) {
                        yieldMult = 0.70;
                        yieldTag = " (70% Yield)";
                    } else if (lvBelow === 2) {
                        yieldMult = 0.30;
                        yieldTag = " ⬇️ LOW-LV (30%)";
                    } else if (lvBelow >= 3) {
                        yieldMult = 0.10;
                        yieldTag = " ⬇️ TRIVIAL (10%)";
                    }
                }

                if (lvBelow <= 2 || wasBoss) {
                    state.stageKills++;
                    if (e.isElite || wasBoss || e.level >= cfg.levelCap - 1) {
                        state.stageEliteKills = (state.stageEliteKills || 0) + 1;
                    }
                    state.comboCount = Math.min(5, (state.comboCount || 0) + 1);
                    state.comboTimer = 8.0;
                }

                const comboMult = 1 + Math.max(0, (state.comboCount || 1) - 1) * 0.20;
                const finalXp = Math.max(2, Math.round(e.xp * yieldMult));
                const finalDna = Math.max(1, Math.round((e.dna || 8) * yieldMult * comboMult));

                p.dna += finalDna;
                p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.20));
                state.score += Math.round(finalXp * 10 * comboMult);

                for (let k = 0; k < 14; k++) {
                    state.particles.push({
                        x: e.x,
                        y: e.y,
                        vx: (Math.random() - 0.5) * 190,
                        vy: (Math.random() - 0.5) * 190,
                        r: 4 + Math.random() * 4,
                        color: e.color,
                        life: 0.48,
                        maxLife: 0.48
                    });
                }

                state.enemies.splice(i, 1);

                if (wasBoss) {
                    // BOSS KILL LEVEL BREAKTHROUGH! Advance player to Lv.6 (or next stage level) so it NEVER stays stuck at Lv.5!
                    p.level = cfg.levelCap + 1;
                    p.xp = 0;
                    const tail = p.segments[p.segments.length - 1];
                    if (p.segments.length < 13) {
                        p.segments.push({ x: tail.x, y: tail.y });
                        p.segmentOrgans.push("none");
                    }
                    this.recalcPlayerStats(p, Math.min(4, state.stageIndex + 1));
                    p.hp = p.maxHp;

                    if (window.GameMain && window.GameMain.triggerStageCompleteCutscene) {
                        window.GameMain.triggerStageCompleteCutscene();
                    }
                    return;
                } else {
                    this.grantXP(state, finalXp);
                    const comboTxt = state.comboCount >= 2 ? `🔥 ${state.comboCount}x COMBO! ` : "";
                    this.addPopup(
                        state,
                        e.x,
                        e.y,
                        `${comboTxt}+${finalDna} 🧬 DNA (+${finalXp} XP)`,
                        lvBelow >= 2 ? `${e.name}${yieldTag} — Hunt Lv.${p.level} Mobs!` : `Hunted ${e.name}${yieldTag}`,
                        lvBelow >= 2 ? "#94a3b8" : "#34d399"
                    );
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

    // ------------------------------------------------------------------------
    // 6. STRICT STAGE LEVEL CAP & GRADUAL SEGMENT GROWTH (START WITH S1-S2!)
    // ------------------------------------------------------------------------
    grantXP(state, amount) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];
        state.stageXP += amount;
        state.score += amount * 4;

        if (p.level >= cfg.levelCap) {
            p.level = cfg.levelCap;
            p.xp = p.xpToNext;
            return;
        }

        p.xp += amount;

        while (p.xp >= p.xpToNext && p.level < cfg.levelCap) {
            p.xp -= p.xpToNext;
            p.level += 1;
            p.xpToNext = this.getXpRequiredForLevel(p.level, cfg);

            // Unlock +1 Segment Slot every 2 levels up to the Stage's maxSegments cap!
            const maxSegs = cfg.maxSegments || 5;
            if (p.segments.length < maxSegs && (p.level % 2 === 1 || p.level === cfg.levelCap)) {
                const tail = p.segments[p.segments.length - 1];
                p.segments.push({ x: tail.x, y: tail.y });
                p.segmentOrgans.push("none");
            }

            this.recalcPlayerStats(p, state.stageIndex);
            p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.25));

            const hitCap = p.level >= cfg.levelCap;
            this.addPopup(
                state,
                p.x,
                p.y - 38,
                hitCap ? `👑 MAX STAGE LV.${p.level} REACHED!` : `⭐ LEVEL ${p.level}!`,
                hitCap ? "Finish Hunt Quota & Upgrades [E] to Awaken Boss!" : `Now Strong Enough to Hunt Lv.${p.level} Monsters!`,
                "#fbbf24"
            );
            if (window.GameAudio) window.GameAudio.playSFX("evolve");
        }

        if (p.level >= cfg.levelCap) {
            p.xp = p.xpToNext;
        }
    },

    addPopup(state, x, y, text, subText = null, color = "#4ade80") {
        if (state.popups.length > 22) state.popups.shift();
        state.popups.push({ x, y, text, subText, color, life: 1.35, maxLife: 1.35 });
    }
};