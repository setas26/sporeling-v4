// ============================================================================
// SPORELING v5.1: DNA ECONOMY, DISTINCT MORPHOLOGIES & BIOME HAZARDS CONFIG
// File: js/2-data-config.js
// ============================================================================

window.GameData = {
    // 1. 5 DISTINCT CHAPTER BIOMES WITH STAGE OBJECTIVES & ENVIRONMENTAL HAZARDS
    STAGES: [
        {
            id: 1,
            name: "THE ORCHARD APPLE",
            stratumTag: "STAGE 1 • CANOPY FRUIT",
            subtitle: "Eat pulp & maggots, spend DNA [E] on upgrades, and slay the Hornet Queen!",
            depthLabel: "0m (Tree Canopy)",
            baseDepthMeters: 0,
            targetXP: 320,
            reqKills: 5,
            reqUpgrades: 2,
            levelCap: 5,
            gridCols: 44,
            gridRows: 44,
            tileSize: 48,
            tileStyle: "apple_cells",
            hazardType: "none",
            bgOuter: "#162914",
            bgCavern: "#422c12",
            tilePrimary: "#f2cc59",
            tileSecondary: "#e0b63e",
            tileBorder: "#b88719",
            tileHard: "#693e14",
            tilePeel: "#d62828",
            ambientParticleColor: "rgba(255, 235, 140, 0.5)",
            nutrientName: "Sweet Apple Pulp",
            specialClusterName: "Honey Nectar Pocket",
            specialClusterColor: "#ffbe0b",
            buffName: "Sugar Rush (+35% Speed & Drill)",
            buffType: "speed",
            cutscene: {
                title: "OUTGROWN THE APPLE!",
                caption: "The hollowed apple snaps off the branch and crashes onto the forest floor...",
                nextTitle: "ENTERING STAGE 2: FOREST ROOT TOPSOIL (120m)",
                type: "apple_fall"
            }
        },
        {
            id: 2,
            name: "FOREST ROOT TOPSOIL",
            stratumTag: "STAGE 2 • 120m DEPTH",
            subtitle: "Burrow beneath the fallen apple through giant tree roots, stones & beetles!",
            depthLabel: "120m",
            baseDepthMeters: 120,
            targetXP: 780,
            reqKills: 7,
            reqUpgrades: 4,
            levelCap: 11,
            gridCols: 50,
            gridRows: 50,
            tileSize: 48,
            tileStyle: "soil_roots",
            hazardType: "none",
            bgOuter: "#120b06",
            bgCavern: "#1f140b",
            tilePrimary: "#54381c",
            tileSecondary: "#452d15",
            tileBorder: "#2b1b0c",
            tileHard: "#6e4e32",
            tilePeel: "#241509",
            ambientParticleColor: "rgba(190, 140, 80, 0.4)",
            nutrientName: "Organic Root Fiber",
            specialClusterName: "Amber Sap Nodule",
            specialClusterColor: "#f77f00",
            buffName: "Bark Carapace (+45% Armor)",
            buffType: "armor",
            cutscene: {
                title: "TAPROOT BEDROCK SHATTERED!",
                caption: "Your reinforced jaws crack the deep forest bedrock, opening a glowing chasm...",
                nextTitle: "ENTERING STAGE 3: FUNGAL MYCELIUM CAVERN (950m)",
                type: "root_break"
            }
        },
        {
            id: 3,
            name: "FUNGAL MYCELIUM CAVERN",
            stratumTag: "STAGE 3 • 950m DEPTH",
            subtitle: "Navigate glowing mushroom forests, toxic spore pools & Spore-Weaver Spiders!",
            depthLabel: "950m",
            baseDepthMeters: 950,
            targetXP: 1500,
            reqKills: 8,
            reqUpgrades: 6,
            levelCap: 17,
            gridCols: 54,
            gridRows: 54,
            tileSize: 48,
            tileStyle: "fungal_veins",
            hazardType: "spore_pool",
            bgOuter: "#041217",
            bgCavern: "#081f29",
            tilePrimary: "#153d38",
            tileSecondary: "#0f2e2b",
            tileBorder: "#081c1a",
            tileHard: "#286660",
            tilePeel: "#051014",
            ambientParticleColor: "rgba(0, 245, 212, 0.55)",
            nutrientName: "Mycelium Hyphae",
            specialClusterName: "Glowing Cyan Mushroom",
            specialClusterColor: "#00f5d4",
            buffName: "Radiant Glow Sight (+50% Vision & Bite)",
            buffType: "sight",
            cutscene: {
                title: "MYCELIUM FLOOR COLLAPSED!",
                caption: "Bioluminescent spores swirl as you plunge into the razor-sharp crystalline crust...",
                nextTitle: "ENTERING STAGE 4: CRYSTAL GEODE TRENCH (2,400m)",
                type: "fungal_drop"
            }
        },
        {
            id: 4,
            name: "CRYSTAL GEODE TRENCH",
            stratumTag: "STAGE 4 • 2,400m DEPTH",
            subtitle: "Shatter jagged amethyst crystal walls & hunt Scythe Mantises!",
            depthLabel: "2,400m",
            baseDepthMeters: 2400,
            targetXP: 2600,
            reqKills: 9,
            reqUpgrades: 8,
            levelCap: 25,
            gridCols: 58,
            gridRows: 58,
            tileSize: 48,
            tileStyle: "crystal_geode",
            hazardType: "crystal_spikes",
            bgOuter: "#0e061c",
            bgCavern: "#180b30",
            tilePrimary: "#361f5c",
            tileSecondary: "#2a174a",
            tileBorder: "#1b0d33",
            tileHard: "#7b2cbf",
            tilePeel: "#100721",
            ambientParticleColor: "rgba(199, 125, 255, 0.55)",
            nutrientName: "Mineral Geode Vein",
            specialClusterName: "Resonant Quartz Cluster",
            specialClusterColor: "#e0aaff",
            buffName: "Crystalline Mandibles (2x Drill & Crit)",
            buffType: "crit",
            cutscene: {
                title: "TECTONIC FAULT BREACHED!",
                caption: "Molten magma erupts from the abyssal fissure as you dive into the planetary heart...",
                nextTitle: "ENTERING STAGE 5: MOLTEN MAGMA CORE (5,000m)",
                type: "magma_plunge"
            }
        },
        {
            id: 5,
            name: "MOLTEN MAGMA CORE",
            stratumTag: "STAGE 5 • 5,000m ABYSS",
            subtitle: "Beware bubbling LAVA POOLS! Evolve Magma Wyrm & slay the Core Leviathan!",
            depthLabel: "5,000m",
            baseDepthMeters: 5000,
            targetXP: 4200,
            reqKills: 10,
            reqUpgrades: 10,
            levelCap: 35,
            gridCols: 62,
            gridRows: 62,
            tileSize: 48,
            tileStyle: "magma_basalt",
            hazardType: "lava_pool",
            bgOuter: "#1a0300",
            bgCavern: "#2b0700",
            tilePrimary: "#2b1d1a",
            tileSecondary: "#1f1412",
            tileBorder: "#ff4d00",
            tileHard: "#801b0d",
            tilePeel: "#120200",
            ambientParticleColor: "rgba(255, 100, 0, 0.7)",
            nutrientName: "Volcanic Sulfur Vein",
            specialClusterName: "Molten Core Heart",
            specialClusterColor: "#ff5400",
            buffName: "Molten Overdrive (+60% All Stats & Lava Immunity)",
            buffType: "overdrive",
            cutscene: {
                title: "APEX SUBTERRANEAN GOD!",
                caption: "From a tiny larva inside an orchard apple to the supreme sovereign of the planetary core!",
                nextTitle: "VICTORY — ENDLESS CORE OVERDRIVE UNLOCKED",
                type: "victory"
            }
        }
    ],

    // 2. 10 RADICALLY DISTINCT MORPHOLOGY TYPES (WITH DNA UNLOCK COSTS & UNIQUE SILHOUETTES)
    MORPHOLOGIES: [
        { id: "segmented", name: "Orchard Larva", icon: "🐛", dnaCost: 0, tier: 1, desc: "Starter soft-bodied apple larva", speedMult: 1.0, dmgMult: 1.0, hpMult: 1.0, drillMult: 1.0 },
        { id: "spiked", name: "Thorn Piercer", icon: "🌵", dnaCost: 45, tier: 2, desc: "Saw-blade segments +40% Bite Damage & Horn Head", speedMult: 1.02, dmgMult: 1.40, hpMult: 1.15, drillMult: 1.2 },
        { id: "armored", name: "Chitin Tank", icon: "🛡️", dnaCost: 95, tier: 3, desc: "Hexagonal armor plates +75% Max HP & Siege Jaws", speedMult: 0.95, dmgMult: 1.25, hpMult: 1.75, drillMult: 1.35 },
        { id: "glowing", name: "Neon Sea-Angel", icon: "✨", dnaCost: 160, tier: 4, desc: "Flowing manta wings +25% Speed & +50% Buff Duration", speedMult: 1.25, dmgMult: 1.45, hpMult: 1.45, drillMult: 1.3 },
        { id: "crystal", name: "Quartz Driller", icon: "💎", dnaCost: 240, tier: 5, desc: "Diamond facets +100% Hard-Rock Drill & +75% Bite", speedMult: 1.08, dmgMult: 1.75, hpMult: 1.70, drillMult: 2.0 },
        { id: "venomous", name: "Venom Scolopendra", icon: "🦂", dnaCost: 340, tier: 6, desc: "16 articulated centipede legs + Venom Fangs (2x DMG)", speedMult: 1.22, dmgMult: 2.05, hpMult: 1.85, drillMult: 1.6 },
        { id: "hornet", name: "Waspslayer Wyrm", icon: "🐝", dnaCost: 460, tier: 7, desc: "4 buzzing insect wings, Stinger Tail & -35% Skill CD", speedMult: 1.28, dmgMult: 2.35, hpMult: 2.10, drillMult: 1.8 },
        { id: "magma", name: "Magma Wyrm", icon: "🔥", dnaCost: 620, tier: 8, desc: "Volcanic boulder body, LAVA IMMUNITY & 2.8x Bite DMG", speedMult: 1.15, dmgMult: 2.80, hpMult: 2.60, drillMult: 2.2 },
        { id: "abyssal", name: "Bone Stalker", icon: "💀", dnaCost: 820, tier: 9, desc: "Skeletal ribcage, Shadow Tentacles & 20% Lifesteal", speedMult: 1.22, dmgMult: 3.30, hpMult: 3.10, drillMult: 2.5 },
        { id: "starlight", name: "Cosmic Dragon", icon: "🐉", dnaCost: 1100, tier: 10, desc: "Astral dragon scales, Orbiting Stars & 4.0x All Stats", speedMult: 1.32, dmgMult: 4.00, hpMult: 3.80, drillMult: 3.0 }
    ],

    // 3. 8 VIBRANT COLOR PALETTES
    PALETTES: [
        { id: "emerald", name: "Emerald Glow", body: "#10b981", core: "#a7f3d0", border: "#064e3b", accent: "#34d399" },
        { id: "peach", name: "Orchard Worm", body: "#f48c72", core: "#ffd6c9", border: "#6e2719", accent: "#ffadad" },
        { id: "cyan", name: "Mycelium Neon", body: "#00bb9e", core: "#9bf6ff", border: "#053c36", accent: "#00f5d4" },
        { id: "crimson", name: "Magma Carapace", body: "#e63946", core: "#ffccd5", border: "#590d22", accent: "#ff758f" },
        { id: "amethyst", name: "Royal Geode", body: "#9d4edd", core: "#e0aaff", border: "#240046", accent: "#c77dff" },
        { id: "gold", name: "Amber Hornet", body: "#f59e0b", core: "#fef3c7", border: "#78350f", accent: "#fbbf24" },
        { id: "cobalt", name: "Abyssal Trench", body: "#3b82f6", core: "#bfdbfe", border: "#1e3a8a", accent: "#60a5fa" },
        { id: "obsidian", name: "Shadow Bone", body: "#475569", core: "#f8fafc", border: "#0f172a", accent: "#38bdf8" }
    ],

    // 4. 3 ACTIVE DRILL / COMBAT SKILLS (SPACE / RIGHT-CLICK)
    MOUTHS: [
        {
            id: "crusher",
            name: "Tectonic Drill Jaws",
            skillName: "TECTONIC DASH",
            skillDesc: "Invulnerable high-speed drilling burst that shatters hard rock & crushes prey",
            cooldown: 3.5,
            dmgMult: 1.20,
            speedMult: 1.0
        },
        {
            id: "spitter",
            name: "Acid Dissolver Mandibles",
            skillName: "ACID SPIT BARRAGE",
            skillDesc: "Fires 3 corrosive acid globes that melt dirt tiles & dissolve enemy armor",
            cooldown: 2.5,
            dmgMult: 1.05,
            speedMult: 1.06
        },
        {
            id: "leech",
            name: "Vampiric Proboscis",
            skillName: "BLOOD HARPOON",
            skillDesc: "Launches a barbed tongue that breaks tiles, pierces armor & steals 25% HP",
            cooldown: 3.6,
            dmgMult: 1.12,
            speedMult: 1.04
        }
    ],

    // 5. PER-SEGMENT EVOLUTION ORGANS (COSTS DNA TO EQUIP & POWERS UP YOUR WORM!)
    SEGMENT_ORGANS: [
        { id: "none", name: "Empty Segment", icon: "⚪", dnaCost: 0, desc: "No mutation equipped (Spend DNA to attach organ!)" },
        { id: "spikes", name: "Razor Thorns", icon: "🗡️", dnaCost: 25, desc: "+22% Bite Damage & +1 Armor Penetration Tier" },
        { id: "chitin", name: "Chitin Shield", icon: "🛡️", dnaCost: 25, desc: "+45 Max Health & -12% Enemy Bite Damage" },
        { id: "cilia", name: "Burrow Legs", icon: "🦵", dnaCost: 25, desc: "+12% Movement Speed & +25% Digging Power" },
        { id: "gland", name: "Biolum Bulb", icon: "💡", dnaCost: 30, desc: "+3.5 HP/sec Regen & +15% DNA Harvest" }
    ],

    // 6. DISTINCT ARTHROPOD & INSECT SPECIES
    ENEMIES: [
        // STAGE 1: INSIDE THE APPLE
        { id: "maggot", stage: 1, name: "Fruit-Fly Larva", bodyType: "grub", minLv: 1, maxLv: 2, hp: 42, dmg: 8, speed: 55, size: 15, xp: 18, dna: 14, color: "#fef08a", accent: "#ca8a04", behavior: "timid", aura: null },
        { id: "earwig", stage: 1, name: "Orchard Earwig", bodyType: "earwig", minLv: 2, maxLv: 3, hp: 95, dmg: 18, speed: 86, size: 19, xp: 34, dna: 22, color: "#9a3412", accent: "#fdba74", behavior: "neutral", aura: null },
        { id: "wasp", stage: 1, name: "Yellowjacket Invader", bodyType: "wasp", minLv: 3, maxLv: 4, hp: 165, dmg: 32, speed: 112, size: 23, xp: 58, dna: 36, color: "#eab308", accent: "#171717", behavior: "aggressive", aura: "VENOM STING" },

        // STAGE 2: FOREST ROOT TOPSOIL
        { id: "amber_grub", stage: 2, name: "Amber Root Grub", bodyType: "grub", minLv: 5, maxLv: 6, hp: 190, dmg: 22, speed: 62, size: 18, xp: 52, dna: 30, color: "#f59e0b", accent: "#fef3c7", behavior: "timid", aura: null },
        { id: "fire_ant", stage: 2, name: "Red Fire Ant Soldier", bodyType: "earwig", minLv: 7, maxLv: 8, hp: 310, dmg: 44, speed: 108, size: 21, xp: 85, dna: 48, color: "#dc2626", accent: "#fca5a5", behavior: "aggressive", aura: "ACID JAWS" },
        { id: "rhino_beetle", stage: 2, name: "Horned Rhino Beetle", bodyType: "beetle", minLv: 9, maxLv: 10, hp: 520, dmg: 65, speed: 85, size: 27, xp: 135, dna: 75, color: "#65a30d", accent: "#bef264", behavior: "aggressive", aura: "THORN SHELL" },

        // STAGE 3: FUNGAL MYCELIUM CAVERN
        { id: "water_strider", stage: 3, name: "Water Strider Nymph", bodyType: "strider", minLv: 11, maxLv: 13, hp: 580, dmg: 68, speed: 128, size: 24, xp: 165, dna: 85, color: "#06b6d4", accent: "#a5f3fc", behavior: "neutral", aura: null },
        { id: "spore_spider", stage: 3, name: "Spore-Weaver Spider", bodyType: "spider", minLv: 14, maxLv: 16, hp: 890, dmg: 96, speed: 102, size: 28, xp: 240, dna: 125, color: "#9333ea", accent: "#f0abfc", behavior: "aggressive", aura: "MOLTEN AURA" },

        // STAGE 4: CRYSTAL GEODE TRENCH
        { id: "crystal_mantis", stage: 4, name: "Quartz Scythe Mantis", bodyType: "mantis", minLv: 18, maxLv: 21, hp: 1350, dmg: 135, speed: 118, size: 29, xp: 340, dna: 170, color: "#c084fc", accent: "#f3e8ff", behavior: "aggressive", aura: "RAZOR AURA" },
        { id: "iron_centipede", stage: 4, name: "Ironclad Centipede", bodyType: "centipede", minLv: 21, maxLv: 24, hp: 1850, dmg: 175, speed: 126, size: 31, xp: 450, dna: 225, color: "#38bdf8", accent: "#0284c7", behavior: "aggressive", aura: "VENOM CLOUD" },

        // STAGE 5: MOLTEN MAGMA CORE
        { id: "pyro_beetle", stage: 5, name: "Basalt Pyro-Beetle", bodyType: "beetle", minLv: 26, maxLv: 29, hp: 2600, dmg: 220, speed: 110, size: 31, xp: 600, dna: 290, color: "#ea580c", accent: "#fed7aa", behavior: "aggressive", aura: "MOLTEN AURA" },
        { id: "magma_scorpion", stage: 5, name: "Abyssal Magma Scorpion", bodyType: "scorpion", minLv: 29, maxLv: 33, hp: 3600, dmg: 285, speed: 122, size: 35, xp: 820, dna: 400, color: "#e11d48", accent: "#fda4af", behavior: "aggressive", aura: "MOLTEN AURA" }
    ],

    // 7. 5 CHAPTER APEX BOSSES
    BOSSES: [
        {
            stage: 1,
            name: "CRIMSON HORNET QUEEN",
            title: "Stage 1 Boss • Invader of the Apple Core",
            bodyType: "wasp",
            level: 5,
            hp: 520,
            dmg: 42,
            speed: 108,
            size: 38,
            xp: 260,
            dna: 120,
            color: "#ef4444",
            accent: "#facc15",
            aura: "QUEEN'S STING"
        },
        {
            stage: 2,
            name: "GOLIATH STAG BEETLE",
            title: "Stage 2 Boss • Guardian of the Taproot",
            bodyType: "beetle",
            level: 11,
            hp: 1350,
            dmg: 88,
            speed: 98,
            size: 44,
            xp: 550,
            dna: 240,
            color: "#3f6212",
            accent: "#a3e635",
            aura: "IRON CARAPACE"
        },
        {
            stage: 3,
            name: "BROODMOTHER ARACHNID",
            title: "Stage 3 Boss • Sovereign of the Mycelium Dark",
            bodyType: "spider",
            level: 17,
            hp: 2500,
            dmg: 145,
            speed: 110,
            size: 48,
            xp: 1100,
            dna: 420,
            color: "#7e22ce",
            accent: "#22d3ee",
            aura: "MOLTEN AURA"
        },
        {
            stage: 4,
            name: "DIAMONDBACK SCOLOPENDRA",
            title: "Stage 4 Boss • Terror of the Geode Trench",
            bodyType: "centipede",
            level: 25,
            hp: 4200,
            dmg: 225,
            speed: 125,
            size: 52,
            xp: 1900,
            dna: 680,
            color: "#6366f1",
            accent: "#e879f9",
            aura: "CRYSTAL THORNS"
        },
        {
            stage: 5,
            name: "CORE WORLD-EATER LEVIATHAN",
            title: "Final Boss • Ancient Titan of the Planetary Heart",
            bodyType: "scorpion",
            level: 35,
            hp: 7500,
            dmg: 340,
            speed: 132,
            size: 58,
            xp: 5000,
            dna: 1500,
            color: "#ff4d00",
            accent: "#fde047",
            aura: "MOLTEN AURA"
        }
    ],

    RANDOM_NAMES: [
        "Apple Burrower", "Shadow Driller", "Pulp Crusher", "Mycelium Stalker",
        "Root Eater", "Quartz Piercer", "Magma Wyrm", "Spore Hunter",
        "Chitin Fang", "Tectonic Larva"
    ]
};