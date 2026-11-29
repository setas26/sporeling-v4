// ============================================================================
// SPORELING v5.1: FULL-DETAIL BIOMES, 9 ARTHROPOD SPECIES & 10 WORM GEOMETRIES
// File: js/3-renderer-map.js — PART 1 OF 2 (PASTE THIS FIRST)
// ============================================================================

window.GameRenderer = {
    ambientParticles: [],

    initParticles(count = 65) {
        this.ambientParticles = [];
        for (let i = 0; i < count; i++) {
            this.ambientParticles.push({
                x: (Math.random() - 0.5) * 2800,
                y: (Math.random() - 0.5) * 2800,
                r: 1.5 + Math.random() * 3.5,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.5) * 16,
                phase: Math.random() * Math.PI * 2
            });
        }
    },

    // ------------------------------------------------------------------------
    // 1. MAIN WORLD & DESTRUCTIBLE BIOME TILE GRID RENDERER
    // ------------------------------------------------------------------------
    renderWorld(ctx, canvas, state, time) {
        if (!this.ambientParticles.length) this.initParticles();

        const stageCfg = window.GameData.STAGES[state.stageIndex] || window.GameData.STAGES[0];
        const w = canvas.width;
        const h = canvas.height;
        const ts = state.tileSize;

        // Outer abyssal background
        ctx.fillStyle = stageCfg.bgOuter;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        const zoom = state.camera.zoom || 1.0;
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-state.camera.x, -state.camera.y);

        const mapW = state.gridCols * ts;
        const mapH = state.gridRows * ts;

        // Carved cavern background floor
        ctx.fillStyle = stageCfg.bgCavern;
        ctx.fillRect(0, 0, mapW, mapH);

        // Biome-Specific Cavern Backdrop Artwork
        this.drawBiomeBackdropArt(ctx, stageCfg, mapW, mapH, time);

        const viewLeft = state.camera.x - (w / 2) / zoom - 90;
        const viewRight = state.camera.x + (w / 2) / zoom + 90;
        const viewTop = state.camera.y - (h / 2) / zoom - 90;
        const viewBottom = state.camera.y + (h / 2) / zoom + 90;

        const c0 = Math.max(0, Math.floor(viewLeft / ts));
        const c1 = Math.min(state.gridCols - 1, Math.ceil(viewRight / ts));
        const r0 = Math.max(0, Math.floor(viewTop / ts));
        const r1 = Math.min(state.gridRows - 1, Math.ceil(viewBottom / ts));

        // Draw Grid Tiles (0 = tunnel, 1 = soft biome tile, 2 = hard core/rock, 3 = outer wall, 4 = hazard pool!)
        for (let r = r0; r <= r1; r++) {
            const row = state.grid[r];
            if (!row) continue;
            for (let c = c0; c <= c1; c++) {
                const cell = row[c];
                if (cell === 0) continue;

                const tx = c * ts;
                const ty = r * ts;

                if (cell === 4) {
                    this.drawHazardTile(ctx, tx, ty, ts, stageCfg, r, c, time);
                } else if (cell === 3) {
                    ctx.fillStyle = stageCfg.tilePeel;
                    ctx.fillRect(tx, ty, ts + 0.6, ts + 0.6);
                    if (stageCfg.id === 1) {
                        // Glossy red apple skin specular shine
                        ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
                        ctx.beginPath();
                        ctx.arc(tx + ts * 0.35, ty + ts * 0.35, ts * 0.18, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        ctx.strokeStyle = "rgba(0,0,0,0.4)";
                        ctx.lineWidth = 2;
                        ctx.strokeRect(tx + 2, ty + 2, ts - 4, ts - 4);
                    }
                } else if (cell === 2) {
                    this.drawHardTile(ctx, tx, ty, ts, stageCfg, r, c);
                } else {
                    this.drawBiomeSoftTile(ctx, tx, ty, ts, stageCfg, r, c, time);
                }
            }
        }

        // Ambient Floating Biome Spores / Embers / Juice Droplets
        ctx.fillStyle = stageCfg.ambientParticleColor;
        for (let i = 0; i < this.ambientParticles.length; i++) {
            const ap = this.ambientParticles[i];
            const px = (mapW * 0.5) + ap.x + Math.sin(time * 0.8 + ap.phase) * 35;
            const py = (mapH * 0.5) + ap.y + Math.cos(time * 0.8 + ap.phase) * 35;
            if (px < viewLeft || px > viewRight || py < viewTop || py > viewBottom) continue;
            ctx.beginPath();
            ctx.arc(px, py, ap.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw Nutrients & 5-Cap Glowing Mushroom Clusters
        for (let i = 0; i < state.foods.length; i++) {
            const f = state.foods[i];
            if (f.x < viewLeft || f.x > viewRight || f.y < viewTop || f.y > viewBottom) continue;
            this.drawNutrientItem(ctx, f, stageCfg, time);
        }

        // Draw Acid Spit Globes
        for (let i = 0; i < state.projectiles.length; i++) {
            const p = state.projectiles[i];
            ctx.save();
            ctx.fillStyle = p.color || "#a3e635";
            ctx.shadowColor = p.color || "#a3e635";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw 9 Distinct Arthropod / Bug Species & Stage Boss
        for (let i = 0; i < state.enemies.length; i++) {
            const e = state.enemies[i];
            if (e.x < viewLeft - 130 || e.x > viewRight + 130 || e.y < viewTop - 130 || e.y > viewBottom + 130) continue;
            this.drawBugEntity(ctx, e, state.player, time);
        }

        // Draw Blood Harpoon Tongue
        if (state.harpoon && state.harpoon.active) {
            ctx.save();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(state.player.x, state.player.y);
            ctx.lineTo(state.harpoon.x, state.harpoon.y);
            ctx.stroke();
            ctx.fillStyle = "#e11d48";
            ctx.beginPath();
            ctx.arc(state.harpoon.x, state.harpoon.y, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw Player Worm with 10 Radically Distinct Morphologies
        this.drawPlayerWorm(ctx, state.player, time);

        // Draw Floating Combat / DNA / Deflect Popups
        for (let i = 0; i < state.popups.length; i++) {
            const pop = state.popups[i];
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
            ctx.font = "bold 14px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = pop.color || "#4ade80";
            ctx.shadowColor = "#000";
            ctx.shadowBlur = 5;
            ctx.fillText(pop.text, pop.x, pop.y);
            if (pop.subText) {
                ctx.font = "600 11px 'Segoe UI', sans-serif";
                ctx.fillStyle = "#f1f5f9";
                ctx.fillText(pop.subText, pop.x, pop.y + 14);
            }
            ctx.restore();
        }

        // Draw Dig & Hit Particles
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

        // Subterranean Fog-of-War Vignette
        const hasSightBuff = state.player.buffTimer > 0 && state.player.buffType === "sight";
        const sightRadius = hasSightBuff ? Math.max(w, h) * 0.76 : Math.max(w, h) * 0.50;
        const grad = ctx.createRadialGradient(w / 2, h / 2, sightRadius * 0.36, w / 2, h / 2, sightRadius);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, stageCfg.id === 1 ? "rgba(25, 12, 4, 0.48)" : "rgba(4, 6, 10, 0.82)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        this.drawBossCompass(ctx, w, h, state, time);
    },

    // ------------------------------------------------------------------------
    // 2. BIOME BACKDROP ART, DISTINCT TILES & BUBBLING LAVA / HAZARD POOLS
    // ------------------------------------------------------------------------
    drawBiomeBackdropArt(ctx, stageCfg, mapW, mapH, time) {
        if (stageCfg.id === 1) {
            // Giant Woody Apple Stem & Green Orchard Leaf at the top of the Apple
            ctx.fillStyle = "#5c3a18";
            ctx.fillRect(mapW * 0.48, -95, 34, 140);
            ctx.fillStyle = "#22c55e";
            ctx.strokeStyle = "#14532d";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(mapW * 0.56, -45, 85, 32, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (stageCfg.id === 5) {
            // Glowing Tectonic Magma Fissure Lines across the cavern floor
            ctx.strokeStyle = "rgba(255, 77, 0, 0.25)";
            ctx.lineWidth = 6;
            for (let i = 1; i < 6; i++) {
                ctx.beginPath();
                ctx.moveTo(0, (mapH / 6) * i);
                ctx.lineTo(mapW * 0.5, (mapH / 6) * i + Math.sin(time + i) * 60);
                ctx.lineTo(mapW, (mapH / 6) * i);
                ctx.stroke();
            }
        }
    },

    drawBiomeSoftTile(ctx, tx, ty, ts, stageCfg, r, c, time) {
        const isAlt = (r + c) % 2 === 0;
        ctx.fillStyle = isAlt ? stageCfg.tilePrimary : stageCfg.tileSecondary;
        ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);

        ctx.strokeStyle = stageCfg.tileBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(tx, ty, ts, ts);

        const st = stageCfg.tileStyle;
        if (st === "apple_cells") {
            // Stage 1: Rounded Juicy Golden Apple Pulp Cells & Nectar Droplets
            ctx.fillStyle = "rgba(255, 250, 205, 0.36)";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.34, ty + ts * 0.36, ts * 0.23, 0, Math.PI * 2);
            ctx.arc(tx + ts * 0.72, ty + ts * 0.68, ts * 0.17, 0, Math.PI * 2);
            ctx.fill();
        } else if (st === "soil_roots") {
            // Stage 2: Deep Burrow Vertical Root Striations & Knotty Wood Fibers
            ctx.strokeStyle = "rgba(145, 185, 75, 0.24)";
            ctx.lineWidth = 1.5;
            const wave = ((r * 17 + c * 31) % 10) - 5;
            ctx.beginPath();
            ctx.moveTo(tx + ts * 0.32 + wave, ty);
            ctx.lineTo(tx + ts * 0.32 - wave, ty + ts);
            ctx.moveTo(tx + ts * 0.70 - wave, ty);
            ctx.lineTo(tx + ts * 0.70 + wave, ty + ts);
            ctx.stroke();

            if ((r * c) % 4 === 0) {
                ctx.strokeStyle = "#7c5329";
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.moveTo(tx, ty + 8);
                ctx.lineTo(tx + ts, ty + ts - 8);
                ctx.stroke();
            }
        } else if (st === "fungal_veins") {
            // Stage 3: Pulsing Bioluminescent Cyan Mycelium Networks
            ctx.strokeStyle = "rgba(0, 245, 212, 0.42)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tx + 4, ty + ts * 0.5);
            ctx.lineTo(tx + ts * 0.5, ty + ts * 0.25);
            ctx.lineTo(tx + ts - 4, ty + ts * 0.65);
            ctx.stroke();
            ctx.fillStyle = "#00f5d4";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.5, ty + ts * 0.25, 2.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (st === "crystal_geode") {
            // Stage 4: Faceted Amethyst Polygons & Shimmering Seams
            ctx.strokeStyle = "rgba(224, 170, 255, 0.42)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(tx + 6, ty + 6);
            ctx.lineTo(tx + ts - 6, ty + ts * 0.4);
            ctx.lineTo(tx + ts * 0.45, ty + ts - 6);
            ctx.closePath();
            ctx.stroke();
        } else if (st === "magma_basalt") {
            // Stage 5: Charred Volcanic Obsidian with Glowing Molten Lava Cracks
            ctx.strokeStyle = "#ff5400";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(tx, ty + ts * 0.45);
            ctx.lineTo(tx + ts * 0.52, ty + ts * 0.28);
            ctx.lineTo(tx + ts, ty + ts * 0.72);
            ctx.stroke();
        }
    },

    drawHardTile(ctx, tx, ty, ts, stageCfg, r, c) {
        ctx.fillStyle = stageCfg.tileHard;
        ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
        ctx.strokeStyle = "rgba(0,0,0,0.55)";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(tx + 2, ty + 2, ts - 4, ts - 4);

        if (stageCfg.id === 1) {
            // Glossy Dark Apple Seed Embedded in Woody Core Chamber
            ctx.fillStyle = "#2b1606";
            ctx.beginPath();
            ctx.ellipse(tx + ts / 2, ty + ts / 2, ts * 0.28, ts * 0.16, 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.25)";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.44, ty + ts * 0.44, 3, 0, Math.PI * 2);
            ctx.fill();
        } else if (stageCfg.id === 4) {
            // Protruding Amethyst Crystal Spike Block
            ctx.fillStyle = "#e0aaff";
            ctx.beginPath();
            ctx.moveTo(tx + 8, ty + ts - 6);
            ctx.lineTo(tx + ts * 0.5, ty + 6);
            ctx.lineTo(tx + ts - 8, ty + ts - 6);
            ctx.closePath();
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(tx + 8, ty + 8);
            ctx.lineTo(tx + ts - 8, ty + ts - 8);
            ctx.stroke();
        }
    },

    drawHazardTile(ctx, tx, ty, ts, stageCfg, r, c, time) {
        const bubble = Math.sin(time * 5 + r * 3 + c * 7) * 3.5;
        if (stageCfg.hazardType === "lava_pool") {
            // Stage 5: Bubbling Molten Lava Pool!
            ctx.fillStyle = "#b91c1c";
            ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
            ctx.fillStyle = "#ff5400";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.5, ty + ts * 0.5, ts * 0.38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.45, ty + ts * 0.48, Math.max(3, ts * 0.20 + bubble), 0, Math.PI * 2);
            ctx.fill();
        } else if (stageCfg.hazardType === "spore_pool") {
            // Stage 3: Bubbling Acid Spore Pool
            ctx.fillStyle = "#064e3b";
            ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
            ctx.fillStyle = "#00f5d4";
            ctx.beginPath();
            ctx.arc(tx + ts * 0.5, ty + ts * 0.5, Math.max(4, ts * 0.25 + bubble), 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Stage 4: Razor Crystal Floor Trap
            ctx.fillStyle = "#2e1065";
            ctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
            ctx.fillStyle = "#f0abfc";
            ctx.beginPath();
            ctx.moveTo(tx + 5, ty + ts - 4);
            ctx.lineTo(tx + ts * 0.32, ty + 6);
            ctx.lineTo(tx + ts * 0.62, ty + ts - 4);
            ctx.lineTo(tx + ts * 0.84, ty + 8);
            ctx.lineTo(tx + ts - 4, ty + ts - 4);
            ctx.fill();
        }
    },

    // ------------------------------------------------------------------------
    // 3. 5-CAP GLOWING MUSHROOM CLUSTERS & SOIL NUTRIENTS
    // ------------------------------------------------------------------------
    drawNutrientItem(ctx, f, stageCfg, time) {
        ctx.save();
        ctx.translate(f.x, f.y);
        const pulse = 1 + Math.sin(time * 4 + f.phase) * 0.09;
        ctx.scale(pulse, pulse);

        if (f.isSpecialCluster) {
            ctx.shadowColor = stageCfg.specialClusterColor;
            ctx.shadowBlur = 16;
            const offsets = [[-7, 4], [7, 4], [-4, -4], [5, -3], [0, -8]];
            for (let i = 0; i < offsets.length; i++) {
                const ox = offsets[i][0];
                const oy = offsets[i][1];
                ctx.fillStyle = "#e2e8f0";
                ctx.fillRect(ox - 1.5, oy, 3, 6);
                ctx.fillStyle = stageCfg.specialClusterColor;
                ctx.beginPath();
                ctx.arc(ox, oy, 5.5, Math.PI, 0);
                ctx.fill();
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(ox - 1.5, oy - 2.5, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            ctx.fillStyle = f.color || "#eab308";
            ctx.strokeStyle = "#422006";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, f.r * 1.25, f.r * 0.78, f.phase, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    },

    // ------------------------------------------------------------------------
    // 4. 9 FULL-DETAIL ARTHROPOD / BUG SPECIES & NUMERIC HP HUD
    // ------------------------------------------------------------------------
    drawBugEntity(ctx, e, player, time) {
        ctx.save();
        ctx.translate(e.x, e.y);

        if (e.aura || e.isBoss) {
            const auraRadius = e.size * 1.85;
            ctx.save();
            ctx.strokeStyle = e.isBoss ? "#f43f5e" : "#84cc16";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = e.isBoss ? "rgba(244, 63, 94, 0.11)" : "rgba(132, 204, 22, 0.11)";
            ctx.fill();
            ctx.restore();
        }

        // Dashed threat ring
        ctx.save();
        ctx.strokeStyle = (e.level >= player.level + 2) ? "rgba(239, 68, 68, 0.75)" : "rgba(248, 113, 113, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, e.size * 1.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(e.angle);
        const r = e.size;
        const walkSwing = Math.sin(time * 12 + e.idNum) * 0.28;

        switch (e.bodyType) {
            case "spider": this.drawSpiderBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "strider": this.drawStriderBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "beetle": this.drawBeetleBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "wasp": this.drawWaspBody(ctx, r, e.color, e.accent, time); break;
            case "centipede": this.drawCentipedeBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "mantis": this.drawMantisBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "scorpion": this.drawScorpionBody(ctx, r, e.color, e.accent, walkSwing); break;
            case "earwig": this.drawEarwigBody(ctx, r, e.color, e.accent, walkSwing); break;
            default: this.drawGrubBody(ctx, r, e.color, e.accent, walkSwing); break;
        }
        ctx.restore();

        this.drawBugHUD(ctx, e, player);
        ctx.restore();
    },

    drawSpiderBody(ctx, r, color, accent, swing) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(2, r * 0.11);
        ctx.lineCap = "round";
        for (let side = -1; side <= 1; side += 2) {
            for (let l = 0; l < 4; l++) {
                const baseAngle = side * (0.45 + l * 0.36) + swing * (l % 2 === 0 ? 1 : -1) * 0.4;
                const kneeX = Math.cos(baseAngle) * r * 0.95;
                const kneeY = Math.sin(baseAngle) * r * 0.95;
                const footX = Math.cos(baseAngle + side * 0.35) * r * 1.6;
                const footY = Math.sin(baseAngle + side * 0.35) * r * 1.6;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(kneeX, kneeY);
                ctx.lineTo(footX, footY);
                ctx.stroke();
            }
        }
        ctx.fillStyle = color;
        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.45, 0, r * 0.65, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(-r * 0.5, -r * 0.18, r * 0.14, 0, Math.PI * 2);
        ctx.arc(-r * 0.5, r * 0.18, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },

    drawStriderBody(ctx, r, color, accent, swing) {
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
        ctx.fillStyle = color;
        ctx.strokeStyle = "#083344";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.75, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },

    drawBeetleBody(ctx, r, color, accent, swing) {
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
        ctx.fillStyle = color;
        ctx.strokeStyle = "#1a2e05";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(r * 0.55, -r * 0.24);
        ctx.lineTo(r * 1.3, -r * 0.08);
        ctx.lineTo(r * 1.3, r * 0.08);
        ctx.lineTo(r * 0.55, r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    },

    drawWaspBody(ctx, r, color, accent, time) {
        ctx.fillStyle = color;
        ctx.strokeStyle = "#171717";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.35, 0, r * 0.65, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(-r * 0.65, -r * 0.32, r * 0.16, r * 0.64);
        ctx.fillRect(-r * 0.35, -r * 0.36, r * 0.16, r * 0.72);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(r * 0.42, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const wingFlap = Math.sin(time * 38) * 0.25;
        ctx.fillStyle = "rgba(255, 255, 255, 0.50)";
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.55, r * 0.24, -0.5 + wingFlap, 0, Math.PI * 2);
        ctx.ellipse(0, r * 0.55, r * 0.55, r * 0.24, 0.5 - wingFlap, 0, Math.PI * 2);
        ctx.fill();
    },drawCentipedeBody(ctx, r, color, accent, swing) {
        for (let s = 4; s >= 0; s--) {
            const sx = (1.5 - s) * r * 0.45;
            const sy = Math.sin(swing * 3 + s) * r * 0.12;
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(sx, sy - r * 0.82);
            ctx.lineTo(sx, sy + r * 0.82);
            ctx.stroke();

            ctx.fillStyle = s === 0 ? accent : color;
            ctx.strokeStyle = "#0f172a";
            ctx.beginPath();
            ctx.ellipse(sx, sy, r * 0.35, r * 0.44, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    },

    drawMantisBody(ctx, r, color, accent, swing) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.5;
        for (let side = -1; side <= 1; side += 2) {
            ctx.beginPath();
            ctx.moveTo(r * 0.2, side * r * 0.25);
            ctx.lineTo(r * 0.98, side * (r * 0.78 + swing * 8));
            ctx.lineTo(r * 0.45, side * r * 0.2);
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.strokeStyle = "#3b0764";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, 0, r * 0.75, r * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(r * 0.78, 0);
        ctx.lineTo(r * 0.25, -r * 0.44);
        ctx.lineTo(r * 0.25, r * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    },

    drawScorpionBody(ctx, r, color, accent, swing) {
        ctx.fillStyle = accent;
        ctx.strokeStyle = "#4c0519";
        ctx.lineWidth = 2;
        for (let side = -1; side <= 1; side += 2) {
            ctx.beginPath();
            ctx.arc(r * 0.78, side * r * 0.56, r * 0.34, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.74, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(-r * 0.88, swing * 6, r * 0.30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },

    drawEarwigBody(ctx, r, color, accent, swing) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(i * r * 0.3, -r * 0.75);
            ctx.lineTo(i * r * 0.3, r * 0.75);
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.strokeStyle = "#431407";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.78, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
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
        const lvDiff = e.level - player.level;
        const hasShield = lvDiff >= 2 && (player.combatPowerTier || 1) < Math.ceil(e.level * 0.45);
        ctx.textAlign = "center";

        if (e.aura) {
            ctx.font = "bold 10px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#38bdf8";
            ctx.fillText(`[${e.aura}]`, 0, topY - 26);
        }

        ctx.font = "600 10px 'Segoe UI', sans-serif";
        ctx.fillStyle = e.isBoss ? "#f43f5e" : (hasShield ? "#fca5a5" : "#4ade80");
        ctx.fillText(e.isBoss ? "APEX STRATUM BOSS" : (hasShield ? "🛡️ ARMORED THREAT (UPGRADE DNA)" : "Subterranean Prey"), 0, topY - 14);

        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.fillStyle = lvDiff >= 2 ? "#f87171" : (lvDiff >= 0 ? "#facc15" : "#a3e635");
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText(`${e.name} • Lv.${e.level}${hasShield ? " 🛡️" : ""}`, 0, topY - 1);
        ctx.shadowBlur = 0;

        const barW = Math.max(66, e.size * 2.2);
        const barH = 9;
        const hpPct = Math.max(0, Math.min(1, e.hp / e.maxHp));
        ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
        ctx.fillRect(-barW / 2, topY + 4, barW, barH);
        ctx.fillStyle = e.isBoss ? "#e11d48" : (lvDiff >= 2 ? "#ef4444" : "#f97316");
        ctx.fillRect(-barW / 2 + 1, topY + 5, (barW - 2) * hpPct, barH - 2);

        ctx.font = "bold 9px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(`${Math.ceil(e.hp)} / ${Math.ceil(e.maxHp)}`, 0, topY + 12);
    },

    // ------------------------------------------------------------------------
    // 5. 10 RADICALLY DISTINCT PLAYER WORM GEOMETRIES (UNIQUE BODIES & HEADS!)
    // ------------------------------------------------------------------------
    drawPlayerWorm(ctx, p, time) {
        const pal = window.GameData.PALETTES.find(x => x.id === p.paletteId) || window.GameData.PALETTES[0];
        const mId = p.morphologyId || "segmented";

        ctx.save();

        if (p.dashTimer > 0) {
            ctx.save();
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 24;
            ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.baseRadius * 1.95, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        for (let i = p.segments.length - 1; i >= 0; i--) {
            const seg = p.segments[i];
            const taper = 1 - (i / (p.segments.length * 1.35));
            const r = p.baseRadius * taper;
            const angle = i === 0 ? p.angle : Math.atan2(p.segments[i - 1].y - seg.y, p.segments[i - 1].x - seg.x);
            const wag = Math.sin(time * 13 + i * 0.75);
            const organ = p.segmentOrgans[i] || "none";

            ctx.save();
            ctx.translate(seg.x, seg.y);
            ctx.rotate(angle);

            // 1. LATERAL APPENDAGES (LEGS / WINGS / MANTA FINS / BONE TENTACLES / SAW SPIKES)
            ctx.strokeStyle = pal.accent;
            ctx.fillStyle = pal.accent;
            ctx.lineWidth = 2.5;

            if (mId === "venomous" || organ === "cilia") {
                for (let s = -1; s <= 1; s += 2) {
                    ctx.beginPath();
                    ctx.moveTo(0, s * r * 0.55);
                    ctx.lineTo(wag * 6, s * r * 1.45);
                    ctx.lineTo(-r * 0.55, s * r * 1.9);
                    ctx.stroke();
                }
            }
            if (mId === "hornet" && (i === 1 || i === 2)) {
                const flap = Math.sin(time * 38) * 0.32;
                ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
                for (let s = -1; s <= 1; s += 2) {
                    ctx.beginPath();
                    ctx.ellipse(-r * 0.2, s * r * 1.4, r * 1.25, r * 0.45, s * (0.48 + flap), 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            if (mId === "glowing" || organ === "gland") {
                ctx.fillStyle = pal.accent;
                for (let s = -1; s <= 1; s += 2) {
                    ctx.beginPath();
                    ctx.moveTo(r * 0.4, 0);
                    ctx.quadraticCurveTo(-r * 0.2, s * (r * 1.95 + wag * 6), -r * 0.95, s * r * 0.85);
                    ctx.fill();
                }
            }
            if (mId === "spiked" || organ === "spikes") {
                ctx.fillStyle = "#f8fafc";
                for (let s = -1; s <= 1; s += 2) {
                    ctx.beginPath();
                    ctx.moveTo(r * 0.35, s * r * 0.45);
                    ctx.lineTo(-r * 0.75, s * r * 1.85);
                    ctx.lineTo(-r * 0.4, s * r * 0.45);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                }
            }
            if (mId === "abyssal") {
                ctx.strokeStyle = "#94a3b8";
                for (let s = -1; s <= 1; s += 2) {
                    ctx.beginPath();
                    ctx.moveTo(0, s * r * 0.65);
                    ctx.quadraticCurveTo(-r * 0.6, s * r * 1.5, -r * 1.3 + wag * 8, s * r * 2.0);
                    ctx.stroke();
                }
            }
            if (mId === "hornet" && i === p.segments.length - 1) {
                // Sharp Rear Wasp Stinger on Tail Segment!
                ctx.fillStyle = "#171717";
                ctx.beginPath();
                ctx.moveTo(-r * 0.6, -r * 0.35);
                ctx.lineTo(-r * 2.1, 0);
                ctx.lineTo(-r * 0.6, r * 0.35);
                ctx.closePath();
                ctx.fill();
            }

            // 2. DISTINCT SEGMENT BODY GEOMETRY FOR EACH OF THE 10 MORPHOLOGIES
            ctx.fillStyle = pal.body;
            ctx.strokeStyle = pal.border;
            ctx.lineWidth = 2.5;

            if (mId === "armored" || organ === "chitin") {
                // Heavy Hexagonal Tank Carapace Plate
                ctx.beginPath();
                ctx.moveTo(r * 0.95, -r * 0.72);
                ctx.lineTo(r * 0.95, r * 0.72);
                ctx.lineTo(-r * 0.75, r * 1.18);
                ctx.lineTo(-r * 0.75, -r * 1.18);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (mId === "crystal") {
                // 6-Sided Diamond Quartz Shard Segment
                ctx.fillStyle = pal.core;
                ctx.beginPath();
                ctx.moveTo(r * 1.3, 0);
                ctx.lineTo(0, r * 1.12);
                ctx.lineTo(-r * 1.3, 0);
                ctx.lineTo(0, -r * 1.12);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (mId === "spiked") {
                // Jagged Saw-Tooth Predator Segment
                ctx.beginPath();
                ctx.moveTo(r * 1.22, 0);
                ctx.lineTo(-r * 0.88, r * 1.16);
                ctx.lineTo(-r * 0.48, 0);
                ctx.lineTo(-r * 0.88, -r * 1.16);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (mId === "abyssal") {
                // Skeletal Bone Ribcage & Spine Vertebra
                ctx.fillStyle = "#e2e8f0";
                ctx.strokeStyle = "#0f172a";
                ctx.fillRect(-r * 0.75, -r * 0.32, r * 1.5, r * 0.64);
                ctx.beginPath();
                ctx.ellipse(0, 0, r * 0.42, r * 1.25, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else if (mId === "magma") {
                // Cracked Volcanic Obsidian Boulder with Molten Lava Core
                ctx.fillStyle = "#1c1917";
                ctx.strokeStyle = "#ff5400";
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#ffbe0b";
                ctx.beginPath();
                ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
                ctx.fill();
            } else if (mId === "hornet") {
                // Black & Yellow Wasp Striped Abdomen Segment
                ctx.fillStyle = (i % 2 === 0) ? "#facc15" : "#171717";
                ctx.strokeStyle = "#422006";
                ctx.beginPath();
                ctx.ellipse(0, 0, r * 1.12, r * 0.92, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else {
                // Soft Caterpillar / Sea-Angel / Cosmic Dragon Segment
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                if (mId === "starlight") {
                    ctx.strokeStyle = "#fde047";
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.arc(0, 0, r * 1.38, time * 4 + i, time * 4 + i + Math.PI * 1.15);
                    ctx.stroke();
                }
            }

            // 3. DISTINCT HEAD JAWS, HORNS, DRILLS & EYES ON SEGMENT 0
            if (i === 0) {
                this.drawPlayerHeadDetails(ctx, r, p, pal, mId, time);
            }
            ctx.restore();
        }

        ctx.save();
        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#34d399";
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText(`🐛 ${p.name} (Lv.${p.level} • Tier ${p.combatPowerTier || 1})`, p.x, p.y - p.baseRadius - 15);
        ctx.restore();

        ctx.restore();
    },

    drawPlayerHeadDetails(ctx, r, p, pal, mId, time) {
        const bite = Math.abs(Math.sin(time * 8)) * 0.22 + (p.dashTimer > 0 ? 0.35 : 0);

        if (mId === "crystal") {
            // Spinning Diamond Drill-Cone Head!
            ctx.fillStyle = "#f3e8ff";
            ctx.strokeStyle = "#7e22ce";
            ctx.beginPath();
            ctx.moveTo(r * 1.9, 0);
            ctx.lineTo(r * 0.6, -r * 0.75);
            ctx.lineTo(r * 0.6, r * 0.75);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // Articulated Mandibles / Fangs
            ctx.fillStyle = (mId === "venomous") ? "#4ade80" : ((mId === "magma") ? "#ffbe0b" : "#f8fafc");
            ctx.strokeStyle = pal.border;
            ctx.lineWidth = 2;
            for (let side = -1; side <= 1; side += 2) {
                ctx.save();
                ctx.translate(r * 0.7, side * r * 0.42);
                ctx.rotate(side * (-0.25 + bite));
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(r * 0.9, -side * r * 0.22);
                ctx.lineTo(r * 0.25, side * r * 0.32);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        }

        // Eyes (6 Glowing Red Eyes for Bone Stalker, Compound Eyes for Hornet, Expressive Eyes for others)
        for (let side = -1; side <= 1; side += 2) {
            ctx.fillStyle = (mId === "abyssal" || mId === "magma") ? "#ef4444" : "#ffffff";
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
    // 6. BOSS COMPASS, MENU PREVIEW & FULL APPLE-FALL / STRATUM CUTSCENES
    // ------------------------------------------------------------------------
    drawBossCompass(ctx, w, h, state, time) {
        const boss = state.enemies.find(e => e.isBoss);
        if (!boss) return;
        const dx = boss.x - state.player.x;
        const dy = boss.y - state.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 320) return;

        const angle = Math.atan2(dy, dx);
        const radius = Math.min(w, h) * 0.36;
        const ax = w / 2 + Math.cos(angle) * radius;
        const ay = h / 2 + Math.sin(angle) * radius;

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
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

    renderMenuPreview(ctx, canvas, paletteId, morphologyId, mouthId, segmentOrgans, time) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.fillStyle = "#081c15";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(16, 185, 129, 0.12)";
        for (let x = 0; x < w; x += 24) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }

        const dummySegments = [];
        for (let i = 0; i < 8; i++) {
            dummySegments.push({
                x: w * 0.30 + i * 23,
                y: h * 0.53 + Math.sin(time * 5 + i * 0.65) * 14
            });
        }

        this.drawPlayerWorm(ctx, {
            x: dummySegments[0].x,
            y: dummySegments[0].y,
            angle: Math.PI + Math.cos(time * 5) * 0.2,
            baseRadius: 18,
            level: 1,
            combatPowerTier: 1,
            name: "Preview",
            paletteId,
            morphologyId,
            mouthId,
            segmentOrgans: segmentOrgans || [],
            segments: dummySegments,
            dashTimer: 0
        }, time);
    },

    renderStageCutscene(ctx, canvas, cutsceneState, player, time) {
        const w = canvas.width;
        const h = canvas.height;
        const t = Math.max(0, Math.min(1, cutsceneState.progress));

        ctx.save();
        if (cutsceneState.type === "apple_fall") {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
            skyGrad.addColorStop(0, "#1e3a2f");
            skyGrad.addColorStop(0.62, "#2d4f3e");
            skyGrad.addColorStop(0.62, "#3d2813");
            skyGrad.addColorStop(1, "#1c1208");
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            // Tree Branch & Leaf Canopy
            ctx.fillStyle = "#4a2c11";
            ctx.fillRect(0, h * 0.14, w * 0.58, 22);
            ctx.fillStyle = "#15803d";
            for (let i = 0; i < 6; i++) {
                ctx.beginPath();
                ctx.arc(w * 0.15 + i * 75, h * 0.12, 38, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = "#4d7c0f";
            ctx.fillRect(0, h * 0.61, w, 10);

            let appleX = w * 0.45;
            let appleY = h * 0.24;
            if (t < 0.30) appleX += Math.sin(t * 95) * 10;
            else if (t < 0.62) {
                const fallT = (t - 0.30) / 0.32;
                appleY = h * 0.24 + (fallT * fallT) * (h * 0.38);
            } else appleY = h * 0.62;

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
                ctx.fillStyle = "#dc2626";
                ctx.beginPath(); ctx.arc(-34, 6, 36, Math.PI * 0.8, Math.PI * 1.9); ctx.fill();
                ctx.beginPath(); ctx.arc(34, 6, 36, -Math.PI * 0.9, Math.PI * 0.2); ctx.fill();
                ctx.fillStyle = "#fde047";
                ctx.beginPath(); ctx.ellipse(0, 12, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            if (t >= 0.48) {
                const wormT = (t - 0.48) / 0.52;
                const dummySegs = [];
                for (let s = 0; s < 7; s++) {
                    const segT = Math.max(0, wormT - s * 0.045);
                    dummySegs.push({
                        x: appleX + Math.sin(segT * Math.PI) * 55,
                        y: (h * 0.56) + segT * (h * 0.38)
                    });
                }
                ctx.fillStyle = "rgba(10, 6, 3, 0.78)";
                ctx.fillRect(appleX - 24, h * 0.63, 68, Math.max(0, dummySegs[0].y - h * 0.63));
                this.drawPlayerWorm(ctx, Object.assign({}, player, {
                    x: dummySegs[0].x, y: dummySegs[0].y, angle: Math.PI / 2, segments: dummySegs
                }), time);
            }
        } else {
            const prevStage = window.GameData.STAGES[Math.max(0, cutsceneState.fromStageIdx)] || window.GameData.STAGES[0];
            const nextStage = window.GameData.STAGES[Math.min(window.GameData.STAGES.length - 1, cutsceneState.toStageIdx)] || prevStage;
            ctx.fillStyle = prevStage.tilePrimary;
            ctx.fillRect(0, 0, w, h * 0.52);
            ctx.fillStyle = nextStage.bgCavern;
            ctx.fillRect(0, h * 0.52, w, h * 0.48);

            const headY = h * 0.15 + t * (h * 0.72);
            ctx.fillStyle = "#090604";
            ctx.fillRect(w / 2 - 34, 0, 68, headY);

            const dummySegs = [];
            for (let s = 0; s < 8; s++) {
                dummySegs.push({
                    x: w / 2 + Math.sin(time * 12 + s * 0.6) * 14,
                    y: headY - s * 22
                });
            }
            this.drawPlayerWorm(ctx, Object.assign({}, player, {
                x: dummySegs[0].x, y: dummySegs[0].y, angle: Math.PI / 2, segments: dummySegs
            }), time);
        }

        ctx.fillStyle = "rgba(0, 0, 0, 0.84)";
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