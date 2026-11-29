// ============================================================================
// SPORELING v5.3: CRAZYGAMES SDK v3 HARNESS & PROCEDURAL WEB AUDIO SYNTH
// File: js/1-sdk-audio.js (100% COMPLETE FILE)
// ============================================================================

window.SDK = {
    cgSdk: null,
    adCooldown: 0,
    cooldownTimer: null,

    async init() {
        try {
            if (window.CrazyGames && window.CrazyGames.SDK) {
                await window.CrazyGames.SDK.init();
                this.cgSdk = window.CrazyGames.SDK;
            }
        } catch (e) {}

        if (!this.cooldownTimer) {
            this.cooldownTimer = setInterval(() => {
                if (this.adCooldown > 0) this.adCooldown = Math.max(0, this.adCooldown - 1);
            }, 1000);
        }
    },

    gameplayStart() {
        try { if (this.cgSdk && this.cgSdk.game) this.cgSdk.game.gameplayStart(); } catch (e) {}
    },

    gameplayStop() {
        try { if (this.cgSdk && this.cgSdk.game) this.cgSdk.game.gameplayStop(); } catch (e) {}
    },

    happyTime() {
        try { if (this.cgSdk && this.cgSdk.game) this.cgSdk.game.happyTime(); } catch (e) {}
    },

    showRewardedAd(onReward) {
        if (this.adCooldown > 0) {
            if (window.GameMain && window.GameMain.state && window.GameCombat) {
                window.GameCombat.addPopup(
                    window.GameMain.state,
                    window.GameMain.state.player.x,
                    window.GameMain.state.player.y - 30,
                    `⏳ AD COOLDOWN (${this.adCooldown}s)`,
                    "Wait briefly before next ad bonus",
                    "#fbbf24"
                );
            }
            return;
        }

        this.gameplayStop();
        const finishAd = (rewarded) => {
            if (window.AudioSys) window.AudioSys.resume();
            if (rewarded) {
                this.adCooldown = 45;
                if (window.AudioSys) window.AudioSys.playEvolve();
                if (typeof onReward === "function") onReward();
            }
        };

        if (this.cgSdk && this.cgSdk.ad) {
            try {
                this.cgSdk.ad.requestAd("rewarded", {
                    adStarted: () => { if (window.AudioSys) window.AudioSys.suspend(); },
                    adFinished: () => finishAd(true),
                    adError: () => finishAd(true) // Fallback grant in local/dev testing
                });
            } catch (e) {
                finishAd(true);
            }
        } else {
            finishAd(true);
        }
    }
};

window.AudioSys = {
    ctx: null,
    muted: false,

    init() {
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) this.suspend();
            else this.resume();
        });
    },

    ensure() {
        if (this.muted) return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    },

    suspend() {
        if (this.ctx && this.ctx.state === "running") {
            this.ctx.suspend().catch(() => {});
        }
    },

    resume() {
        if (!this.muted && this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
    },

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) this.suspend();
        else this.resume();
        return this.muted;
    },

    tone(f1, f2, dur, type = "sine", vol = 0.10) {
        const c = this.ensure();
        if (!c) return;
        try {
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(f1, c.currentTime);
            if (f2) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), c.currentTime + dur);
            }
            gain.gain.setValueAtTime(vol, c.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start();
            osc.stop(c.currentTime + dur);
        } catch (e) {}
    },

    playEat() {
        this.tone(340, 680, 0.07, "sine", 0.08);
    },

    playHit() {
        this.tone(190, 58, 0.15, "sawtooth", 0.14);
    },

    playDash() {
        this.tone(260, 95, 0.22, "sawtooth", 0.15);
    },

    playAcid() {
        this.tone(660, 190, 0.13, "sawtooth", 0.10);
    },

    playEvolve() {
        const notes = [440, 554, 659, 880, 1108];
        notes.forEach((f, i) => {
            setTimeout(() => this.tone(f, f * 1.12, 0.16, "triangle", 0.11), i * 60);
        });
    },

    playBossWarn() {
        const notes = [140, 105, 82];
        notes.forEach((f, i) => {
            setTimeout(() => this.tone(f, f * 0.72, 0.32, "sawtooth", 0.16), i * 220);
        });
    }
};