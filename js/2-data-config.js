// ============================================================================
// SPORELING v5.4: LEVEL-GATED FOOD CHAIN, +2 STAGE JUMPS & DIMINISHING XP
// File: js/2-data-config.js — PART 1 OF 2 (PASTE THIS FIRST)
// ============================================================================

window.GameData = {
    // 1. 5 CHAPTER BIOMES WITH STRICT LEVEL CAPS & +2 LEVEL ENTRY JUMPS
    STAGES: [
        {
            id: 1,
            name: "THE ORCHARD APPLE",
            stratumTag: "STAGE 1 • CANOPY FRUIT (LV. 1 → 5)",
            subtitle: "Climb the food chain (Lv.1 Larva → Lv.3 Earwig → Lv.4 Wasp) to reach Lv.5 & awaken the Queen!",
            depthLabel: "0m (Tree Canopy)",
            baseDepthMeters: 0,
            minMobLevel: 1,
            levelCap: 5,       // Must reach Lv.5 (Boss Level) to awaken Boss!
            maxSegments: 5,    // Head + S1..S4
            reqKills: 5,
            reqEliteKills: 2,  // Must kill at least 2 high-level stage predators!
            reqUpgrades: 2,
            xpPerLevelBase: 70,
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
                nextTitle: "STAGE 2: FOREST ROOT TOPSOIL (MOBS START AT LV. 7!)",
                type: "apple_fall"
            }
        },
        {
            id: 2,
            name: "FOREST ROOT TOPSOIL",
            stratumTag: "STAGE 2 • 120m DEPTH (LV. 5 → 12)",
            subtitle: "Mobs start at Lv.7! Eat Roots & Sap to reach Lv.7, then hunt Grubs → Ants → Rhino Beetles!",
            depthLabel: "120m",
            baseDepthMeters: 120,
            minMobLevel: 7,    // +2 Levels above Stage 1 Boss (Lv.5)!
            levelCap: 12,      // Must reach Lv.12 (Boss Level) to awaken Stag Beetle Boss!
            maxSegments: 7,    // Head + S1..S6
            reqKills: 6,
            reqEliteKills: 2,
            reqUpgrades: 4,
            xpPerLevelBase: 120,
            gridCols: 48,
            gridRows: 48,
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
                nextTitle: "STAGE 3: FUNGAL MYCELIUM CAVERN (MOBS START AT LV. 14!)",
                type: "root_break"
            }
        },
        {
            id: 3,
            name: "FUNGAL MYCELIUM CAVERN",
            stratumTag: "STAGE 3 • 950m DEPTH (LV. 12 → 19)",
            subtitle: "Mobs start at Lv.14! Eat Cyan Mushrooms to reach Lv.14, then hunt Striders & Spore-Spiders!",
            depthLabel: "950m",
            baseDepthMeters: 950,
            minMobLevel: 14,   // +2 Levels above Stage 2 Boss (Lv.12)!
            levelCap: 19,      // Must reach Lv.19 (Boss Level) to awaken Broodmother Boss!
            maxSegments: 9,    // Head + S1..S8
            reqKills: 7,
            reqEliteKills: 2,
            reqUpgrades: 6,
            xpPerLevelBase: 185,
            gridCols: 52,
            gridRows: 52,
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
                nextTitle: "STAGE 4: CRYSTAL GEODE TRENCH (MOBS START AT LV. 21!)",
                type: "fungal_drop"
            }
        },
        {
            id: 4,
            name: "CRYSTAL GEODE TRENCH",
            stratumTag: "STAGE 4 • 2,400m DEPTH (LV. 19 → 26)",
            subtitle: "Mobs start at Lv.21! Eat Quartz Veins to reach Lv.21, then hunt Mantises & Centipedes!",
            depthLabel: "2,400m",
            baseDepthMeters: 2400,
            minMobLevel: 21,   // +2 Levels above Stage 3 Boss (Lv.19)!
            levelCap: 26,      // Must reach Lv.26 (Boss Level) to awaken Scolopendra Boss!
            maxSegments: 11,   // Head + S1..S10
            reqKills: 8,
            reqEliteKills: 2,
            reqUpgrades: 8,
            xpPerLevelBase: 260,
            gridCols: 56,
            gridRows: 56,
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
                nextTitle: "STAGE 5: MOLTEN MAGMA CORE (MOBS START AT LV. 28!)",
                type: "magma_plunge"
            }
        },
        {
            id: 5,
            name: "MOLTEN MAGMA CORE",
            stratumTag: "STAGE 5 • 5,000m ABYSS (LV. 26 → 33)",
            subtitle: "Mobs start at Lv.28! Eat Sulfur & Core Hearts to reach Lv.28, then hunt Magma Scorpions!",
            depthLabel: "5,000m",
            baseDepthMeters: 5000,
            minMobLevel: 28,   // +2 Levels above Stage 4 Boss (Lv.26)!
            levelCap: 33,      // Must reach Lv.33 (Boss Level) to awaken Core Leviathan!
            maxSegments: 13,   // Head + S1..S12
            reqKills: 9,
            reqEliteKills: 3,
            reqUpgrades: 10,
            xpPerLevelBase: 350,
            gridCols: 60,
            gridRows: 60,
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
    ],// 2. 10 RADICALLY DISTINCT MORPHOLOGY TYPES (2 UNLOCK PER STAGE!)
    MORPHOLOGIES: [
        { id: "segmented", name: "Orchard Larva", icon: "🐛", dnaCost: 0, tier: 1, reqStage: 1, desc: "Starter soft-bodied apple larva", speedMult: 1.0, dmgMult: 1.0, hpMult: 1.0, drillMult: 1.0 },
        { id: "spiked", name: "Thorn Piercer", icon: "🌵", dnaCost: 40, tier: 2, reqStage: 1, desc: "Saw-blade segments +30% Bite Damage & Horn Head", speedMult: 1.04, dmgMult: 1.30, hpMult: 1.15, drillMult: 1.2 },
        { id: "armored", name: "Chitin Tank", icon: "🛡️", dnaCost: 80, tier: 3, reqStage: 2, desc: "Hexagonal armor plates +55% Max HP & Siege Jaws", speedMult: 0.96, dmgMult: 1.45, hpMult: 1.55, drillMult: 1.4 },
        { id: "glowing", name: "Neon Sea-Angel", icon: "✨", dnaCost: 130, tier: 4, reqStage: 2, desc: "Flowing manta wings +22% Speed & +70% Bite/HP", speedMult: 1.22, dmgMult: 1.70, hpMult: 1.65, drillMult: 1.5 },
        { id: "crystal", name: "Quartz Driller", icon: "💎", dnaCost: 190, tier: 5, reqStage: 3, desc: "Diamond facets +100% Hard-Rock Drill & 2.0x Bite", speedMult: 1.08, dmgMult: 2.00, hpMult: 1.95, drillMult: 2.0 },
        { id: "venomous", name: "Venom Scolopendra", icon: "🦂", dnaCost: 260, tier: 6, reqStage: 3, desc: "16 articulated centipede legs + Venom Fangs (2.3x DMG)", speedMult: 1.20, dmgMult: 2.35, hpMult: 2.20, drillMult: 1.8 },
        { id: "hornet", name: "Waspslayer Wyrm", icon: "🐝", dnaCost: 350, tier: 7, reqStage: 4, desc: "4 buzzing insect wings, Stinger Tail & -35% Skill CD", speedMult: 1.26, dmgMult: 2.75, hpMult: 2.55, drillMult: 2.1 },
        { id: "magma", name: "Magma Wyrm", icon: "🔥", dnaCost: 460, tier: 8, reqStage: 4, desc: "Volcanic boulder body, LAVA IMMUNITY & 3.2x Bite DMG", speedMult: 1.15, dmgMult: 3.20, hpMult: 3.00, drillMult: 2.4 },
        { id: "abyssal", name: "Bone Stalker", icon: "💀", dnaCost: 600, tier: 9, reqStage: 5, desc: "Skeletal ribcage, Shadow Tentacles & 20% Lifesteal", speedMult: 1.22, dmgMult: 3.70, hpMult: 3.50, drillMult: 2.7 },
        { id: "starlight", name: "Cosmic Dragon", icon: "🐉", dnaCost: 800, tier: 10, reqStage: 5, desc: "Astral dragon scales, Orbiting Stars & 4.4x All Stats", speedMult: 1.30, dmgMult: 4.40, hpMult: 4.20, drillMult: 3.2 }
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

    // 5. PER-SEGMENT EVOLUTION ORGANS
    SEGMENT_ORGANS: [
        { id: "none", name: "Empty Segment", icon: "⚪", dnaCost: 0, desc: "No mutation equipped (Spend DNA to attach organ!)" },
        { id: "spikes", name: "Razor Thorns", icon: "🗡️", dnaCost: 25, desc: "+18% Bite Damage & +1 Armor Penetration" },
        { id: "chitin", name: "Chitin Shield", icon: "🛡️", dnaCost: 25, desc: "+45 Max Health & -8% Enemy Bite Damage" },
        { id: "cilia", name: "Burrow Legs", icon: "🦵", dnaCost: 25, desc: "+10% Movement Speed & +25% Digging Power" },
        { id: "gland", name: "Biolum Bulb", icon: "💡", dnaCost: 30, desc: "+3.5 HP/sec Regen & +15% Bite Speed" }
    ],

    // 6. 15 LEVEL-TIERED ARTHROPOD SPECIES (3 TIERS PER STAGE + "+2 LEVEL JUMP" ON NEXT STAGE!)
    ENEMIES: [
        // STAGE 1: THE ORCHARD APPLE (Player enters at Lv.1 -> Boss is Lv.5)
        { id: "maggot", stage: 1, name: "Fruit-Fly Larva", bodyType: "grub", minLv: 1, maxLv: 1, isElite: false, hp: 45, dmg: 8, speed: 55, size: 15, xp: 34, dna: 10, color: "#fef08a", accent: "#ca8a04", behavior: "timid", aura: null },
        { id: "earwig", stage: 1, name: "Orchard Earwig", bodyType: "earwig", minLv: 2, maxLv: 3, isElite: false, hp: 95, dmg: 16, speed: 84, size: 19, xp: 62, dna: 16, color: "#9a3412", accent: "#fdba74", behavior: "neutral", aura: null },
        { id: "wasp", stage: 1, name: "Yellowjacket Invader", bodyType: "wasp", minLv: 4, maxLv: 4, isElite: true, hp: 165, dmg: 28, speed: 108, size: 23, xp: 105, dna: 26, color: "#eab308", accent: "#171717", behavior: "aggressive", aura: "VENOM STING" },

        // STAGE 2: FOREST ROOT TOPSOIL (Player enters at Lv.5 -> Mobs start at Lv.7! -> Boss is Lv.12)
        { id: "amber_grub", stage: 2, name: "Amber Root Grub", bodyType: "grub", minLv: 7, maxLv: 7, isElite: false, hp: 230, dmg: 32, speed: 62, size: 18, xp: 95, dna: 20, color: "#f59e0b", accent: "#fef3c7", behavior: "timid", aura: null },
        { id: "fire_ant", stage: 2, name: "Red Fire Ant Soldier", bodyType: "earwig", minLv: 9, maxLv: 9, isElite: false, hp: 370, dmg: 48, speed: 105, size: 21, xp: 155, dna: 32, color: "#dc2626", accent: "#fca5a5", behavior: "aggressive", aura: "ACID JAWS" },
        { id: "rhino_beetle", stage: 2, name: "Horned Rhino Beetle", bodyType: "beetle", minLv: 11, maxLv: 11, isElite: true, hp: 560, dmg: 68, speed: 86, size: 27, xp: 240, dna: 48, color: "#65a30d", accent: "#bef264", behavior: "aggressive", aura: "THORN SHELL" },

        // STAGE 3: FUNGAL MYCELIUM CAVERN (Player enters at Lv.12 -> Mobs start at Lv.14! -> Boss is Lv.19)
        { id: "spore_grub", stage: 3, name: "Mycelium Spore Larva", bodyType: "grub", minLv: 14, maxLv: 14, isElite: false, hp: 640, dmg: 72, speed: 68, size: 19, xp: 175, dna: 35, color: "#2dd4bf", accent: "#ccfbf1", behavior: "timid", aura: null },
        { id: "water_strider", stage: 3, name: "Water Strider Nymph", bodyType: "strider", minLv: 16, maxLv: 16, isElite: false, hp: 880, dmg: 94, speed: 124, size: 24, xp: 265, dna: 52, color: "#06b6d4", accent: "#a5f3fc", behavior: "neutral", aura: null },
        { id: "spore_spider", stage: 3, name: "Spore-Weaver Spider", bodyType: "spider", minLv: 18, maxLv: 18, isElite: true, hp: 1220, dmg: 122, speed: 102, size: 28, xp: 390, dna: 75, color: "#9333ea", accent: "#f0abfc", behavior: "aggressive", aura: "MOLTEN AURA" },

        // STAGE 4: CRYSTAL GEODE TRENCH (Player enters at Lv.19 -> Mobs start at Lv.21! -> Boss is Lv.26)
        { id: "geode_bug", stage: 4, name: "Quartz Geode Isopod", bodyType: "earwig", minLv: 21, maxLv: 21, isElite: false, hp: 1420, dmg: 135, speed: 78, size: 21, xp: 290, dna: 55, color: "#a855f7", accent: "#f3e8ff", behavior: "timid", aura: null },
        { id: "crystal_mantis", stage: 4, name: "Quartz Scythe Mantis", bodyType: "mantis", minLv: 23, maxLv: 23, isElite: false, hp: 1850, dmg: 168, speed: 116, size: 28, xp: 420, dna: 80, color: "#c084fc", accent: "#f3e8ff", behavior: "aggressive", aura: "RAZOR AURA" },
        { id: "iron_centipede", stage: 4, name: "Ironclad Centipede", bodyType: "centipede", minLv: 25, maxLv: 25, isElite: true, hp: 2450, dmg: 205, speed: 124, size: 31, xp: 600, dna: 110, color: "#38bdf8", accent: "#0284c7", behavior: "aggressive", aura: "VENOM CLOUD" },

        // STAGE 5: MOLTEN MAGMA CORE (Player enters at Lv.26 -> Mobs start at Lv.28! -> Boss is Lv.33)
        { id: "magma_grub", stage: 5, name: "Sulfur Magma Larva", bodyType: "grub", minLv: 28, maxLv: 28, isElite: false, hp: 2700, dmg: 220, speed: 78, size: 22, xp: 420, dna: 80, color: "#fb923c", accent: "#fef08a", behavior: "timid", aura: null },
        { id: "pyro_beetle", stage: 5, name: "Basalt Pyro-Beetle", bodyType: "beetle", minLv: 30, maxLv: 30, isElite: false, hp: 3450, dmg: 265, speed: 108, size: 30, xp: 620, dna: 115, color: "#ea580c", accent: "#fed7aa", behavior: "aggressive", aura: "MOLTEN AURA" },
        { id: "magma_scorpion", stage: 5, name: "Abyssal Magma Scorpion", bodyType: "scorpion", minLv: 32, maxLv: 32, isElite: true, hp: 4400, dmg: 315, speed: 120, size: 35, xp: 880, dna: 160, color: "#e11d48", accent: "#fda4af", behavior: "aggressive", aura: "MOLTEN AURA" }
    ],

    // 7. 5 CHAPTER APEX BOSSES (MUST REACH BOSS LEVEL TO AWAKEN & DEFEAT!)
    BOSSES: [
        {
            stage: 1,
            name: "CRIMSON HORNET QUEEN",
            title: "Stage 1 Boss (Lv.5 Required) • Invader of the Apple Core",
            bodyType: "wasp",
            level: 5,
            hp: 540,
            dmg: 38,
            speed: 106,
            size: 38,
            xp: 180,
            dna: 65,
            color: "#ef4444",
            accent: "#facc15",
            aura: "QUEEN'S STING"
        },
        {
            stage: 2,
            name: "GOLIATH STAG BEETLE",
            title: "Stage 2 Boss (Lv.12 Required) • Guardian of the Taproot",
            bodyType: "beetle",
            level: 12,
            hp: 1450,
            dmg: 85,
            speed: 98,
            size: 44,
            xp: 380,
            dna: 110,
            color: "#3f6212",
            accent: "#a3e635",
            aura: "IRON CARAPACE"
        },
        {
            stage: 3,
            name: "BROODMOTHER ARACHNID",
            title: "Stage 3 Boss (Lv.19 Required) • Sovereign of the Mycelium Dark",
            bodyType: "spider",
            level: 19,
            hp: 2650,
            dmg: 148,
            speed: 108,
            size: 48,
            xp: 650,
            dna: 170,
            color: "#7e22ce",
            accent: "#22d3ee",
            aura: "MOLTEN AURA"
        },
        {
            stage: 4,
            name: "DIAMONDBACK SCOLOPENDRA",
            title: "Stage 4 Boss (Lv.26 Required) • Terror of the Geode Trench",
            bodyType: "centipede",
            level: 26,
            hp: 4300,
            dmg: 225,
            speed: 122,
            size: 52,
            xp: 980,
            dna: 250,
            color: "#6366f1",
            accent: "#e879f9",
            aura: "CRYSTAL THORNS"
        },
        {
            stage: 5,
            name: "CORE WORLD-EATER LEVIATHAN",
            title: "Final Boss (Lv.33 Required) • Ancient Titan of the Planetary Heart",
            bodyType: "scorpion",
            level: 33,
            hp: 6800,
            dmg: 330,
            speed: 128,
            size: 58,
            xp: 3000,
            dna: 500,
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