// ============================================================================
// MODULE 2: STAGES, BOSSES, MOUTHS, SEGMENT ORGANS & CREATURE TEMPLATES
// ============================================================================
const STAGES = [
  { level: 1, name: 'STAGE 1 · 1mm MICROBE DROPLET',  minMass: 12,   nextMass: 65,   c1: '#15809c', c2: '#083a50', bossName: 'BROODMOTHER MANTIS',   bossPal: 5, bossSlots: ['legs','spikes','fins','jets'] },
  { level: 2, name: 'STAGE 2 · 5mm SUNLIT TIDEPOOL',  minMass: 65,   nextMass: 185,  c1: '#0e7490', c2: '#063044', bossName: 'EMPEROR TRILOBITE',    bossPal: 3, bossSlots: ['legs','legs','spikes','spikes','jets'] },
  { level: 3, name: 'STAGE 3 · 2cm ALGAE LAGOON',     minMass: 185,  nextMass: 460,  c1: '#0d8276', c2: '#053634', bossName: 'VOLTAIC MEDUSA QUEEN', bossPal: 4, bossSlots: ['tentacles','electric','tentacles','electric','poison'] },
  { level: 4, name: 'STAGE 4 · 10cm CORAL CURRENT',   minMass: 460,  nextMass: 1050, c1: '#16658e', c2: '#07243d', bossName: 'THERMAL CRUSHER WYRM', bossPal: 2, bossSlots: ['spikes','fins','electric','poison','spikes','jets'] },
  { level: 5, name: 'STAGE 5 · 1m COASTAL SHALLOWS',  minMass: 1050, nextMass: 2400, c1: '#1d4ed8', c2: '#0a193e', bossName: 'ABYSSAL VOID KRAKEN',  bossPal: 4, bossSlots: ['tentacles','electric','spikes','tentacles','poison','jets'] }
];

const PALETTES = [
  { name: 'Aqua',    body: '#22d3ee', rim: '#0369a1', core: '#cffafe' },
  { name: 'Emerald', body: '#34d399', rim: '#047857', core: '#d1fae5' },
  { name: 'Coral',   body: '#fb7185', rim: '#be123c', core: '#ffe4e6' },
  { name: 'Amber',   body: '#fbbf24', rim: '#b45309', core: '#fef3c7' },
  { name: 'Orchid',  body: '#c084fc', rim: '#6d28d9', core: '#f3e8ff' },
  { name: 'Crimson', body: '#f87171', rim: '#991b1b', core: '#fee2e2' }
];

const PATTERNS = ['stripes', 'spots', 'spine', 'bioglow'];
const EYE_STYLES = [
  { id: 'beady',  name: 'Hunter Eyes' },
  { id: 'stalk',  name: 'Stalk Eyes' },
  { id: 'angler', name: 'Angler Lure' }
];

const HEAD_MOUTHS = [
  { id: 'jaw',       name: 'Crusher Mandibles', cost: 20, desc: 'Carnivore pincers that evolve into giant Mantis Scythe Jaws. (+45% Bite & Lunge Dmg)' },
  { id: 'spitter',   name: 'Bio-Plasma Maw',    cost: 20, desc: 'Herbivore artillery nozzle that fires explosive corrosive acid orbs on Left-Click!' },
  { id: 'proboscis', name: 'Vampiric Harpoon',  cost: 20, desc: 'Omnivore spear beak that shoots a harpoon tongue on Left-Click to drain HP & DNA!' }
];

const BODY_ORGANS = [
  { id: 'none',      name: 'Smooth Membrane',   cost: 0,  desc: 'Unarmored streamlined segment (+5% turn flexibility).' },
  { id: 'fins',      name: 'Manta Wing Fins',   cost: 15, desc: 'Wide undulating pectoral wings on this segment (+18% Swim Speed & Turn Agility).' },
  { id: 'legs',      name: 'Arthropod Claws',   cost: 18, desc: 'Jointed chitin crab legs that slash enemies on flank contact & add +25% Armor.' },
  { id: 'spikes',    name: 'Razor Bone Blades', cost: 16, desc: 'Curved lateral bone horns that impale attackers & block enemy jaws (+35 Max HP).' },
  { id: 'electric',  name: 'Tesla Bio-Coils',   cost: 28, desc: 'Crackling electric stalks on this segment that auto-zap nearby cells with lightning!' },
  { id: 'poison',    name: 'Venom Acid Sacs',   cost: 22, desc: 'Glowing green glands that spray toxic acid clouds behind you + Poison Immunity.' },
  { id: 'tentacles', name: 'Kraken Tentacles',  cost: 26, desc: 'Long writhing lateral tentacles that whip & slow nearby prey automatically!' },
  { id: 'jets',      name: 'Siphon Jet Nozzles',cost: 24, desc: 'Biological water rocket thrusters (+25% Dash Speed & +30 Max Stamina).' }
];

const ENEMY_TEMPLATES = [
  { name: 'Junior',    massMult: 0.42, pal: 1, pat: 'spots',   w: [0.9, 1.1, 0.6], mouth: 'spitter',   mouthTier: 1, slots: ['none', 'fins'] },
  { name: 'Buzzy',     massMult: 0.62, pal: 3, pat: 'stripes', w: [0.8, 1.3, 0.7], mouth: 'spitter',   mouthTier: 1, slots: ['fins', 'fins', 'jets'] },
  { name: 'Pokey',     massMult: 0.85, pal: 5, pat: 'spine',   w: [1.1, 1.2, 0.6], mouth: 'jaw',       mouthTier: 2, slots: ['spikes', 'spikes', 'fins'] },
  { name: 'Squirty',   massMult: 0.78, pal: 1, pat: 'bioglow', w: [0.7, 1.2, 1.1], mouth: 'spitter',   mouthTier: 2, slots: ['fins', 'poison', 'poison'] },
  { name: 'Snorf',     massMult: 0.98, pal: 4, pat: 'stripes', w: [0.8, 1.1, 0.7], mouth: 'proboscis', mouthTier: 2, slots: ['legs', 'spikes', 'fins'] },
  { name: 'Jetster',   massMult: 1.18, pal: 0, pat: 'spine',   w: [0.9, 1.2, 0.5], mouth: 'jaw',       mouthTier: 3, slots: ['fins', 'jets', 'jets'] },
  { name: 'Crabazor',  massMult: 1.35, pal: 3, pat: 'stripes', w: [1.3, 1.6, 1.0], mouth: 'jaw',       mouthTier: 3, slots: ['legs', 'legs', 'spikes', 'legs'] },
  { name: 'Zappy',     massMult: 1.32, pal: 0, pat: 'bioglow', w: [0.9, 0.9, 0.5], mouth: 'proboscis', mouthTier: 3, slots: ['electric', 'fins', 'electric', 'jets'] },
  { name: 'Krakenet',  massMult: 1.55, pal: 4, pat: 'spots',   w: [1.2, 1.4, 0.7], mouth: 'proboscis', mouthTier: 4, slots: ['tentacles', 'tentacles', 'electric', 'jets'] },
  { name: 'Megamouth', massMult: 1.75, pal: 2, pat: 'spine',   w: [1.5, 1.3, 0.6], mouth: 'jaw',       mouthTier: 4, slots: ['spikes', 'legs', 'spikes', 'jets'] }
];

const state = {
  inGame: false, paused: true,
  lineage: 'carnivore',
  dna: 30, dnaMult: 1.0, stageIdx: 0,
  bossDefeated: [false, false, false, false, false],
  paletteIdx: 2, pattern: 'stripes', eyes: 'beady',
  widths: [1.1, 1.25, 0.65],
  headMouth: 'jaw', headTier: 1,
  bodySlots: ['fins', 'none', 'jets'],
  selectedSlotIdx: -1,
  screenShake: 0
};

const player = {
  x: 0, y: 0, vx: 0, vy: 0, angle: 0,
  mass: 12, hp: 140, maxHp: 140, stamina: 100, maxStamina: 100,
  invuln: 0, biteAnim: 0, lungeTimer: 0, skillCd: 0,
  harpoonTarget: null, harpoonTimer: 0,
  electricCd: 0, poisonCd: 0, tentacleCd: 0,
  spine: []
};

const camera = { zoom: 1.15, targetZoom: 1.15 };
const foods = [], creatures = [], projectiles = [], meteors = [], algaeBushes = [], currents = [], poisonClouds = [], particles = [], floatTexts = [], lightningBolts = [], bgEpics = [];
