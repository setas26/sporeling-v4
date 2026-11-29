// ============================================================================
// SPORELING v5.1: DNA EVOLUTION SHOP, OBJECTIVE HUD & 60FPS CONTROLLER
// File: js/5-editor-main.js — PART 1 OF 2 (PASTE THIS FIRST)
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
        stageKills: 0,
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
            xpToNext: 75,
            dna: 30, // Starter DNA so you can buy your first organ or save for Thorn Piercer!
            upgradeCount: 0,
            combatPowerTier: 1,
            hp: 100,
            maxHp: 100,
            hpRegen: 1.2,
            biteDmg: 16,
            moveSpeed: 154,
            drillPower: 1.0,
            armorReduction: 0,
            dnaHarvestMult: 1.0,
            baseRadius: 16,
            x: 500,
            y: 500,
            angle: 0,
            paletteId: "emerald",
            morphologyId: "segmented",
            unlockedMorphologies: ["segmented"],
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
            hazardTimer: 0,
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
        window.GameCombat.recalcPlayerStats(this.state.player);
        this.buildCustomizerUI();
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
            if ((k === "e" || k === "c") && (this.state.mode === "playing" || this.state.mode === "menu")) {
                e.preventDefault();
                if (this.state.mode === "playing") {
                    this.openEditorModal(true);
                } else {
                    this.closeEditorModal();
                }
            }
        });

        window.addEventListener("keyup", (e) => {
            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            this.input.keys[k] = false;
        });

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

        const skillBanner = document.getElementById("hud-skill-banner");
        if (skillBanner) {
            skillBanner.addEventListener("click", () => {
                if (this.state.mode === "playing") {
                    window.GameCombat.triggerActiveSkill(this.state);
                }
            });
        }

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
    // 2. DNA EVOLUTION SHOP & MORPHOLOGY / ORGAN CUSTOMIZER UI
    // ------------------------------------------------------------------------
    buildCustomizerUI() {
        const p = this.state.player;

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

        // Inject Live DNA Wallet & Combat Power Banner into Modal if not present
        const modalCard = document.querySelector(".burrow-modal-card");
        const previewCanvas = document.getElementById("preview-canvas");
        if (modalCard && previewCanvas && !document.getElementById("modal-dna-banner")) {
            const banner = document.createElement("div");
            banner.id = "modal-dna-banner";
            banner.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:rgba(16,185,129,0.16);border:1.5px solid #10b981;border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:12px;font-weight:800;color:#ecfdf5;";
            modalCard.insertBefore(banner, previewCanvas.nextSibling);
        }

        this.refreshModalAll();

        // Rewarded Ad Boost Button (+120 DNA + 150 XP)
        const btnAdBoost = document.getElementById("btn-ad-boost");
        if (btnAdBoost) {
            btnAdBoost.textContent = "🎁 Watch Short Ad: +120 🧬 DNA & +150 Evolution XP";
            btnAdBoost.addEventListener("click", () => {
                if (!window.PortalSDK) return;
                window.PortalSDK.requestRewardedAd(() => {
                    p.dna += 120;
                    window.GameCombat.grantXP(this.state, 150);
                    window.GameCombat.recalcPlayerStats(p);
                    this.refreshModalAll();
                    if (window.GameAudio) window.GameAudio.playSFX("evolve");
                });
            });
        }

        const btnStart = document.getElementById("btn-start-game");
        if (btnStart) {
            btnStart.addEventListener("click", () => this.closeEditorModal());
        }

        const btnReviveAd = document.getElementById("btn-revive-ad");
        if (btnReviveAd) {
            btnReviveAd.addEventListener("click", () => {
                if (!window.PortalSDK) return;
                window.PortalSDK.requestRewardedAd(() => {
                    p.hp = p.maxHp;
                    p.dna += 60;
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
    },refreshModalAll() {
        const p = this.state.player;
        window.GameCombat.recalcPlayerStats(p);

        const banner = document.getElementById("modal-dna-banner");
        if (banner) {
            const cfg = window.GameData.STAGES[this.state.stageIndex] || window.GameData.STAGES[0];
            banner.innerHTML = `
                <span>🧬 DNA AVAILABLE: <strong style="color:#34d399;font-size:14px;">${p.dna}</strong></span>
                <span>⚔️ Bite: <strong style="color:#fbbf24">${p.biteDmg}</strong> • ❤️ HP: <strong>${p.maxHp}</strong> • 🛡️ Tier: <strong>${p.combatPowerTier}</strong></span>
                <span>🎯 Stage Upgrades: <strong style="color:${p.upgradeCount >= cfg.reqUpgrades ? '#34d399' : '#f87171'}">${p.upgradeCount}/${cfg.reqUpgrades}</strong></span>
            `;
        }

        this.renderMorphologyGrid();
        this.renderPaletteGrid();
        this.renderMouthGrid();
        this.renderSegmentSlotsUI();
    },

    renderMorphologyGrid() {
        const grid = document.getElementById("morph-grid");
        if (!grid) return;
        grid.innerHTML = "";
        const p = this.state.player;
        const morphs = window.GameData.MORPHOLOGIES;

        morphs.forEach((m, idx) => {
            const isUnlocked = p.unlockedMorphologies.includes(m.id) || m.dnaCost === 0;
            const isSelected = p.morphologyId === m.id;
            const canAfford = p.dna >= m.dnaCost;

            const card = document.createElement("button");
            card.className = "morph-card" + (isSelected ? " active" : "");
            if (!isUnlocked && !canAfford) {
                card.style.opacity = "0.55";
            }

            const statusBadge = isSelected
                ? `<div style="font-size:9px;color:#34d399;font-weight:800;">✓ EQUIPPED</div>`
                : (isUnlocked
                    ? `<div style="font-size:9px;color:#93c5fd;font-weight:800;">UNLOCKED</div>`
                    : `<div style="font-size:9px;color:${canAfford ? '#fbbf24' : '#f87171'};font-weight:800;">🔒 ${m.dnaCost} 🧬</div>`);

            card.innerHTML = `
                <div class="morph-icon">${m.icon}</div>
                <div class="morph-name">${m.name}</div>
                ${statusBadge}
            `;
            card.title = `${m.name} (Tier ${m.tier}): ${m.desc}`;

            card.addEventListener("click", () => {
                if (isUnlocked) {
                    p.morphologyId = m.id;
                } else if (p.dna >= m.dnaCost) {
                    p.dna -= m.dnaCost;
                    p.unlockedMorphologies.push(m.id);
                    p.morphologyId = m.id;
                    if (window.GameAudio) window.GameAudio.playSFX("evolve");
                } else {
                    const countLabel = document.getElementById("morph-count-label");
                    if (countLabel) {
                        countLabel.innerHTML = `<span style="color:#f87171">Need ${m.dnaCost} 🧬 DNA to unlock ${m.name}! (Eat pulp/bugs)</span>`;
                    }
                    return;
                }

                const countLabel = document.getElementById("morph-count-label");
                if (countLabel) countLabel.textContent = `Tier ${m.tier}/${morphs.length} • ${m.desc}`;
                this.refreshModalAll();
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
                this.refreshModalAll();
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
            if (org.id === "none") return;
            const ob = document.createElement("button");
            const curOrgan = p.segmentOrgans[this.state.selectedSlotIndex] || "none";
            const isEquippedHere = curOrgan === org.id;
            const cost = org.dnaCost || 25;
            const canAfford = p.dna >= cost;

            ob.className = "organ-choice-btn" + (isEquippedHere ? " active" : "");
            if (!isEquippedHere && !canAfford) ob.style.opacity = "0.55";

            ob.innerHTML = `
                <span>${org.icon} ${org.name} <strong style="color:${canAfford ? '#34d399' : '#f87171'}">(${cost} 🧬)</strong></span>
                <small>${org.desc}</small>
            `;
            ob.addEventListener("click", () => {
                if (isEquippedHere) return;
                if (p.dna < cost) return;

                p.dna -= cost;
                p.segmentOrgans[this.state.selectedSlotIndex] = org.id;

                // Automatically move selection to the next empty segment slot for fast upgrading!
                for (let next = 1; next < p.segments.length; next++) {
                    if (!p.segmentOrgans[next] || p.segmentOrgans[next] === "none") {
                        this.state.selectedSlotIndex = next;
                        break;
                    }
                }

                this.refreshModalAll();
                if (window.GameAudio) window.GameAudio.playSFX("evolve");
            });
            pickerWrap.appendChild(ob);
        });
    },

    openEditorModal(isMidGame) {
        this.state.mode = "menu";
        if (window.PortalSDK) window.PortalSDK.GameplayStop();
        this.refreshModalAll();
        const btnStart = document.getElementById("btn-start-game");
        if (btnStart) {
            btnStart.textContent = isMidGame ? "🔥 APPLY DNA UPGRADES & RESUME BURROWING" : "🍏 HATCH INSIDE THE APPLE & BURROW";
        }
        document.getElementById("editor-modal").classList.remove("hidden");
    },

    closeEditorModal() {
        if (window.GameAudio) {
            window.GameAudio.resumeContext();
            window.GameAudio.playSFX("evolve");
        }
        if (window.PortalSDK) window.PortalSDK.GameplayStart();
        document.getElementById("editor-modal").classList.add("hidden");
        this.state.mode = "playing";
    },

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
    // 3. UPDATE TOP HUD WITH DNA COUNTER & 3-PART BOSS OBJECTIVE CHECKLIST
    // ------------------------------------------------------------------------
    updateHUD() {
        const p = this.state.player;
        const cfg = window.GameData.STAGES[this.state.stageIndex] || window.GameData.STAGES[0];

        const elName = document.getElementById("hud-name-lv");
        if (elName) elName.textContent = `🐛 ${p.name} Lv.${p.level} (Tier ${p.combatPowerTier})`;

        const elDepth = document.getElementById("hud-depth");
        if (elDepth) elDepth.textContent = `🧬 ${p.dna} DNA • 🧭 ${this.state.currentDepthMeters}m`;

        const xpPct = Math.min(100, Math.round((this.state.stageXP / cfg.targetXP) * 100));
        const killsTxt = `${Math.min(cfg.reqKills, this.state.stageKills)}/${cfg.reqKills}`;
        const upgTxt = `${Math.min(cfg.reqUpgrades, p.upgradeCount)}/${cfg.reqUpgrades}`;

        const elStratum = document.getElementById("hud-stratum");
        if (elStratum) {
            elStratum.textContent = this.state.bossSpawned
                ? `⚠️ SLAY ${cfg.name} BOSS!`
                : `${cfg.name} • XP ${xpPct}% • Kills ${killsTxt} • Upgrades ${upgTxt}`;
        }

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

        const btnEvolve = document.getElementById("btn-open-evolve");
        if (btnEvolve) {
            if (p.dna >= 25) {
                btnEvolve.textContent = `🧬 EVOLVE [E] (${p.dna} DNA!)`;
                btnEvolve.style.background = "#15803d";
                btnEvolve.style.borderColor = "#4ade80";
            } else {
                btnEvolve.textContent = `🧬 Evolve [E] (${p.dna} DNA)`;
                btnEvolve.style.background = "rgba(24, 18, 12, 0.92)";
                btnEvolve.style.borderColor = "#f59e0b";
            }
        }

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

    loop(timestamp) {
        const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
        this.lastTime = timestamp;
        this.elapsedTime += dt;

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
                const nextIdx = this.state.cutscene.toStageIdx;
                this.state.player.hp = this.state.player.maxHp;
                window.GameCombat.initStageWorld(this.state, nextIdx);
                this.state.mode = "playing";
            }
        }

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