// ============================================================================
// SPORELING v5.0: WASD/TOUCH CONTROLLER, DEEP BURROW UI & 60FPS MAIN LOOP
// File: js/5-editor-main.js
// ============================================================================

window.GameMain = {
    canvas: null,
    ctx: null,
    previewCanvas: null,
    previewCtx: null,
    lastTime: 0,
    elapsedTime: 0,

    input: {
        keys: {},
        pointerActive: false,
        pointerScreenX: 0,
        pointerScreenY: 0,
        pointerWorldX: 0,
        pointerWorldY: 0
    },

    state: {
        mode: "menu", // 'menu', 'playing', 'cutscene', 'gameover'
        stageIndex: 0,
        stageXP: 0,
        currentDepthMeters: 0,
        score: 0,
        gridCols: 44,
        gridRows: 44,
        tileSize: 48,
        grid: [],
        foods: [],
        enemies: [],
        projectiles: [],
        particles: [],
        popups: [],
        bossSpawned: false,
        harpoon: { active: false, x: 0, y: 0, timer: 0 },
        camera: { x: 0, y: 0, zoom: 1.0 },
        cutscene: {
            active: false,
            progress: 0,
            duration: 3.8,
            fromStageIdx: 0,
            toStageIdx: 1,
            type: "apple_fall",
            title: "",
            caption: "",
            nextTitle: ""
        },
        selectedSlotIndex: 1,
        player: {
            name: "Apple Burrower",
            level: 1,
            xp: 0,
            xpToNext: 65,
            hp: 100,
            maxHp: 100,
            hpRegen: 1.5,
            biteDmg: 18,
            moveSpeed: 160,
            drillPower: 1.0,
            baseRadius: 16,
            x: 500,
            y: 500,
            angle: 0,
            paletteId: "emerald",
            morphologyId: "segmented",
            mouthId: "crusher",
            segmentOrgans: ["none", "none", "none", "none", "none", "none"],
            segments: [
                { x: 500, y: 500 },
                { x: 484, y: 500 },
                { x: 468, y: 500 },
                { x: 452, y: 500 },
                { x: 436, y: 500 },
                { x: 420, y: 500 }
            ],
            skillCooldown: 0,
            dashTimer: 0,
            biteTimer: 0,
            buffTimer: 0,
            buffName: "",
            buffType: ""
        }
    },

    init() {
        this.canvas = document.getElementById("game-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.previewCanvas = document.getElementById("preview-canvas");
        if (this.previewCanvas) {
            this.previewCtx = this.previewCanvas.getContext("2d");
        }

        window.addEventListener("resize", () => this.resize());
        this.resize();

        if (window.PortalSDK) window.PortalSDK.init();
        if (window.GameAudio) window.GameAudio.init();

        this.bindInputs();
        this.buildCustomizerUI();

        window.GameCombat.recalcPlayerStats(this.state.player);
        window.GameCombat.initStageWorld(this.state, 0);

        this.lastTime = performance.now();
        requestAnimationFrame((ts) => this.loop(ts));
    },

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    // ------------------------------------------------------------------------
    // 1. HYBRID CONTROLS: WASD / ARROWS + SPACE + MOBILE TOUCH / MOUSE DRAG
    // ------------------------------------------------------------------------
    bindInputs() {
        window.addEventListener("keydown", (e) => {
            if (document.activeElement && document.activeElement.tagName === "INPUT") return;

            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            this.input.keys[k] = true;

            if (e.code === "Space" && this.state.mode === "playing") {
                e.preventDefault();
                window.GameCombat.triggerActiveSkill(this.state);
            }
            if ((k === "e" || k === "c") && this.state.mode === "playing") {
                this.openEditorModal(true);
            }
        });

        window.addEventListener("keyup", (e) => {
            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            this.input.keys[k] = false;
        });

        // Mouse & Touch Steering (Hold Left-Click or Touch-Drag to steer on mobile/laptop)
        const updatePointer = (clientX, clientY) => {
            this.input.pointerScreenX = clientX;
            this.input.pointerScreenY = clientY;
            const zoom = this.state.camera.zoom || 1.0;
            this.input.pointerWorldX = this.state.camera.x + (clientX - this.canvas.width / 2) / zoom;
            this.input.pointerWorldY = this.state.camera.y + (clientY - this.canvas.height / 2) / zoom;
        };

        this.canvas.addEventListener("pointerdown", (e) => {
            if (this.state.mode !== "playing") return;
            if (e.button === 2) {
                e.preventDefault();
                window.GameCombat.triggerActiveSkill(this.state);
                return;
            }
            this.input.pointerActive = true;
            updatePointer(e.clientX, e.clientY);
        });

        window.addEventListener("pointermove", (e) => {
            if (this.input.pointerActive) {
                updatePointer(e.clientX, e.clientY);
            }
        });

        window.addEventListener("pointerup", () => {
            this.input.pointerActive = false;
        });

        this.canvas.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (this.state.mode === "playing") {
                window.GameCombat.triggerActiveSkill(this.state);
            }
        });

        // Bottom Tectonic Dash Banner Click (Mobile & Desktop)
        const skillBanner = document.getElementById("hud-skill-banner");
        if (skillBanner) {
            skillBanner.addEventListener("click", () => {
                if (this.state.mode === "playing") {
                    window.GameCombat.triggerActiveSkill(this.state);
                }
            });
        }

        // Top HUD Buttons
        const btnEvolve = document.getElementById("btn-open-evolve");
        if (btnEvolve) {
            btnEvolve.addEventListener("click", () => this.openEditorModal(true));
        }

        const btnMute = document.getElementById("btn-mute");
        if (btnMute) {
            btnMute.addEventListener("click", () => {
                if (!window.GameAudio) return;
                const muted = window.GameAudio.toggleMute();
                btnMute.textContent = muted ? "🔇" : "🔊";
            });
        }
    },

    // ------------------------------------------------------------------------
    // 2. DEEP BURROW START & EVOLUTION MODAL UI BUILDER
    // ------------------------------------------------------------------------
    buildCustomizerUI() {
        const p = this.state.player;

        // Creature Name Input & Randomizer
        const nameInput = document.getElementById("inp-creature-name");
        if (nameInput) {
            nameInput.value = p.name;
            nameInput.addEventListener("input", (e) => {
                p.name = e.target.value.trim() || "Shadow Burrower";
            });
        }

        const btnRandom = document.getElementById("btn-random-name");
        if (btnRandom) {
            btnRandom.addEventListener("click", () => {
                const list = window.GameData.RANDOM_NAMES;
                const pick = list[Math.floor(Math.random() * list.length)];
                p.name = pick;
                if (nameInput) nameInput.value = pick;
                if (window.GameAudio) window.GameAudio.playSFX("click");
            });
        }

        this.renderMorphologyGrid();
        this.renderPaletteGrid();
        this.renderMouthGrid();
        this.renderSegmentSlotsUI();

        // Rewarded Ad Boost Button
        const btnAdBoost = document.getElementById("btn-ad-boost");
        if (btnAdBoost) {
            btnAdBoost.addEventListener("click", () => {
                if (!window.PortalSDK) return;
                window.PortalSDK.requestRewardedAd(() => {
                    window.GameCombat.grantXP(this.state, 160);
                    for (let i = 1; i < p.segmentOrgans.length; i++) {
                        if (p.segmentOrgans[i] === "none") p.segmentOrgans[i] = "spikes";
                    }
                    window.GameCombat.recalcPlayerStats(p);
                    this.renderSegmentSlotsUI();
                });
            });
        }

        // Start / Resume Burrowing Button
        const btnStart = document.getElementById("btn-start-game");
        if (btnStart) {
            btnStart.addEventListener("click", () => {
                if (window.GameAudio) {
                    window.GameAudio.resumeContext();
                    window.GameAudio.playSFX("evolve");
                }
                if (window.PortalSDK) window.PortalSDK.GameplayStart();
                document.getElementById("editor-modal").classList.add("hidden");
                this.state.mode = "playing";
            });
        }

        // Game Over Buttons
        const btnReviveAd = document.getElementById("btn-revive-ad");
        if (btnReviveAd) {
            btnReviveAd.addEventListener("click", () => {
                if (!window.PortalSDK) return;
                window.PortalSDK.requestRewardedAd(() => {
                    p.hp = p.maxHp;
                    p.dashTimer = 1.5;
                    document.getElementById("gameover-modal").classList.add("hidden");
                    this.state.mode = "playing";
                    window.PortalSDK.GameplayStart();
                });
            });
        }

        const btnRetryStage = document.getElementById("btn-retry-stage");
        if (btnRetryStage) {
            btnRetryStage.addEventListener("click", () => {
                p.hp = p.maxHp;
                window.GameCombat.initStageWorld(this.state, this.state.stageIndex);
                document.getElementById("gameover-modal").classList.add("hidden");
                this.state.mode = "playing";
                if (window.PortalSDK) window.PortalSDK.GameplayStart();
            });
        }
    },

    renderMorphologyGrid() {
        const grid = document.getElementById("morph-grid");
        if (!grid) return;
        grid.innerHTML = "";
        const p = this.state.player;
        const morphs = window.GameData.MORPHOLOGIES;

        morphs.forEach((m, idx) => {
            const card = document.createElement("button");
            card.className = "morph-card" + (p.morphologyId === m.id ? " active" : "");
            card.innerHTML = `
                <div class="morph-icon">${m.icon}</div>
                <div class="morph-name">${m.name}</div>
            `;
            card.title = m.desc;
            card.addEventListener("click", () => {
                p.morphologyId = m.id;
                const countLabel = document.getElementById("morph-count-label");
                if (countLabel) countLabel.textContent = `${idx + 1} / ${morphs.length} • ${m.desc}`;
                window.GameCombat.recalcPlayerStats(p);
                this.renderMorphologyGrid();
                if (window.GameAudio) window.GameAudio.playSFX("click");
            });
            grid.appendChild(card);
        });
    },

    renderPaletteGrid() {
        const grid = document.getElementById("palette-grid");
        if (!grid) return;
        grid.innerHTML = "";
        const p = this.state.player;

        window.GameData.PALETTES.forEach((pal) => {
            const btn = document.createElement("button");
            btn.className = "palette-pill" + (p.paletteId === pal.id ? " active" : "");
            btn.innerHTML = `<span class="pal-dot" style="background:${pal.body};border-color:${pal.core}"></span><span>${pal.name}</span>`;
            btn.addEventListener("click", () => {
                p.paletteId = pal.id;
                this.renderPaletteGrid();
                if (window.GameAudio) window.GameAudio.playSFX("click");
            });
            grid.appendChild(btn);
        });
    },

    renderMouthGrid() {
        const grid = document.getElementById("mouth-grid");
        if (!grid) return;
        grid.innerHTML = "";
        const p = this.state.player;

        window.GameData.MOUTHS.forEach((m) => {
            const btn = document.createElement("button");
            btn.className = "mouth-card" + (p.mouthId === m.id ? " active" : "");
            btn.innerHTML = `
                <div class="mouth-title">${m.name}</div>
                <div class="mouth-skill">⚡ ${m.skillName}</div>
                <div class="mouth-desc">${m.skillDesc}</div>
            `;
            btn.addEventListener("click", () => {
                p.mouthId = m.id;
                window.GameCombat.recalcPlayerStats(p);
                this.renderMouthGrid();
                if (window.GameAudio) window.GameAudio.playSFX("click");
            });
            grid.appendChild(btn);
        });
    },

    renderSegmentSlotsUI() {
        const slotsWrap = document.getElementById("segment-slots-grid");
        const pickerWrap = document.getElementById("organ-picker-grid");
        if (!slotsWrap || !pickerWrap) return;

        const p = this.state.player;
        slotsWrap.innerHTML = "";
        pickerWrap.innerHTML = "";

        for (let i = 1; i < p.segments.length; i++) {
            const organId = p.segmentOrgans[i] || "none";
            const organObj = window.GameData.SEGMENT_ORGANS.find(o => o.id === organId) || window.GameData.SEGMENT_ORGANS[0];
            const slotBtn = document.createElement("button");
            slotBtn.className = "seg-slot-btn" + (this.state.selectedSlotIndex === i ? " active" : "");
            slotBtn.innerHTML = `<span>S${i}</span><strong>${organObj.icon}</strong>`;
            slotBtn.addEventListener("click", () => {
                this.state.selectedSlotIndex = i;
                this.renderSegmentSlotsUI();
            });
            slotsWrap.appendChild(slotBtn);
        }

        window.GameData.SEGMENT_ORGANS.forEach((org) => {
            const ob = document.createElement("button");
            const curOrgan = p.segmentOrgans[this.state.selectedSlotIndex] || "none";
            ob.className = "organ-choice-btn" + (curOrgan === org.id ? " active" : "");
            ob.innerHTML = `<span>${org.icon} ${org.name}</span><small>${org.desc}</small>`;
            ob.addEventListener("click", () => {
                p.segmentOrgans[this.state.selectedSlotIndex] = org.id;
                window.GameCombat.recalcPlayerStats(p);
                this.renderSegmentSlotsUI();
                if (window.GameAudio) window.GameAudio.playSFX("click");
            });
            pickerWrap.appendChild(ob);
        });
    },

    openEditorModal(isMidGame) {
        this.state.mode = "menu";
        if (window.PortalSDK) window.PortalSDK.GameplayStop();
        this.renderSegmentSlotsUI();
        const btnStart = document.getElementById("btn-start-game");
        if (btnStart) {
            btnStart.textContent = isMidGame ? "🔥 RESUME BURROWING" : "🍏 HATCH INSIDE THE APPLE & BURROW";
        }
        document.getElementById("editor-modal").classList.remove("hidden");
    },

    // ------------------------------------------------------------------------
    // 3. TRIGGER 3.8-SECOND STAGE TRANSITION CUTSCENE (APPLE FALL -> UNDERGROUND)
    // ------------------------------------------------------------------------
    triggerStageCompleteCutscene() {
        const curIdx = this.state.stageIndex;
        const cfg = window.GameData.STAGES[curIdx];
        const nextIdx = Math.min(window.GameData.STAGES.length - 1, curIdx + 1);

        this.state.mode = "cutscene";
        this.state.cutscene = {
            active: true,
            progress: 0,
            duration: 3.8,
            fromStageIdx: curIdx,
            toStageIdx: nextIdx,
            type: cfg.cutscene.type,
            title: cfg.cutscene.title,
            caption: cfg.cutscene.caption,
            nextTitle: cfg.cutscene.nextTitle
        };

        if (window.GameAudio) window.GameAudio.playSFX("evolve");
    },

    // ------------------------------------------------------------------------
    // 4. UPDATE TOP & BOTTOM HUD BARS
    // ------------------------------------------------------------------------
    updateHUD() {
        const p = this.state.player;
        const cfg = window.GameData.STAGES[this.state.stageIndex] || window.GameData.STAGES[0];

        const elName = document.getElementById("hud-name-lv");
        if (elName) elName.textContent = `🐛 ${p.name} Lv.${p.level}`;

        const elDepth = document.getElementById("hud-depth");
        if (elDepth) elDepth.textContent = `🧭 ${this.state.currentDepthMeters}m`;

        const pct = Math.min(100, Math.round((this.state.stageXP / cfg.targetXP) * 100));
        const elStratum = document.getElementById("hud-stratum");
        if (elStratum) elStratum.textContent = `${cfg.name} (${pct}%)`;

        const elBuff = document.getElementById("hud-buff");
        if (elBuff) {
            if (p.buffTimer > 0) {
                elBuff.style.display = "inline-flex";
                elBuff.textContent = `✨ BUFF: ${p.buffName} (${p.buffTimer.toFixed(1)}s)`;
            } else {
                elBuff.style.display = "none";
            }
        }

        const elScore = document.getElementById("hud-score");
        if (elScore) elScore.textContent = `🏆 ${this.state.score}`;

        const elHpFill = document.getElementById("hud-hp-fill");
        const elHpText = document.getElementById("hud-hp-text");
        if (elHpFill && elHpText) {
            const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
            elHpFill.style.width = `${hpPct}%`;
            elHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
        }

        // Bottom Active Skill Banner
        const mouth = window.GameData.MOUTHS.find(m => m.id === p.mouthId) || window.GameData.MOUTHS[0];
        const sTitle = document.getElementById("skill-banner-title");
        const sDesc = document.getElementById("skill-banner-desc");
        const sCd = document.getElementById("skill-banner-cd");
        if (sTitle) sTitle.textContent = `🔥 ${mouth.skillName}`;
        if (sDesc) sDesc.textContent = mouth.skillDesc;
        if (sCd) {
            sCd.textContent = p.skillCooldown > 0
                ? `COOLDOWN ${p.skillCooldown.toFixed(1)}s`
                : "SPACE / RIGHT-CLICK / TAP";
        }
    },

    // ------------------------------------------------------------------------
    // 5. MAIN 60FPS GAME & CUTSCENE LOOP
    // ------------------------------------------------------------------------
    loop(timestamp) {
        const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
        this.lastTime = timestamp;
        this.elapsedTime += dt;

        // Render live menu preview if modal is open
        if (this.state.mode === "menu" && this.previewCtx && this.previewCanvas) {
            const p = this.state.player;
            window.GameRenderer.renderMenuPreview(
                this.previewCtx,
                this.previewCanvas,
                p.paletteId,
                p.morphologyId,
                p.mouthId,
                p.segmentOrgans,
                this.elapsedTime
            );
        }

        if (this.state.mode === "playing") {
            window.GameCombat.updatePlayer(this.state, this.input, dt);
            window.GameCombat.updateCombatAndEntities(this.state, dt);

            if (this.state.player.hp <= 0) {
                this.state.player.hp = 0;
                this.state.mode = "gameover";
                if (window.PortalSDK) window.PortalSDK.GameplayStop();
                document.getElementById("gameover-modal").classList.remove("hidden");
            }
        } else if (this.state.mode === "cutscene") {
            this.state.cutscene.progress += dt / this.state.cutscene.duration;
            if (this.state.cutscene.progress >= 1.0) {
                // Advance to next underground stratum!
                const nextIdx = this.state.cutscene.toStageIdx;
                this.state.stageXP = 0;
                this.state.player.hp = this.state.player.maxHp;
                window.GameCombat.initStageWorld(this.state, nextIdx);
                this.state.mode = "playing";
            }
        }

        // Draw World or Cutscene
        if (this.state.mode === "cutscene") {
            window.GameRenderer.renderStageCutscene(
                this.ctx,
                this.canvas,
                this.state.cutscene,
                this.state.player,
                this.elapsedTime
            );
        } else {
            window.GameRenderer.renderWorld(this.ctx, this.canvas, this.state, this.elapsedTime);
        }

        this.updateHUD();
        requestAnimationFrame((ts) => this.loop(ts));
    }
};

window.addEventListener("DOMContentLoaded", () => {
    window.GameMain.init();
});