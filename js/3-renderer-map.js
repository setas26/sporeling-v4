// ============================================================================
// SPORELING v5.0: DESTRUCTIBLE BURROW GRID, ARTHROPOD SPRITES & CUTSCENES
// File: js/3-renderer-map.js
// ============================================================================

window.GameRenderer = {
    ambientParticles: [],

    initParticles(count = 55) {
        this.ambientParticles = [];
        for (let i = 0; i < count; i++) {
            this.ambientParticles.push({
                x: (Math.random() - 0.5) * 2600,
                y: (Math.random() - 0.5) * 2600,
                r: 1.5 + Math.random() * 3,
                vx: (Math.random() - 0.5) * 14,
                vy: (Math.random() - 0.5) * 14,
                phase: Math.random() * Math.PI * 2
            });
        }
    },

    // ------------------------------------------------------------------------
    // 1. MAIN WORLD & DESTRUCTIBLE TILE GRID RENDERER
    // ------------------------------------------------------------------------
    renderWorld(ctx, canvas, state, time) {
        if (!this.ambientParticles.length) this.initParticles();

        const stageCfg = window.GameData.STAGES[state.stageIndex] || window.GameData.STAGES[0];
        const w = canvas.width;
        const h = canvas.height;

        // Outer background
        ctx.fillStyle = stageCfg.bgOuter;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        // Camera transform centered on player head
        const zoom = state.camera.zoom || 1.0;
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-state.camera.x, -state.camera.y);

        // Draw carved cavern background floor
        const mapW = state.gridCols * state.tileSize;
        const mapH = state.gridRows * state.tileSize;
        ctx.fillStyle = stageCfg.bgCavern;
        ctx.fillRect(0, 0, mapW, mapH);

        // Subtle background tunnel texture lines
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.lineWidth = 2;
        const viewLeft = state.camera.x - (w / 2) / zoom - 80;
        const viewRight = state.camera.x + (w / 2) / zoom + 80;
        const viewTop = state.camera.y - (h / 2) / zoom - 80;
        const viewBottom = state.camera.y + (h / 2) / zoom + 80;

        // Visible tile bounds
        const ts = state.tileSize;
        const c0 = Math.max(0, Math.floor(viewLeft / ts));
        const c1 = Math.min(state.gridCols - 1, Math.ceil(viewRight / ts));
        const r0 = Math.max(0, Math.floor(viewTop / ts));
        const r1 = Math.min(state.gridRows - 1, Math.ceil(viewBottom / ts));

        // Draw destructible tiles (0 = carved tunnel, 1 = soft dirt/pulp, 2 = hard rock/core, 3 = outer peel/bedrock)
        for (let r = r0; r <= r1; r++) {
            const row = state.grid[r];
            if (!row) continue;
            for (let c = c0; c <= c1; c++) {
                const cell = row[c];
                if (cell === 0) continue; // Carved open tunnel!

                const tx = c * ts;
                const ty = r * ts;

                if (cell === 3) {
                    // Outer Peel / Impenetrable Wall
                    ctx.fillStyle = stageCfg.tilePeel;
                    ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
                    if (stageCfg.id === 1) {
                        // Glossy red apple skin highlight
                        ctx.fillStyle = "rgba(255,255,255,0.12)";
                        ctx.fillRect(tx + 4, ty + 4, ts - 8, 8);
                    }
                } else if (cell === 2) {
                    // Hard Rock / Woody Apple Core (requires higher level or Tectonic Dash)
                    ctx.fillStyle = stageCfg.tileHard;
                    ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
                    ctx.strokeStyle = "rgba(0,0,0,0.45)";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(tx + 2, ty + 2, ts - 4, ts - 4);
                    // Cracked rock hatch
                    ctx.beginPath();
                    ctx.moveTo(tx + 8, ty + 10);
                    ctx.lineTo(tx + ts - 10, ty + ts - 8);
                    ctx.stroke();
                } else {
                    // Standard Destructible Soil / Apple Pulp (with Deep Burrow vertical root striations)
                    ctx.fillStyle = ((r + c) % 2 === 0) ? stageCfg.tilePrimary : stageCfg.tileSecondary;
                    ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);

                    ctx.strokeStyle = stageCfg.tileBorder;
                    ctx.lineWidth = 1;
                    ctx.strokeRect(tx, ty, ts, ts);

                    // Vertical root/fiber striations (like Deep Burrow screenshot 3)
                    ctx.strokeStyle = (stageCfg.id === 1)
                        ? "rgba(255, 245, 190, 0.28)"
                        : "rgba(130, 175, 65, 0.22)";
                    ctx.beginPath();
                    const wave = ((r * 17 + c * 31) % 10) - 5;
                    ctx.moveTo(tx + ts * 0.35 + wave, ty);
                    ctx.lineTo(tx + ts * 0.35 - wave, ty + ts);
                    ctx.moveTo(tx + ts * 0.72 - wave, ty);
                    ctx.lineTo(tx + ts * 0.72 + wave, ty + ts);
                    ctx.stroke();
                }
            }
        }

        // Draw collectible Nutrients (Roots, Apple Seeds, Glowing Cyan Mushroom Clusters!)
        for (let i = 0; i < state.foods.length; i++) {
            const f = state.foods[i];
            if (f.x < viewLeft || f.x > viewRight || f.y < viewTop || f.y > viewBottom) continue;
            this.drawNutrientItem(ctx, f, stageCfg, time);
        }

        // Draw Acid Spit / Projectile Globes
        for (let i = 0; i < state.projectiles.length; i++) {
            const p = state.projectiles[i];
            ctx.save();
            ctx.fillStyle = p.color || "#a3e635";
            ctx.shadowColor = p.color || "#a3e635";
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw Enemies & Stage Boss
        for (let i = 0; i < state.enemies.length; i++) {
            const e = state.enemies[i];
            if (e.x < viewLeft - 120 || e.x > viewRight + 120 || e.y < viewTop - 120 || e.y > viewBottom + 120) continue;
            this.drawBugEntity(ctx, e, state.player, time);
        }

        // Draw Blood Harpoon Tongue if active
        if (state.harpoon && state.harpoon.active) {
            ctx.save();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(state.player.x, state.player.y);
            ctx.lineTo(state.harpoon.x, state.harpoon.y);
            ctx.stroke();
            ctx.fillStyle = "#e11d48";
            ctx.beginPath();
            ctx.arc(state.harpoon.x, state.harpoon.y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw Player Worm
        this.drawPlayerWorm(ctx, state.player, time);

        // Draw Floating Combat / XP / Nutrient Popups (+3 XP Organic Root (COMMON), etc.)
        for (let i = 0; i < state.popups.length; i++) {
            const pop = state.popups[i];
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
            ctx.font = pop.subText ? "bold 13px 'Segoe UI', sans-serif" : "bold 15px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = pop.color || "#4ade80";
            ctx.shadowColor = "#000";
            ctx.shadowBlur = 4;
            ctx.fillText(pop.text, pop.x, pop.y);
            if (pop.subText) {
                ctx.font = "600 11px 'Segoe UI', sans-serif";
                ctx.fillStyle = "#e2e8f0";
                ctx.fillText(pop.subText, pop.x, pop.y + 14);
            }
            ctx.restore();
        }

        // Draw Hit / Dig Particles
        for (let i = 0; i < state.particles.length; i++) {
            const pt = state.particles[i];
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.restore();

        // Subterranean Vignette / Fog of War (widens when Radiant Glow Sight buff is active!)
        const hasSightBuff = state.player.buffTimer > 0 && state.player.buffType === "sight";
        const sightRadius = hasSightBuff ? Math.max(w, h) * 0.72 : Math.max(w, h) * 0.48;
        const grad = ctx.createRadialGradient(w / 2, h / 2, sightRadius * 0.35, w / 2, h / 2, sightRadius);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, stageCfg.id === 1 ? "rgba(20, 10, 4, 0.55)" : "rgba(4, 6, 10, 0.82)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Boss / Target Compass Arrow
        this.drawBossCompass(ctx, w, h, state, time);
    },

    // ------------------------------------------------------------------------
    // 2. NUTRIENTS & GLOWING MUSHROOM CLUSTERS (SCREENSHOT 1 & 3)
    // ------------------------------------------------------------------------
    drawNutrientItem(ctx, f, stageCfg, time) {
        ctx.save();
        ctx.translate(f.x, f.y);
        const pulse = 1 + Math.sin(time * 4 + f.phase) * 0.08;
        ctx.scale(pulse, pulse);

        if (f.isSpecialCluster) {
            // Glowing Cyan Mushroom Cluster / Honey Nectar / Quartz Cluster (gives Buff + Big XP!)
            ctx.shadowColor = stageCfg.specialClusterColor;
            ctx.shadowBlur = 16;

            // Draw 5 mini mushroom caps / crystal shards in a cluster
            const offsets = [[-7, 4], [7, 4], [-4, -4], [5, -3], [0, -7]];
            for (let i = 0; i < offsets.length; i++) {
                const ox = offsets[i][0];
                const oy = offsets[i][1];
                // Stem
                ctx.fillStyle = "#cbd5e1";
                ctx.fillRect(ox - 1.5, oy, 3, 6);
                // Glowing Cap
                ctx.fillStyle = stageCfg.specialClusterColor;
                ctx.beginPath();
                ctx.arc(ox, oy, 5.5, Math.PI, 0);
                ctx.fill();
                // Bright dot
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(ox - 1.5, oy - 2.5, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // Standard Organic Root / Apple Seed / Soil Nutrient
            ctx.fillStyle = f.color || "#eab308";
            ctx.strokeStyle = "#422006";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, f.r * 1.25, f.r * 0.78, f.phase, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.beginPath();
            ctx.arc(-f.r * 0.3, -f.r * 0.2, f.r * 0.25, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    },

    // ------------------------------------------------------------------------
    // 3. DISTINCT PROCEDURAL ARTHROPOD / BUG SPRITES (NO MORE SAME-LOOKING WORMS)
    // ------------------------------------------------------------------------
    drawBugEntity(ctx, e, player, time) {
        ctx.save();
        ctx.translate(e.x, e.y);

        // 1. Elemental Aura Ring & Dashed Target Circle (like Deep Burrow screenshot 3!)
        if (e.aura || e.isBoss) {
            const auraRadius = e.size * 1.85;
            ctx.save();
            ctx.strokeStyle = e.isBoss ? "#f43f5e" : "#84cc16";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = e.isBoss ? "rgba(244, 63, 94, 0.10)" : "rgba(132, 204, 22, 0.10)";
            ctx.fill();
            ctx.restore();
        }

        // Dashed threat circle around all bugs
        ctx.save();
        ctx.strokeStyle = (e.level > player.level + 1) ? "rgba(239, 68, 68, 0.65)" : "rgba(248, 113, 113, 0.38)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, e.size * 1.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 2. Rotate bug body toward movement direction
        ctx.save();
        ctx.rotate(e.angle);

        const r = e.size;
        const walkSwing = Math.sin(time * 12 + e.idNum) * 0.28;

        switch (e.bodyType) {
            case "spider":
                this.drawSpiderBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "strider":
                this.drawStriderBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "beetle":
                this.drawBeetleBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "wasp":
                this.drawWaspBody(ctx, r, e.color, e.accent, time);
                break;
            case "centipede":
                this.drawCentipedeBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "mantis":
                this.drawMantisBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "scorpion":
                this.drawScorpionBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "earwig":
                this.drawEarwigBody(ctx, r, e.color, e.accent, walkSwing);
                break;
            case "grub":
            default:
                this.drawGrubBody(ctx, r, e.color, e.accent, walkSwing);
                break;
        }
        ctx.restore();

        // 3. Deep Burrow-Style Overhead Info Stack ([AURA], Tier Tag, Name • Lv.X, Numeric HP Bar)
        this.drawBugHUD(ctx, e, player);

        ctx.restore();
    },

    drawSpiderBody(ctx, r, color, accent, swing) {
        // 8 long jointed spider legs
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(2, r * 0.11);
        ctx.lineCap = "round";
        for (let side = -1; side <= 1; side += 2) {
            for (let l = 0; l < 4; l++) {
                const baseAngle = side * (0.45 + l * 0.36) + swing * (l % 2 === 0 ? 1 : -1) * 0.4;
                const kneeX = Math.cos(baseAngle) * r * 0.95;
                const kneeY = Math.sin(baseAngle) * r * 0.95;
                const footX = Math.cos(baseAngle + side * 0.35) * r * 1.55;
                const footY = Math.sin(baseAngle + side * 0.35) * r * 1.55;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(kneeX, kneeY);
                ctx.lineTo(footX, footY);
                ctx.stroke();
            }
        }
        // Bulbous Abdomen
        ctx.fillStyle = color;
        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.45, 0, r * 0.65, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing Spore Markings on Abdomen
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(-r * 0.5, -r * 0.18, r * 0.14, 0, Math.PI * 2);
        ctx.arc(-r * 0.5, r * 0.18, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
        // Cephalothorax (Head)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Multiple Glowing Eyes & Fangs
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(r * 0.48, -r * 0.14, r * 0.09, 0, Math.PI * 2);
        ctx.arc(r * 0.48, r * 0.14, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
    },

    drawStriderBody(ctx, r, color, accent, swing) {
        // 4 ultra-long skating legs + 2 front feelers (like Water Strider Nymph in screenshot 3)
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        const legAngles = [0.6, 1.35, 2.35];
        for (let side = -1; side <= 1; side += 2) {
            for (let i = 0; i < legAngles.length; i++) {
                const a = side * legAngles[i] + swing * 0.25;
                const len = i === 0 ? r * 1.15 : r * 1.85;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
                ctx.stroke();
            }
        }
        // Slender Hydro-Body
        ctx.fillStyle = color;
        ctx.strokeStyle = "#083344";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.75, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bright Cyan Core Stripe
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.45, r * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
    },

    drawBeetleBody(ctx, r, color, accent, swing) {
        // 6 Heavy Spiny Legs
        ctx.strokeStyle = "#1a2e05";
        ctx.lineWidth = 3;
        for (let side = -1; side <= 1; side += 2) {
            for (let i = -1; i <= 1; i++) {
                const lx = i * r * 0.35;
                ctx.beginPath();
                ctx.moveTo(lx, 0);
                ctx.lineTo(lx + swing * 8, side * r * 1.15);
                ctx.stroke();
            }
        }
        // Armored Oval Elytra (Carapace)
        ctx.fillStyle = color;
        ctx.strokeStyle = "#1a2e05";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Wing Seam Line
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, 0);
        ctx.lineTo(r * 0.4, 0);
        ctx.stroke();
        // Prothorax & Giant Curved Rhino Horn!
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(r * 0.55, -r * 0.24);
        ctx.lineTo(r * 1.28, -r * 0.08);
        ctx.lineTo(r * 1.28, r * 0.08);
        ctx.lineTo(r * 0.55, r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    },

    drawWaspBody(ctx, r, color, accent, time) {
        // Striped Yellowjacket Abdomen
        ctx.fillStyle = color;
        ctx.strokeStyle = "#171717";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.35, 0, r * 0.65, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Black Wasp Stripes
        ctx.fillStyle = accent;
        ctx.fillRect(-r * 0.65, -r * 0.32, r * 0.16, r * 0.64);
        ctx.fillRect(-r * 0.35, -r * 0.36, r * 0.16, r * 0.72);
        // Rear Stinger
        ctx.beginPath();
        ctx.moveTo(-r * 1.0, -3);
        ctx.lineTo(-r * 1.35, 0);
        ctx.lineTo(-r * 1.0, 3);
        ctx.fill();
        // Head & Thorax
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(r * 0.42, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Fluttering Translucent Wings
        const wingFlap = Math.sin(time * 38) * 0.25;
        ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.55, r * 0.24, -0.5 + wingFlap, 0, Math.PI * 2);
        ctx.ellipse(0, r * 0.55, r * 0.55, r * 0.24, 0.5 - wingFlap, 0, Math.PI * 2);
        ctx.fill();
    },

    drawCentipedeBody(ctx, r, color, accent, swing) {
        // 5 Overlapping Chitin Plates + Rapid Legs
        for (let s = 4; s >= 0; s--) {
            const sx = (1.5 - s) * r * 0.45;
            const sy = Math.sin(swing * 3 + s) * r * 0.12;
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, sy - r * 0.78);
            ctx.lineTo(sx, sy + r * 0.78);
            ctx.stroke();

            ctx.fillStyle = s === 0 ? accent : color;
            ctx.strokeStyle = "#0f172a";
            ctx.beginPath();
            ctx.ellipse(sx, sy, r * 0.34, r * 0.42, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    },

    drawMantisBody(ctx, r, color, accent, swing) {
        // 2 Giant Crystalline Scythe Forelegs
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.5;
        for (let side = -1; side <= 1; side += 2) {
            ctx.beginPath();
            ctx.moveTo(r * 0.2, side * r * 0.25);
            ctx.lineTo(r * 0.95, side * (r * 0.75 + swing * 8));
            ctx.lineTo(r * 0.45, side * r * 0.2);
            ctx.stroke();
        }
        // Elongated Thorax & Triangular Head
        ctx.fillStyle = color;
        ctx.strokeStyle = "#3b0764";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, 0, r * 0.75, r * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Triangular Mantis Head
        ctx.beginPath();
        ctx.moveTo(r * 0.75, 0);
        ctx.lineTo(r * 0.25, -r * 0.42);
        ctx.lineTo(r * 0.25, r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    },

    drawScorpionBody(ctx, r, color, accent, swing) {
        // 2 Heavy Front Pincer Claws
        ctx.fillStyle = accent;
        ctx.strokeStyle = "#4c0519";
        ctx.lineWidth = 2;
        for (let side = -1; side <= 1; side += 2) {
            ctx.beginPath();
            ctx.arc(r * 0.75, side * r * 0.55, r * 0.32, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        // Armored Body
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.72, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Segmented Curved Stinger Tail
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(-r * 0.85, swing * 6, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },

    drawEarwigBody(ctx, r, color, accent, swing) {
        // 6 Legs
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(i * r * 0.3, -r * 0.75);
            ctx.lineTo(i * r * 0.3, r * 0.75);
            ctx.stroke();
        }
        // Sleek Segmented Body
        ctx.fillStyle = color;
        ctx.strokeStyle = "#431407";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.78, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Rear Cerci Pincers
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.75, -r * 0.18);
        ctx.lineTo(-r * 1.15, -r * 0.05);
        ctx.moveTo(-r * 0.75, r * 0.18);
        ctx.lineTo(-r * 1.15, r * 0.05);
        ctx.stroke();
    },

    drawGrubBody(ctx, r, color, accent, swing) {
        // Plump Wriggling 4-Ring Larva
        for (let s = 3; s >= 0; s--) {
            const sx = (1.2 - s) * r * 0.36;
            const sy = Math.sin(swing * 2 + s) * r * 0.08;
            ctx.fillStyle = s === 0 ? accent : color;
            ctx.strokeStyle = "#713f12";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sx, sy, r * (0.46 - s * 0.04), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    },

    drawBugHUD(ctx, e, player) {
        const topY = -e.size * 1.45 - 10;
        ctx.textAlign = "center";

        // 1. [MOLTEN AURA] / [VENOM STING] Badge
        if (e.aura) {
            ctx.font = "bold 10px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#38bdf8";
            ctx.fillText(`[${e.aura}]`, 0, topY - 26);
        }

        // 2. Tier Tag (COMMON / THREAT / APEX BOSS)
        ctx.font = "600 10px 'Segoe UI', sans-serif";
        ctx.fillStyle = e.isBoss ? "#f43f5e" : "#4ade80";
        ctx.fillText(e.isBoss ? "APEX STRATUM BOSS" : "Subterranean Fauna", 0, topY - 14);

        // 3. Name + Level Delta Threat Color
        const lvDiff = e.level - player.level;
        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.fillStyle = lvDiff >= 2 ? "#f87171" : (lvDiff >= 0 ? "#facc15" : "#a3e635");
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText(`${e.name} • (Lv.${e.level})`, 0, topY - 1);
        ctx.shadowBlur = 0;

        // 4. Numeric HP Bar (e.g., 290 / 384)
        const barW = Math.max(64, e.size * 2.2);
        const barH = 9;
        const hpPct = Math.max(0, Math.min(1, e.hp / e.maxHp));
        ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
        ctx.fillRect(-barW / 2, topY + 4, barW, barH);
        ctx.fillStyle = e.isBoss ? "#e11d48" : (lvDiff >= 2 ? "#ef4444" : "#f97316");
        ctx.fillRect(-barW / 2 + 1, topY + 5, (barW - 2) * hpPct, barH - 2);

        ctx.font = "bold 9px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(`${Math.ceil(e.hp)} / ${Math.ceil(e.maxHp)}`, 0, topY + 12);
    },

    // ------------------------------------------------------------------------
    // 4. PLAYER BURROWER WORM RENDERER (WITH 10 MORPHOLOGIES & SEGMENT ORGANS)
    // ------------------------------------------------------------------------
    drawPlayerWorm(ctx, p, time) {
        const pal = window.GameData.PALETTES.find(x => x.id === p.paletteId) || window.GameData.PALETTES[0];
        const morph = window.GameData.MORPHOLOGIES.find(x => x.id === p.morphologyId) || window.GameData.MORPHOLOGIES[0];

        ctx.save();

        // Tectonic Dash Invulnerability Aura
        if (p.dashTimer > 0) {
            ctx.save();
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 24;
            ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.baseRadius * 1.9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Draw body segments from tail to head
        for (let i = p.segments.length - 1; i >= 0; i--) {
            const seg = p.segments[i];
            const taper = 1 - (i / (p.segments.length * 1.35));
            const r = p.baseRadius * taper;
            const angle = i === 0 ? p.angle : Math.atan2(p.segments[i - 1].y - seg.y, p.segments[i - 1].x - seg.x);

            ctx.save();
            ctx.translate(seg.x, seg.y);
            ctx.rotate(angle);

            // Morphology Lateral Appendages (Spikes, Legs, Glowing Fins, Crystals, Flames)
            const organ = p.segmentOrgans[i] || "none";
            this.drawSegmentAppendages(ctx, r, i, morph.spineStyle, organ, pal, time);

            // Segment Body Circle
            ctx.fillStyle = pal.body;
            ctx.strokeStyle = pal.border;
            ctx.lineWidth = 2.5;
            ctx.shadowColor = pal.accent;
            ctx.shadowBlur = (morph.id === "glowing" || morph.id === "starlight") ? 14 : 5;

            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Inner Core Highlight
            ctx.fillStyle = pal.core;
            ctx.globalAlpha = 0.45;
            ctx.beginPath();
            ctx.arc(r * 0.15, 0, r * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;

            // Head Mandibles & Eyes on Segment 0
            if (i === 0) {
                this.drawPlayerHeadDetails(ctx, r, p, pal, time);
            }
            ctx.restore();
        }

        // Player Overhead Name & Level Tag (like Deep Burrow screenshot 3: "Shadow Burrower (Lv.1)")
        ctx.save();
        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#34d399";
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText(`🐛 ${p.name} (Lv.${p.level})`, p.x, p.y - p.baseRadius - 14);
        ctx.restore();

        ctx.restore();
    },

    drawSegmentAppendages(ctx, r, idx, spineStyle, organ, pal, time) {
        if (idx === 0) return;
        const wiggle = Math.sin(time * 12 + idx * 0.7) * 0.25;

        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.fillStyle = pal.accent;
        ctx.lineWidth = 2.5;

        if (spineStyle === "legs" || organ === "cilia" || spineStyle === "spikes" || organ === "spikes") {
            // Lateral Centipede Legs / Thorns
            for (let side = -1; side <= 1; side += 2) {
                ctx.beginPath();
                ctx.moveTo(0, side * r * 0.7);
                ctx.lineTo(-r * 0.4 + wiggle * 10, side * r * 1.55);
                ctx.stroke();
            }
        } else if (spineStyle === "fins" || organ === "gland") {
            // Bioluminescent Lateral Fins
            for (let side = -1; side <= 1; side += 2) {
                ctx.beginPath();
                ctx.ellipse(-r * 0.2, side * r * 1.15, r * 0.5, r * 0.22, side * 0.4 + wiggle, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (spineStyle === "crystal" || spineStyle === "plates" || organ === "chitin") {
            // Crystal Shards / Heavy Chitin Plates
            ctx.strokeStyle = pal.core;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.12, -Math.PI * 0.65, Math.PI * 0.65);
            ctx.stroke();
        }
        ctx.restore();
    },

    drawPlayerHeadDetails(ctx, r, p, pal, time) {
        const bite = Math.abs(Math.sin(time * 8)) * 0.22 + (p.dashTimer > 0 ? 0.35 : 0);
        // Animated Drilling Mandibles
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 2;

        for (let side = -1; side <= 1; side += 2) {
            ctx.save();
            ctx.translate(r * 0.7, side * r * 0.42);
            ctx.rotate(side * (-0.25 + bite));
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(r * 0.78, -side * r * 0.22);
            ctx.lineTo(r * 0.25, side * r * 0.28);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Expressive Creature Eyes
        for (let side = -1; side <= 1; side += 2) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(r * 0.35, side * r * 0.46, r * 0.26, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(r * 0.42, side * r * 0.46, r * 0.13, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    // ------------------------------------------------------------------------
    // 5. BOSS / OBJECTIVE COMPASS ARROW
    // ------------------------------------------------------------------------
    drawBossCompass(ctx, w, h, state, time) {
        const boss = state.enemies.find(e => e.isBoss);
        if (!boss) return;

        const dx = boss.x - state.player.x;
        const dy = boss.y - state.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 340) return;

        const angle = Math.atan2(dy, dx);
        const radius = Math.min(w, h) * 0.36;
        const ax = w / 2 + Math.cos(angle) * radius;
        const ay = h / 2 + Math.sin(angle) * radius;

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
        const pulse = 1 + Math.sin(time * 8) * 0.12;
        ctx.scale(pulse, pulse);

        ctx.fillStyle = "#f43f5e";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-10, -10);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-10, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fda4af";
        ctx.fillText(`⚠️ BOSS (${Math.round(dist / 20)}m)`, ax, ay + 22);
        ctx.restore();
    },

    // ------------------------------------------------------------------------
    // 6. START MENU LIVE CREATURE PREVIEW (LIKE DEEP BURROW SCREENSHOT 2)
    // ------------------------------------------------------------------------
    renderMenuPreview(ctx, canvas, paletteId, morphologyId, mouthId, segmentOrgans, time) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.fillStyle = "#081c15";
        ctx.fillRect(0, 0, w, h);

        // Subtle grid lines
        ctx.strokeStyle = "rgba(16, 185, 129, 0.12)";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 24) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }

        const dummySegments = [];
        const count = 8;
        for (let i = 0; i < count; i++) {
            dummySegments.push({
                x: w * 0.32 + i * 22,
                y: h * 0.54 + Math.sin(time * 5 + i * 0.65) * 14
            });
        }

        const dummyPlayer = {
            x: dummySegments[0].x,
            y: dummySegments[0].y,
            angle: Math.PI + Math.cos(time * 5) * 0.2,
            baseRadius: 18,
            level: 1,
            name: "Preview",
            paletteId: paletteId,
            morphologyId: morphologyId,
            mouthId: mouthId,
            segmentOrgans: segmentOrgans || [],
            segments: dummySegments,
            dashTimer: 0
        };

        this.drawPlayerWorm(ctx, dummyPlayer, time);
    },

    // ------------------------------------------------------------------------
    // 7. 3.5-SECOND PROCEDURAL STAGE CUTSCENE ENGINE (APPLE FALL -> BURROW!)
    // ------------------------------------------------------------------------
    renderStageCutscene(ctx, canvas, cutsceneState, player, time) {
        const w = canvas.width;
        const h = canvas.height;
        const t = Math.max(0, Math.min(1, cutsceneState.progress)); // 0.0 -> 1.0 over 3.6 seconds
        const pal = window.GameData.PALETTES.find(x => x.id === player.paletteId) || window.GameData.PALETTES[0];

        ctx.save();

        if (cutsceneState.type === "apple_fall") {
            // Sky & Forest Floor Split Background
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
            skyGrad.addColorStop(0, "#1e3a2f");
            skyGrad.addColorStop(0.62, "#2d4f3e");
            skyGrad.addColorStop(0.62, "#3d2813");
            skyGrad.addColorStop(1, "#1c1208");
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            // Top Tree Branch & Leaves
            ctx.fillStyle = "#4a2c11";
            ctx.fillRect(0, h * 0.14, w * 0.58, 22);
            ctx.fillStyle = "#15803d";
            for (let i = 0; i < 6; i++) {
                ctx.beginPath();
                ctx.arc(w * 0.15 + i * 75, h * 0.12, 38, 0, Math.PI * 2);
                ctx.fill();
            }

            // Grass line on Forest Soil
            ctx.fillStyle = "#4d7c0f";
            ctx.fillRect(0, h * 0.61, w, 10);

            // Apple Y Position: Shakes on branch (0..0.3), Falls (0.3..0.62), Smashes on dirt (0.62..1.0)
            let appleX = w * 0.45;
            let appleY = h * 0.24;
            if (t < 0.30) {
                appleX += Math.sin(t * 95) * 10;
            } else if (t < 0.62) {
                const fallT = (t - 0.30) / 0.32;
                appleY = h * 0.24 + (fallT * fallT) * (h * 0.38);
            } else {
                appleY = h * 0.62;
            }

            // Draw Giant Red Apple (whole or smashed open!)
            ctx.save();
            ctx.translate(appleX, appleY);
            if (t < 0.62) {
                ctx.fillStyle = "#dc2626";
                ctx.strokeStyle = "#7f1d1d";
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(0, 0, 52, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else {
                // Smashed open apple halves on the forest ground!
                ctx.fillStyle = "#dc2626";
                ctx.beginPath();
                ctx.arc(-34, 6, 36, Math.PI * 0.8, Math.PI * 1.9);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(34, 6, 36, -Math.PI * 0.9, Math.PI * 0.2);
                ctx.fill();
                ctx.fillStyle = "#fde047";
                ctx.beginPath();
                ctx.ellipse(0, 12, 46, 14, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // Draw Evolved Worm leaping out of the crushed apple and diving into the underground soil!
            if (t >= 0.48) {
                const wormT = (t - 0.48) / 0.52;
                const headX = appleX + Math.sin(wormT * Math.PI) * 55;
                const headY = (h * 0.56) + wormT * (h * 0.38);
                for (let s = 6; s >= 0; s--) {
                    const segT = Math.max(0, wormT - s * 0.045);
                    const sx = appleX + Math.sin(segT * Math.PI) * 55;
                    const sy = (h * 0.56) + segT * (h * 0.38);
                    ctx.fillStyle = s === 0 ? pal.core : pal.body;
                    ctx.strokeStyle = pal.border;
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(sx, sy, 22 - s * 1.6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                }
                // Carved dark tunnel behind the diving worm
                ctx.fillStyle = "rgba(10, 6, 3, 0.75)";
                ctx.fillRect(appleX - 24, h * 0.63, 68, Math.max(0, headY - h * 0.63));
            }
        } else {
            // Subterranean Stratum Breakthrough Cutscene (Stages 2->3, 3->4, 4->5)
            const prevStage = window.GameData.STAGES[Math.max(0, cutsceneState.fromStageIdx)] || window.GameData.STAGES[0];
            const nextStage = window.GameData.STAGES[Math.min(window.GameData.STAGES.length - 1, cutsceneState.toStageIdx)] || prevStage;

            // Upper Stratum vs Lower Stratum Cross-Section
            ctx.fillStyle = prevStage.tilePrimary;
            ctx.fillRect(0, 0, w, h * 0.52);
            ctx.fillStyle = nextStage.bgCavern;
            ctx.fillRect(0, h * 0.52, w, h * 0.48);

            // Stratum Rock Barrier cracking open at t = 0.45
            ctx.fillStyle = prevStage.tileHard;
            if (t < 0.45) {
                ctx.fillRect(0, h * 0.48, w, 28);
            } else {
                const gap = (t - 0.45) * 260;
                ctx.fillRect(0, h * 0.48, w / 2 - gap, 28);
                ctx.fillRect(w / 2 + gap, h * 0.48, w / 2, 28);
            }

            // Worm drilling straight down through the barrier and evolving in size!
            const growScale = t > 0.45 ? 1.28 : 1.0;
            const headY = h * 0.15 + t * (h * 0.72);
            // Vertical dark tunnel carved behind the worm
            ctx.fillStyle = "#090604";
            ctx.fillRect(w / 2 - 34, 0, 68, headY);

            for (let s = 7; s >= 0; s--) {
                const sy = headY - s * 22 * growScale;
                const sx = w / 2 + Math.sin(time * 12 + s * 0.6) * 14;
                ctx.fillStyle = s === 0 ? pal.core : pal.body;
                ctx.strokeStyle = pal.border;
                ctx.lineWidth = 3;
                ctx.shadowColor = nextStage.specialClusterColor;
                ctx.shadowBlur = t > 0.45 ? 18 : 4;
                ctx.beginPath();
                ctx.arc(sx, sy, (21 - s * 1.4) * growScale, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
        }

        // Cinematic Letterbox Bars & Narrative Title Card
        ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
        ctx.fillRect(0, 0, w, 68);
        ctx.fillRect(0, h - 84, w, 84);

        ctx.textAlign = "center";
        ctx.font = "900 22px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#fbbf24";
        ctx.fillText(cutsceneState.title || "EVOLUTION BREAKTHROUGH!", w / 2, 42);

        ctx.font = "600 15px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(cutsceneState.caption || "", w / 2, h - 48);

        ctx.font = "bold 13px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#34d399";
        ctx.fillText(cutsceneState.nextTitle || "", w / 2, h - 22);

        ctx.restore();
    }
};