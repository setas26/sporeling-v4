// ============================================================================
// MODULE 1: CRAZYGAMES SDK v3 HARNESS & PROCEDURAL WEB AUDIO SYNTHESIZER
// ============================================================================
let cgSdk = null;
let adCooldown = 0;

async function initCG() {
  try {
    if (window.CrazyGames && window.CrazyGames.SDK) {
      await window.CrazyGames.SDK.init();
      cgSdk = window.CrazyGames.SDK;
    }
  } catch (_) {}
}
initCG();

function cgStart() { try { if (cgSdk) cgSdk.game.gameplayStart(); } catch (_) {} }
function cgStop()  { try { if (cgSdk) cgSdk.game.gameplayStop(); } catch (_) {} }
function cgHappy() { try { if (cgSdk) cgSdk.game.happyTime(); } catch (_) {} }

class SoundEngine {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) this.ctx = new C();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume()  { if (!this.muted && this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
  tone(f1, f2, dur, type = 'sine', vol = 0.1) {
    const c = this.ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, c.currentTime);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  eat()       { this.tone(360, 720, 0.08, 'sine', 0.09); }
  spit()      { this.tone(640, 190, 0.12, 'sawtooth', 0.09); }
  lunge()     { this.tone(240, 95, 0.18, 'sawtooth', 0.15); }
  harpoon()   { this.tone(520, 980, 0.12, 'triangle', 0.11); }
  crunch()    { this.tone(175, 55, 0.16, 'sawtooth', 0.14); }
  hurt()      { this.tone(145, 42, 0.22, 'sawtooth', 0.16); }
  zap()       { this.tone(1400, 280, 0.09, 'square', 0.06); }
  click()     { this.tone(880, 1200, 0.04, 'sine', 0.07); }
  bossAlert() { [130, 100, 82].forEach((f, i) => setTimeout(() => this.tone(f, f * 0.7, 0.35, 'sawtooth', 0.18), i * 230)); }
  levelUp()   { [440, 554, 659, 880, 1108].forEach((f, i) => setTimeout(() => this.tone(f, f * 1.15, 0.18, 'sine', 0.1), i * 65)); }
}

const sfx = new SoundEngine();

function toggleMute() {
  sfx.muted = !sfx.muted;
  document.getElementById('mute-btn').textContent = sfx.muted ? '🔇' : '🔊';
  if (sfx.muted) sfx.suspend(); else sfx.resume();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) sfx.suspend(); else sfx.resume();
});

function watchRewardedAd(type) {
  if (type === 'dna_boost' && adCooldown > 0) {
    showBanner(`⏳ AD COOLDOWN: WAIT ${Math.ceil(adCooldown)}s`);
    return;
  }
  sfx.click();
  state.paused = true;
  cgStop();
  const finish = () => {
    sfx.resume();
    sfx.levelUp();
    if (type === 'dna_boost') {
      state.dna += 60;
      adCooldown = 45;
      renderEditorUI();
      updateHud();
    } else if (type === 'revive') {
      document.getElementById('death-modal').classList.remove('open');
      player.hp = player.maxHp;
      player.invuln = 3.5;
      state.paused = false;
      cgStart();
    }
    if (!document.getElementById('editor-modal').classList.contains('open')) {
      state.paused = false;
      cgStart();
    }
  };
  if (cgSdk && cgSdk.ad) {
    cgSdk.ad.requestAd('rewarded', { adStarted: () => sfx.suspend(), adError: finish, adFinished: finish });
  } else {
    finish();
  }
}
