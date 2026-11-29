// ============================================================================
// SPORELING v5.0: APPLE-TO-ABYSS EVOLUTION - DATA & CONFIGURATION
// File: js/2-data-config.js
// ============================================================================

window.GameData = {
    // 1. 5 DISTINCT CHAPTER BIOMES (FROM ORCHARD APPLE TO MAGMA CORE)
    STAGES: [
        {
            id: 1,
            name: "THE ORCHARD APPLE",
            stratumTag: "STRATUM 0 • CANOPY FRUIT",
            subtitle: "Chew through the juicy apple pulp, evade wasps & outgrow the fruit!",
            depthLabel: "0m (Tree Canopy)",
            baseDepthMeters: 0,
            targetXP: 180,
            levelCap: 5,
            gridCols: 44,
            gridRows: 44,
            tileSize: 48,
            // Apple interior palette: golden-yellow juicy flesh with red peel border
            bgOuter: "#1b3019",
            bgCavern: "#3d2914",
            tilePrimary: "#e8c55a",
            tileSecondary: "#d9b143",
            tileBorder: "#b88c28",
            tileHard: "#6e471b", // Apple core woody walls
            tilePeel: "#c92a2a", // Outer red apple skin
            ambientParticleColor: "rgba(255, 230, 128, 0.45)",
            nutrientName: "Sweet Apple Pulp",
            specialClusterName: "Honey Nectar Pocket",
            specialClusterColor: "#ffbe0b",
            buffName: "Sugar Rush (+35% Speed & Drill)",
            buffType: "speed",
            cutscene: {
                title: "OUTGROWN THE APPLE!",
                caption: "The hollowed apple snaps off the branch and crashes onto the forest floor...",
                nextTitle: "ENTERING STRATUM I: FOREST ROOT TOPSOIL",
                type: "apple_fall"
            }
        },
        {
            id: 2,
            name: "FOREST ROOT TOPSOIL",
            stratumTag: "STRATUM I • 120m DEPTH",
            subtitle: "Burrow beneath the fallen apple through rich loam, tree roots & beetles!",
            depthLabel: "120m",
            baseDepthMeters: 120,
            targetXP: 520,
            levelCap: 11,
            gridCols: 52,
            gridRows: 52,
            tileSize: 48,
            bgOuter: "#120c07",
            bgCavern: "#1c130b",
            tilePrimary: "#4a3219",
            tileSecondary: "#3d2813",
            tileBorder: "#2b1b0c",
            tileHard: "#5c4028", // Knotty tree roots
            tilePeel: "#26170a",
            ambientParticleColor: "rgba(180, 130, 75, 0.35)",
            nutrientName: "Organic Root Fiber",
            specialClusterName: "Amber Sap Nodule",
            specialClusterColor: "#f77f00",
            buffName: "Bark Carapace (+40% Armor)",
            buffType: "armor",
            cutscene: {
                title: "TAPROOT BEDROCK SHATTERED!",
                caption: "Your jaws crack the deep forest bedrock, opening a glowing chasm below...",
                nextTitle: "ENTERING STRATUM II: FUNGAL MYCELIUM CAVERN",
                type: "root_break"
            }
        },
        {
            id: 3,
            name: "FUNGAL MYCELIUM CAVERN",
            stratumTag: "STRATUM II • 950m DEPTH",
            subtitle: "Consume glowing cyan mushrooms for Radiant Sight & hunt Spore-Spiders!",
            depthLabel: "950m",
            baseDepthMeters: 950,
            targetXP: 1150,
            levelCap: 17,
            gridCols: 56,
            gridRows: 56,
            tileSize: 48,
            bgOuter: "#071117",
            bgCavern: "#0d1b24",
            tilePrimary: "#243b35",
            tileSecondary: "#1c2e2a",
            tileBorder: "#12211e",
            tileHard: "#2f4f4f",
            tilePeel: "#091417",
            ambientParticleColor: "rgba(0, 245, 212, 0.45)",
            nutrientName: "Mycelium Hyphae",
            specialClusterName: "Glowing Cyan Mushroom",
            specialClusterColor: "#00f5d4",
            buffName: "Radiant Glow Sight (+50% Vision & Bite)",
            buffType: "sight",
            cutscene: {
                title: "MYCELIUM FLOOR COLLAPSED!",
                caption: "Bioluminescent spores swirl as you plunge into the crystalline crust...",
                nextTitle: "ENTERING STRATUM III: CRYSTAL GEODE TRENCH",
                type: "fungal_drop"
            }
        },
        {
            id: 4,
            name: "CRYSTAL GEODE TRENCH",
            stratumTag: "STRATUM III • 2,400m DEPTH",
            subtitle: "Use Tectonic Dash to shatter quartz barriers & ambush Crystal Mantises!",
            depthLabel: "2,400m",
            baseDepthMeters: 2400,
            targetXP: 2200,
            levelCap: 25,
            gridCols: 60,
            gridRows: 60,
            tileSize: 48,
            bgOuter: "#0d091a",
            bgCavern: "#140e26",
            tilePrimary: "#2d2347",
            tileSecondary: "#231b38",
            tileBorder: "#181129",
            tileHard: "#5a3d8a", // Dense amethyst wall
            tilePeel: "#100a1f",
            ambientParticleColor: "rgba(181, 101, 255, 0.45)",
            nutrientName: "Mineral Geode Vein",
            specialClusterName: "Resonant Quartz Cluster",
            specialClusterColor: "#c77dff",
            buffName: "Crystalline Mandibles (2x Drill & Crit)",
            buffType: "crit",
            cutscene: {
                title: "TECTONIC FAULT BREACHED!",
                caption: "Molten magma erupts from the abyssal fissure as your carapace adapts to extreme heat...",
                nextTitle: "ENTERING STRATUM IV: MOLTEN MAGMA CORE",
                type: "magma_plunge"
            }
        },
        {
            id: 5,
            name: "MOLTEN MAGMA CORE",
            stratumTag: "STRATUM IV • 5,000m ABYSS",
            subtitle: "Survive [MOLTEN AURA] Scorpions and slay the Core World-Eater Leviathan!",
            depthLabel: "5,000m",
            baseDepthMeters: 5000,
            targetXP: 4000,
            levelCap: 35,
            gridCols: 64,
            gridRows: 64,
            tileSize: 48,
            bgOuter: "#170505",
            bgCavern: "#240808",
            tilePrimary: "#3b1712",
            tileSecondary: "#2e110d",
            tileBorder: "#1f0907",
            tileHard: "#782216", // Cooling magma basalt
            tilePeel: "#120303",
            ambientParticleColor: "rgba(255, 90, 31, 0.55)",
            nutrientName: "Volcanic Sulfur Vein",
            specialClusterName: "Molten Core Heart",
            specialClusterColor: "#ff5400",
            buffName: "Molten Overdrive (+60% All Stats & Burn)",
            buffType: "overdrive",
            cutscene: {
                title: "APEX SUBTERRANEAN GOD!",
                caption: "From a tiny larva inside an orchard apple to the supreme sovereign of the planetary core!",
                nextTitle: "VICTORY — ENDLESS CORE OVERDRIVE UNLOCKED",
                type: "victory"
            }
        }
    ],

    // 2. 10 MORPHOLOGY TYPES (INSPIRED BY DEEP BURROW CUSTOMIZER)
    MORPHOLOGIES: [
        { id: "segmented", name: "Orchard Larva", icon: "🐛", desc: "Balanced burrowing speed & smooth segment agility", speedMult: 1.05, dmgMult: 1.0, hpMult: 1.0, drillMult: 1.0, spineStyle: "none" },
        { id: "spiked", name: "Thorn Piercer", icon: "🌵", desc: "+25% Bite Damage & thorny lateral spines", speedMult: 1.0, dmgMult: 1.25, hpMult: 1.0, drillMult: 1.1, spineStyle: "spikes" },
        { id: "armored", name: "Chitin Carapace", icon: "🛡️", desc: "+35% Max Health & heavy overlapping plates", speedMult: 0.94, dmgMult: 1.05, hpMult: 1.35, drillMult: 1.15, spineStyle: "plates" },
        { id: "glowing", name: "Bioluminescent", icon: "✨", desc: "+30% Buff duration & glowing neon lateral fins", speedMult: 1.12, dmgMult: 1.05, hpMult: 1.0, drillMult: 1.0, spineStyle: "fins" },
        { id: "crystal", name: "Quartz Driller", icon: "💎", desc: "+45% Hard-Rock Drilling & crystal back shards", speedMult: 1.0, dmgMult: 1.18, hpMult: 1.15, drillMult: 1.45, spineStyle: "crystal" },
        { id: "venomous", name: "Venom Centipede", icon: "🧪", desc: "Poison bite slows prey & rapid articulated legs", speedMult: 1.15, dmgMult: 1.20, hpMult: 0.95, drillMult: 1.0, spineStyle: "legs" },
        { id: "hornet", name: "Waspslayer", icon: "🐝", desc: "High-speed dash cooldown -25% & stinger tail", speedMult: 1.18, dmgMult: 1.15, hpMult: 1.0, drillMult: 1.05, spineStyle: "stinger" },
        { id: "magma", name: "Magma Wyrm", icon: "🔥", desc: "Immune to Molten Aura burn + fiery body aura", speedMult: 1.05, dmgMult: 1.30, hpMult: 1.20, drillMult: 1.25, spineStyle: "flame" },
        { id: "abyssal", name: "Abyssal Stalker", icon: "👁️", desc: "Leech 15% HP on bite & eerie deep-trench feelers", speedMult: 1.08, dmgMult: 1.22, hpMult: 1.15, drillMult: 1.1, spineStyle: "feelers" },
        { id: "starlight", name: "Cosmic Sovereign", icon: "⭐", desc: "+20% All Stats & radiant astral crown", speedMult: 1.20, dmgMult: 1.25, hpMult: 1.25, drillMult: 1.30, spineStyle: "astral" }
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
        { id: "obsidian", name: "Shadow Burrower", body: "#475569", core: "#cbd5e1", border: "#0f172a", accent: "#38bdf8" }
    ],

    // 4. 3 ACTIVE DRILL / COMBAT SKILLS (SPACE / RIGHT-CLICK)
    MOUTHS: [
        {
            id: "crusher",
            name: "Tectonic Drill Jaws",
            skillName: "TECTONIC DASH",
            skillDesc: "Invulnerable high-speed drilling burst that shatters hard rock & crushes prey",
            cooldown: 3.5,
            dmgMult: 1.25,
            speedMult: 1.0
        },
        {
            id: "spitter",
            name: "Acid Dissolver Mandibles",
            skillName: "ACID SPIT BARRAGE",
            skillDesc: "Fires 3 corrosive acid globes that melt dirt tiles & poison armored bugs",
            cooldown: 2.6,
            dmgMult: 1.05,
            speedMult: 1.08
        },
        {
            id: "leech",
            name: "Vampiric Proboscis",
            skillName: "BLOOD HARPOON",
            skillDesc: "Launches a barbed tongue that reels in prey, steals 25% HP & breaks tiles",
            cooldown: 3.8,
            dmgMult: 1.15,
            speedMult: 1.05
        }
    ],

    // 5. PER-SEGMENT EVOLUTION ORGANS (UNLOCKED ON LEVEL UP)
    SEGMENT_ORGANS: [
        { id: "none", name: "Smooth Segment", icon: "⚪", desc: "Streamlined segment" },
        { id: "spikes", name: "Razor Thorns", icon: "🗡️", desc: "+12% Contact & Bite Damage" },
        { id: "chitin", name: "Chitin Shield", icon: "🛡️", desc: "+22 Max Health & -8% Damage Taken" },
        { id: "cilia", name: "Burrow Legs", icon: "🦵", desc: "+8% Movement & Digging Speed" },
        { id: "gland", name: "Biolum Bulb", icon: "💡", desc: "+15% Passive HP Regen & Glow" }
    ],

    // 6. DISTINCT ARTHROPOD & INSECT SPECIES (NO MORE "ALL WORMS LOOK THE SAME")
    // bodyType controls the procedural renderer: 'grub', 'earwig', 'wasp', 'beetle', 'spider', 'strider', 'centipede', 'mantis', 'scorpion'
    ENEMIES: [
        // STAGE 1: INSIDE THE APPLE
        { id: "maggot", stage: 1, name: "Fruit-Fly Larva", bodyType: "grub", minLv: 1, maxLv: 2, hp: 38, dmg: 6, speed: 55, size: 15, xp: 16, color: "#fef08a", accent: "#ca8a04", behavior: "timid", aura: null },
        { id: "earwig", stage: 1, name: "Orchard Earwig", bodyType: "earwig", minLv: 2, maxLv: 3, hp: 75, dmg: 12, speed: 85, size: 19, xp: 28, color: "#9a3412", accent: "#fdba74", behavior: "neutral", aura: null },
        { id: "wasp", stage: 1, name: "Yellowjacket Invader", bodyType: "wasp", minLv: 3, maxLv: 4, hp: 115, dmg: 19, speed: 108, size: 22, xp: 45, color: "#eab308", accent: "#171717", behavior: "aggressive", aura: "VENOM STING" },

        // STAGE 2: FOREST ROOT TOPSOIL
        { id: "amber_grub", stage: 2, name: "Amber Root Grub", bodyType: "grub", minLv: 5, maxLv: 6, hp: 140, dmg: 14, speed: 60, size: 18, xp: 42, color: "#f59e0b", accent: "#fef3c7", behavior: "timid", aura: null },
        { id: "fire_ant", stage: 2, name: "Red Fire Ant Soldier", bodyType: "earwig", minLv: 6, maxLv: 8, hp: 210, dmg: 26, speed: 105, size: 20, xp: 68, color: "#dc2626", accent: "#fca5a5", behavior: "aggressive", aura: "ACID JAWS" },
        { id: "rhino_beetle", stage: 2, name: "Horned Rhino Beetle", bodyType: "beetle", minLv: 8, maxLv: 10, hp: 340, dmg: 35, speed: 82, size: 26, xp: 105, color: "#65a30d", accent: "#bef264", behavior: "aggressive", aura: "THORN SHELL" },

        // STAGE 3: FUNGAL MYCELIUM CAVERN
        { id: "water_strider", stage: 3, name: "Water Strider Nymph", bodyType: "strider", minLv: 11, maxLv: 13, hp: 390, dmg: 38, speed: 125, size: 24, xp: 135, color: "#06b6d4", accent: "#a5f3fc", behavior: "neutral", aura: null },
        { id: "spore_spider", stage: 3, name: "Spore-Weaver Spider", bodyType: "spider", minLv: 13, maxLv: 16, hp: 540, dmg: 52, speed: 98, size: 27, xp: 185, color: "#9333ea", accent: "#f0abfc", behavior: "aggressive", aura: "MOLTEN AURA" },

        // STAGE 4: CRYSTAL GEODE TRENCH
        { id: "crystal_mantis", stage: 4, name: "Quartz Scythe Mantis", bodyType: "mantis", minLv: 18, maxLv: 21, hp: 780, dmg: 74, speed: 115, size: 28, xp: 260, color: "#c084fc", accent: "#f3e8ff", behavior: "aggressive", aura: "RAZOR AURA" },
        { id: "iron_centipede", stage: 4, name: "Ironclad Centipede", bodyType: "centipede", minLv: 20, maxLv: 24, hp: 1050, dmg: 88, speed: 122, size: 30, xp: 340, color: "#38bdf8", accent: "#0284c7", behavior: "aggressive", aura: "VENOM CLOUD" },

        // STAGE 5: MOLTEN MAGMA CORE
        { id: "pyro_beetle", stage: 5, name: "Basalt Pyro-Beetle", bodyType: "beetle", minLv: 26, maxLv: 29, hp: 1450, dmg: 110, speed: 105, size: 30, xp: 460, color: "#ea580c", accent: "#fed7aa", behavior: "aggressive", aura: "MOLTEN AURA" },
        { id: "magma_scorpion", stage: 5, name: "Abyssal Magma Scorpion", bodyType: "scorpion", minLv: 28, maxLv: 33, hp: 1950, dmg: 138, speed: 118, size: 34, xp: 620, color: "#e11d48", accent: "#fda4af", behavior: "aggressive", aura: "MOLTEN AURA" }
    ],

    // 7. 5 CHAPTER APEX BOSSES
    BOSSES: [
        {
            stage: 1,
            name: "CRIMSON HORNET QUEEN",
            title: "Stage 1 Boss • Invader of the Apple Core",
            bodyType: "wasp",
            level: 5,
            hp: 360,
            dmg: 26,
            speed: 105,
            size: 38,
            xp: 200,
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
            hp: 850,
            dmg: 48,
            speed: 95,
            size: 44,
            xp: 450,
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
            hp: 1550,
            dmg: 72,
            speed: 108,
            size: 48,
            xp: 900,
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
            hp: 2600,
            dmg: 105,
            speed: 124,
            size: 52,
            xp: 1600,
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
            hp: 4500,
            dmg: 155,
            speed: 130,
            size: 58,
            xp: 5000,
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