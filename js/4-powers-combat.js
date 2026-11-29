// ============================================================================
// SPORELING v5.0: TILE-DRILLING PHYSICS, RPG COMBAT, BUFFS & ACTIVE SKILLS
// File: js/4-powers-combat.js
// ============================================================================

window.GameCombat = {
    nextEntityId: 1,

    // ------------------------------------------------------------------------
    // 1. INITIALIZE STAGE DESTRUCTIBLE TILE GRID & TUNNEL POCKETS
    // ------------------------------------------------------------------------
    initStageWorld(state, stageIndex) {
        const stages = window.GameData.STAGES;
        const idx = Math.max(0, Math.min(stages.length - 1, stageIndex));
        const cfg = stages[idx];

        state.stageIndex = idx;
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

        // Build base grid: 3 = outer peel/border, 2 = hard core/rock, 1 = soft pulp/soil, 0 = carved tunnel
        for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
                const distFromEdge = Math.min(r, c, rows - 1 - r, cols - 1 - c);
                if (distFromEdge <= 1) {
                    row.push(3); // Outer Red Apple Peel / Bedrock Wall
                } else if (idx === 0 && Math.hypot(r - centerR, c - centerC) > (cols * 0.46)) {
                    // Round apple silhouette in Stage 1!
                    row.push(3);
                } else if (Math.random() < (0.07 + idx * 0.025)) {
                    row.push(2); // Hard Woody Core / Quartz Rock block
                } else {
                    row.push(1); // Destructible Apple Pulp / Striated Soil
                }
            }
            state.grid.push(row);
        }

        // Carve player starting pocket
        const startR = idx === 0 ? Math.floor(rows * 0.28) : centerR;
        const startC = centerC;
        this.carveCircle(state, startC, startR, 3, true);

        // Carve 10 organic subterranean cavern pockets & winding bug tunnels (like Deep Burrow screenshot 3!)
        for (let p = 0; p < 11; p++) {
            let pr = 4 + Math.floor(Math.random() * (rows - 8));
            let pc = 4 + Math.floor(Math.random() * (cols - 8));
            if (state.grid[pr][pc] === 3) continue;

            this.carveCircle(state, pc, pr, 2, false);
            // Carve L-shaped natural tunnel segments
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
        }

        // Position player in starting pocket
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

        // Spawn initial nutrients, glowing mushroom clusters & subterranean bugs
        this.maintainWorldSpawns(state);
    },

    carveCircle(state, centerC, centerR, radiusTiles, forceHard) {
        for (let r = centerR - radiusTiles; r <= centerR + radiusTiles; r++) {
            for (let c = centerC - radiusTiles; c <= centerC + radiusTiles; c++) {
                if (r <= 1 || r >= state.gridRows - 2 || c <= 1 || c >= state.gridCols - 2) continue;
                if (state.grid[r][c] === 3) continue;
                if (!forceHard && state.grid[r][c] === 2) continue;
                if (Math.hypot(r - centerR, c - centerC) <= radiusTiles + 0.3) {
                    state.grid[r][c] = 0;
                }
            }
        }
    },

    // ------------------------------------------------------------------------
    // 2. SPAWN NUTRIENTS, GLOWING CLUSTERS & DISTINCT BUG SPECIES
    // ------------------------------------------------------------------------
    maintainWorldSpawns(state) {
        const cfg = window.GameData.STAGES[state.stageIndex];
        const ts = state.tileSize;

        // 1. Maintain 45 Nutrients + 10 Glowing Buff Clusters (Cyan Mushrooms / Honey Nectar / Quartz)
        while (state.foods.length < 55) {
            const r = 3 + Math.floor(Math.random() * (state.gridRows - 6));
            const c = 3 + Math.floor(Math.random() * (state.gridCols - 6));
            if (state.grid[r][c] === 3) continue;

            const isSpecial = state.foods.filter(f => f.isSpecialCluster).length < 10 && Math.random() < 0.35;
            if (isSpecial) {
                // Carve a small pocket around glowing mushroom clusters
                state.grid[r][c] = 0;
            }
            state.foods.push({
                x: (c + 0.5) * ts + (Math.random() - 0.5) * 16,
                y: (r + 0.5) * ts + (Math.random() - 0.5) * 16,
                r: isSpecial ? 13 : 7,
                xp: isSpecial ? (25 + state.stageIndex * 18) : (6 + state.stageIndex * 4),
                heal: isSpecial ? 22 : 5,
                isSpecialCluster: isSpecial,
                color: isSpecial ? cfg.specialClusterColor : "#eab308",
                phase: Math.random() * Math.PI * 2
            });
        }

        // 2. Maintain 14 Distinct Subterranean Bugs
        const stageTemplates = window.GameData.ENEMIES.filter(e => e.stage === cfg.id);
        const templates = stageTemplates.length ? stageTemplates : window.GameData.ENEMIES;

        while (state.enemies.filter(e => !e.isBoss).length < 14) {
            const r = 3 + Math.floor(Math.random() * (state.gridRows - 6));
            const c = 3 + Math.floor(Math.random() * (state.gridCols - 6));
            if (state.grid[r][c] === 3) continue;

            const ex = (c + 0.5) * ts;
            const ey = (r + 0.5) * ts;
            if (Math.hypot(ex - state.player.x, ey - state.player.y) < 340) continue;

            // Carve a pocket for the bug so it isn't stuck in solid wall
            this.carveCircle(state, c, r, 1, false);

            const tpl = templates[Math.floor(Math.random() * templates.length)];
            const lv = tpl.minLv + Math.floor(Math.random() * (tpl.maxLv - tpl.minLv + 1));
            const lvScale = 1 + (lv - tpl.minLv) * 0.14;

            state.enemies.push({
                idNum: this.nextEntityId++,
                name: tpl.name,
                bodyType: tpl.bodyType,
                level: lv,
                x: ex,
                y: ey,
                vx: 0,
                vy: 0,
                angle: Math.random() * Math.PI * 2,
                hp: Math.round(tpl.hp * lvScale),
                maxHp: Math.round(tpl.hp * lvScale),
                dmg: Math.round(tpl.dmg * lvScale),
                speed: tpl.speed,
                size: tpl.size,
                xp: Math.round(tpl.xp * lvScale),
                color: tpl.color,
                accent: tpl.accent,
                behavior: tpl.behavior,
                aura: tpl.aura,
                isBoss: false,
                aiTimer: 0,
                biteCooldown: 0
            });
        }

        // 3. Spawn Stage Boss once player reaches 65% of Stage XP (or level requirement)
        if (!state.bossSpawned && state.stageXP >= cfg.targetXP * 0.65) {
            this.spawnStageBoss(state);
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
            vx: 0,
            vy: 0,
            angle: 0,
            hp: bossTpl.hp,
            maxHp: bossTpl.hp,
            dmg: bossTpl.dmg,
            speed: bossTpl.speed,
            size: bossTpl.size,
            xp: bossTpl.xp,
            color: bossTpl.color,
            accent: bossTpl.accent,
            behavior: "aggressive",
            aura: bossTpl.aura,
            isBoss: true,
            aiTimer: 0,
            biteCooldown: 0
        });

        this.addPopup(state, state.player.x, state.player.y - 45, `⚠️ ${bossTpl.name} AWAKENED!`, bossTpl.title, "#f43f5e");
        if (window.GameAudio) window.GameAudio.playSFX("boss");
    },

    // ------------------------------------------------------------------------
    // 3. PLAYER STATS RECALCULATION (MORPHOLOGY + LEVEL + SEGMENT ORGANS + BUFFS)
    // ------------------------------------------------------------------------
    recalcPlayerStats(p) {
        const morph = window.GameData.MORPHOLOGIES.find(m => m.id === p.morphologyId) || window.GameData.MORPHOLOGIES[0];
        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];

        let organHp = 0;
        let organDmgMult = 1.0;
        let organSpeedMult = 1.0;
        let organRegen = 1.5;

        for (let i = 0; i < p.segmentOrgans.length; i++) {
            const org = p.segmentOrgans[i];
            if (org === "spikes") organDmgMult += 0.12;
            if (org === "chitin") organHp += 24;
            if (org === "cilia") organSpeedMult += 0.08;
            if (org === "gland") organRegen += 1.8;
        }

        const lvBonus = p.level - 1;
        const newMaxHp = Math.round((100 + lvBonus * 32 + organHp) * morph.hpMult);
        if (p.maxHp && newMaxHp > p.maxHp) {
            p.hp += (newMaxHp - p.maxHp);
        }
        p.maxHp = newMaxHp;
        p.hp = Math.min(p.maxHp, p.hp || p.maxHp);

        p.biteDmg = Math.round((18 + lvBonus * 7) * morph.dmgMult * mouth.dmgMult * organDmgMult);
        p.moveSpeed = (155 + Math.min(60, lvBonus * 3)) * morph.speedMult * mouth.speedMult * organSpeedMult;
        p.drillPower = (1 + lvBonus * 0.35) * morph.drillMult;
        p.hpRegen = organRegen + lvBonus * 0.4;
        p.baseRadius = Math.min(30, 16 + Math.floor(p.level * 0.45));
    },

    // ------------------------------------------------------------------------
    // 4. UPDATE PLAYER MOVEMENT (WASD / ARROWS + TOUCH/MOUSE) & TILE DRILLING
    // ------------------------------------------------------------------------
    updatePlayer(state, input, dt) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];

        // Cooldowns & Buff Timers
        if (p.skillCooldown > 0) p.skillCooldown = Math.max(0, p.skillCooldown - dt);
        if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
        if (p.biteTimer > 0) p.biteTimer = Math.max(0, p.biteTimer - dt);
        if (p.buffTimer > 0) p.buffTimer = Math.max(0, p.buffTimer - dt);

        // Passive HP regeneration
        if (p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + p.hpRegen * dt);
        }

        // Determine Desired Movement Vector (Priority 1: WASD/Arrows, Priority 2: Touch/Mouse Drag)
        let dirX = 0;
        let dirY = 0;
        if (input.keys.w || input.keys.ArrowUp) dirY -= 1;
        if (input.keys.s || input.keys.ArrowDown) dirY += 1;
        if (input.keys.a || input.keys.ArrowLeft) dirX -= 1;
        if (input.keys.d || input.keys.ArrowRight) dirX += 1;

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

        // Tectonic Dash forces forward motion even if keys released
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

            // Check Tile Collision & Burrow Carving
            const ts = state.tileSize;
            const c = Math.floor(nextX / ts);
            const r = Math.floor(nextY / ts);

            let canAdvance = true;
            if (r >= 0 && r < state.gridRows && c >= 0 && c < state.gridCols) {
                const cell = state.grid[r][c];
                if (cell === 3) {
                    // Outer Apple Peel / Bedrock Wall
                    canAdvance = false;
                } else if (cell === 2) {
                    // Hard Rock / Woody Core: requires Tectonic Dash, Crystal Buff, or high Drill Power
                    const canBreakHard = p.dashTimer > 0 || (p.buffTimer > 0 && p.buffType === "crit") || p.level >= cfg.levelCap - 1;
                    if (canBreakHard) {
                        this.digTile(state, r, c, cfg, true);
                    } else {
                        canAdvance = false;
                        if (Math.random() < 0.15) {
                            this.addPopup(state, nextX, nextY - 15, "HARD STRATUM!", "Use SPACE (Tectonic Dash) or Level Up", "#fbbf24");
                        }
                    }
                } else if (cell === 1) {
                    // Carve Soft Apple Pulp / Striated Soil!
                    this.digTile(state, r, c, cfg, false);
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

        // Smooth Camera Follow + Depth Meter Calculation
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

        // Spawn soil/pulp particles
        for (let i = 0; i < 6; i++) {
            state.particles.push({
                x: tx,
                y: ty,
                vx: (Math.random() - 0.5) * 110,
                vy: (Math.random() - 0.5) * 110,
                r: 3 + Math.random() * 3,
                color: isHard ? cfg.tileHard : cfg.tilePrimary,
                life: 0.35,
                maxLife: 0.35
            });
        }

        // Grant digging XP & occasional embedded Organic Root / Apple Pulp popup (like screenshot 3!)
        const digXP = isHard ? (6 + state.stageIndex * 3) : (2 + state.stageIndex);
        this.grantXP(state, digXP);

        if (Math.random() < 0.28) {
            this.addPopup(
                state,
                tx,
                ty - 12,
                `+${digXP} XP`,
                `${cfg.nutrientName} (COMMON)`,
                "#4ade80"
            );
        }
        if (window.GameAudio && Math.random() < 0.45) window.GameAudio.playSFX("eat");
    },

    // ------------------------------------------------------------------------
    // 5. ACTIVE SKILL TRIGGER (SPACE / RIGHT-CLICK / MOBILE BUTTON)
    // ------------------------------------------------------------------------
    triggerActiveSkill(state) {
        const p = state.player;
        if (p.skillCooldown > 0) return;

        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];
        const cdMult = p.morphologyId === "hornet" ? 0.75 : 1.0;
        p.skillCooldown = mouth.cooldown * cdMult;

        if (mouth.id === "crusher") {
            // TECTONIC DASH: Invulnerable drilling burst that shatters hard rock & crushes enemies
            p.dashTimer = 0.85;
            this.addPopup(state, p.x, p.y - 25, "🔥 TECTONIC DASH!", "Drilling Invulnerability Active", "#fbbf24");
            if (window.GameAudio) window.GameAudio.playSFX("dash");
        } else if (mouth.id === "spitter") {
            // ACID SPIT BARRAGE: 3 corrosive globes that dissolve tiles & damage enemies
            for (let i = -1; i <= 1; i++) {
                const a = p.angle + i * 0.22;
                state.projectiles.push({
                    x: p.x + Math.cos(a) * p.baseRadius,
                    y: p.y + Math.sin(a) * p.baseRadius,
                    vx: Math.cos(a) * 380,
                    vy: Math.sin(a) * 380,
                    r: 8,
                    dmg: Math.round(p.biteDmg * 1.15),
                    color: "#a3e635",
                    life: 1.2
                });
            }
            if (window.GameAudio) window.GameAudio.playSFX("spit");
        } else if (mouth.id === "leech") {
            // BLOOD HARPOON: Tongue strike that breaks tiles & leeches 25% HP
            const range = 210;
            const hx = p.x + Math.cos(p.angle) * range;
            const hy = p.y + Math.sin(p.angle) * range;
            state.harpoon = { active: true, x: hx, y: hy, timer: 0.28 };

            // Break tiles along harpoon line
            for (let step = 1; step <= 5; step++) {
                const sx = p.x + Math.cos(p.angle) * (range * step / 5);
                const sy = p.y + Math.sin(p.angle) * (range * step / 5);
                const hc = Math.floor(sx / state.tileSize);
                const hr = Math.floor(sy / state.tileSize);
                if (state.grid[hr] && (state.grid[hr][hc] === 1 || state.grid[hr][hc] === 2)) {
                    state.grid[hr][hc] = 0;
                }
            }

            // Hit enemies in line
            for (let i = 0; i < state.enemies.length; i++) {
                const e = state.enemies[i];
                if (Math.hypot(e.x - hx, e.y - hy) < e.size + 65) {
                    const dmg = Math.round(p.biteDmg * 1.65);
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
    // 6. UPDATE NUTRIENTS, ENEMIES, AURAS & COMBAT
    // ------------------------------------------------------------------------
    updateCombatAndEntities(state, dt) {
        const p = state.player;
        const cfg = window.GameData.STAGES[state.stageIndex];

        if (state.harpoon && state.harpoon.active) {
            state.harpoon.timer -= dt;
            if (state.harpoon.timer <= 0) state.harpoon.active = false;
        }

        // 1. Eat Nutrients & Glowing Mushroom Clusters
        for (let i = state.foods.length - 1; i >= 0; i--) {
            const f = state.foods[i];
            if (Math.hypot(f.x - p.x, f.y - p.y) < p.baseRadius + f.r + 8) {
                p.hp = Math.min(p.maxHp, p.hp + f.heal);
                this.grantXP(state, f.xp);

                if (f.isSpecialCluster) {
                    const buffDur = p.morphologyId === "glowing" ? 16.0 : 12.0;
                    p.buffTimer = buffDur;
                    p.buffName = cfg.buffName;
                    p.buffType = cfg.buffType;
                    this.addPopup(
                        state,
                        f.x,
                        f.y - 16,
                        `+${f.xp} XP • ${cfg.specialClusterName}`,
                        `BUFF: ${cfg.buffName}`,
                        cfg.specialClusterColor
                    );
                    if (window.GameAudio) window.GameAudio.playSFX("evolve");
                } else {
                    this.addPopup(state, f.x, f.y - 12, `+${f.xp} XP`, `${cfg.nutrientName} (COMMON)`, "#4ade80");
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

            // Dissolve dirt/hard tiles on contact
            const tc = Math.floor(pr.x / state.tileSize);
            const tr = Math.floor(pr.y / state.tileSize);
            if (state.grid[tr] && (state.grid[tr][tc] === 1 || state.grid[tr][tc] === 2)) {
                state.grid[tr][tc] = 0;
                pr.life = 0;
            }

            // Damage bugs
            for (let j = 0; j < state.enemies.length; j++) {
                const e = state.enemies[j];
                if (Math.hypot(e.x - pr.x, e.y - pr.y) < e.size + pr.r) {
                    e.hp -= pr.dmg;
                    this.addPopup(state, e.x, e.y - 18, `-${pr.dmg} ACID`, null, "#a3e635");
                    pr.life = 0;
                    break;
                }
            }
            if (pr.life <= 0) state.projectiles.splice(i, 1);
        }

        // 3. Update Distinct Bugs, Elemental Auras & Head-to-Bug Combat
        for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            if (e.biteCooldown > 0) e.biteCooldown -= dt;

            const dx = p.x - e.x;
            const dy = p.y - e.y;
            const dist = Math.hypot(dx, dy);

            // AI steering inside tunnels
            e.aiTimer -= dt;
            if (dist < 280 && (e.behavior === "aggressive" || e.isBoss)) {
                e.angle = Math.atan2(dy, dx);
            } else if (dist < 200 && e.behavior === "timid") {
                e.angle = Math.atan2(-dy, -dx);
            } else if (e.aiTimer <= 0) {
                e.angle += (Math.random() - 0.5) * 2.2;
                e.aiTimer = 1.2 + Math.random() * 1.5;
            }

            const nextEX = e.x + Math.cos(e.angle) * e.speed * dt;
            const nextEY = e.y + Math.sin(e.angle) * e.speed * dt;
            const ec = Math.floor(nextEX / state.tileSize);
            const er = Math.floor(nextEY / state.tileSize);

            if (state.grid[er] && state.grid[er][ec] === 0) {
                e.x = nextEX;
                e.y = nextEY;
            } else if (state.grid[er] && state.grid[er][ec] === 1 && (e.isBoss || (e.behavior === "aggressive" && dist < 240))) {
                // Predators and Bosses can chew through soft dirt tiles to hunt you!
                state.grid[er][ec] = 0;
                e.x = nextEX;
                e.y = nextEY;
            } else {
                e.angle += Math.PI * 0.65;
            }

            // Elemental Aura Damage (e.g. [MOLTEN AURA] ring in screenshot 3)
            if (e.aura && dist < e.size * 1.85 && p.dashTimer <= 0) {
                if (p.morphologyId !== "magma") {
                    const auraDps = e.dmg * 0.25;
                    p.hp -= auraDps * dt;
                }
            }

            // Direct Bite / Dash Collision
            if (dist < p.baseRadius + e.size) {
                // Player bites enemy
                if (p.biteTimer <= 0 || p.dashTimer > 0) {
                    let dmg = p.biteDmg;
                    if (p.dashTimer > 0) dmg = Math.round(dmg * 1.55);
                    if (p.buffTimer > 0 && (p.buffType === "crit" || p.buffType === "sight" || p.buffType === "overdrive")) {
                        dmg = Math.round(dmg * 1.45);
                    }
                    e.hp -= dmg;
                    p.biteTimer = p.dashTimer > 0 ? 0.18 : 0.42;

                    if (p.morphologyId === "abyssal") {
                        p.hp = Math.min(p.maxHp, p.hp + Math.round(dmg * 0.15));
                    }

                    this.addPopup(state, e.x, e.y - e.size - 10, `-${dmg}`, p.dashTimer > 0 ? "TECTONIC CRUSH!" : null, "#fbbf24");
                    if (window.GameAudio) window.GameAudio.playSFX("hit");
                }

                // Enemy bites player (unless player is invulnerable in Tectonic Dash!)
                if (e.biteCooldown <= 0 && p.dashTimer <= 0) {
                    let incoming = e.dmg;
                    if (p.buffTimer > 0 && p.buffType === "armor") incoming = Math.round(incoming * 0.6);
                    // Level delta danger multiplier: high-level bugs hit harder!
                    if (e.level > p.level) {
                        incoming = Math.round(incoming * (1 + (e.level - p.level) * 0.18));
                    }
                    p.hp -= incoming;
                    e.biteCooldown = 0.75;
                    this.addPopup(state, p.x, p.y - 24, `-${incoming} HP`, `${e.name} Bite`, "#f87171");
                }
            }

            // Check if Enemy Killed
            if (e.hp <= 0) {
                this.grantXP(state, e.xp);
                p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.2));
                state.score += e.xp * 10;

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

                if (wasBoss) {
                    // Trigger Stage Evolution Cutscene!
                    if (window.GameMain && window.GameMain.triggerStageCompleteCutscene) {
                        window.GameMain.triggerStageCompleteCutscene();
                    }
                    return;
                }
            }
        }

        // 4. Update Particles & Floating Text Popups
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
    // 7. RPG XP & LEVELING ENGINE (LV. 1 -> LV. 35)
    // ------------------------------------------------------------------------
    grantXP(state, amount) {
        const p = state.player;
        state.stageXP += amount;
        state.score += amount * 4;
        p.xp += amount;

        while (p.xp >= p.xpToNext) {
            p.xp -= p.xpToNext;
            p.level += 1;
            p.xpToNext = Math.round(65 * Math.pow(1.22, p.level - 1));

            // Add a new segment up to 14 segments!
            if (p.segments.length < 14) {
                const tail = p.segments[p.segments.length - 1];
                p.segments.push({ x: tail.x, y: tail.y });
                p.segmentOrgans.push("none");
            }

            this.recalcPlayerStats(p);
            p.hp = p.maxHp;

            this.addPopup(state, p.x, p.y - 38, `⭐ LEVEL UP! (Lv.${p.level})`, "+1 Body Segment & Mandible Power", "#fbbf24");
            if (window.GameAudio) window.GameAudio.playSFX("evolve");
        }
    },

    addPopup(state, x, y, text, subText = null, color = "#4ade80") {
        if (state.popups.length > 22) state.popups.shift();
        state.popups.push({
            x: x,
            y: y,
            text: text,
            subText: subText,
            color: color,
            life: 1.25,
            maxLife: 1.25
        });
    }
};