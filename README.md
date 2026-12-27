<div align="center">
  <img src="./public/assets/aistudio/file_00000000ba5c921199b7a6cb83eb9f6e_1ba209a0.png" alt="Raypath : Laser Puzzle Game logo" width="128" />

  <h1>Raypath : Laser Puzzle Game</h1>

  <p>A minimalist optical puzzle game with color filters, combiners, quantum portals, overcharged absorbers, live-beam editing, and player-placeable optical pieces across 100 solver-verified levels.</p>
</div>

---

## Overview

**Raypath : Laser Puzzle Game** challenges you to route electric plasma laser light through an optical grid to illuminate every crystal target. Rotate mirrors, **place missing optical pieces from your tray**, shift laser colors with changeable filters, blend primary beams inside combiners, warp through paired portals, and adjust everything **live while the beam is firing**.

Designed mobile-first with a calm dark obsidian aesthetic, Inter typography, live additive-blend electric plasma rendering, and procedural Web Audio sound effects + ambient background music.

## Gameplay & Mechanics

- **Laser Emitters** — Fire primary cyan-white or colored plasma beams in a fixed direction. Emitters glow from the start so the source is always unmistakable.
- **Placeable Optical Tray** — Across most levels, key mirrors, filters, absorbers, and combiners start in your tray below the grid. Tap or drag them onto empty cells, reposition them anytime, or right-click / drag back to the tray to return them.
- **Live Beam Rerouting** — Adjust mirrors, cycle filters, and place or move items **while the laser is active** to watch the beam reroute instantaneously.
- **Rotatable & Fixed Mirrors (`/` & `\`)** — Tap to flip orientation; pinned mirrors stay locked as anchors.
- **Obstacles** — Faceted deflectors that block laser beams completely.
- **Absorbers & Overcharged Absorbers** — Standard absorbers charge from 1 beam and fire amber secondary beams. **Overcharged Absorbers** display multiple charge sockets and require 2+ distinct beams before discharging.
- **Changeable Color Filters** — Optical glass lenses that tint passing beams. Tap to cycle **Red → Blue → Yellow**.
- **Color Combiners** — Mix two incoming primary beams using RYB optics (**Red + Blue = Purple**, **Red + Yellow = Orange**, **Blue + Yellow = Green**) and emit the combined color.
- **Quantum Portals** — Linked ring pairs (`A`, `B`, etc.) that teleport a beam instantaneously while preserving its direction and color.
- **Color-Matched Targets** — Pass-through crystal prisms. Colored targets only activate when struck by a matching beam color.

## Level Progression (100 Levels · 300 Stars)

| Chapter | Levels | Focus |
| :--- | :---: | :--- |
| **01. Reflection** | 1–10 | Mirrors, reflection basics, and tray placement |
| **02. Obstacles** | 11–20 | Routing around blocking deflectors |
| **03. Absorption** | 21–30 | Charging absorbers & chain reactions |
| **04. Color Filters** | 31–42 | Red, blue, and yellow optical filters |
| **05. Portals** | 43–54 | Paired wormhole warps |
| **06. Overcharge** | 55–66 | Dual-input overcharged absorbers |
| **07. Color Mixing** | 67–78 | Combiners blending Purple, Orange & Green |
| **08. Spectrum** | 79–88 | Filters + portals + multi-color targets |
| **09. Twin Fusion** | 89–95 | Portals, combiners, and absorbers together |
| **10. Mastery** | 96–100 | 7×7 & 8×8 grand finale circuits |

## Controls

### Touch & Mouse
- **Tap tray item → Tap empty cell** (or **Drag & Drop**) — Place an item on the grid
- **Tap / Click mirror** — Flip mirror angle (`/` ↔ `\`)
- **Tap / Click filter** — Cycle filter color (`Red → Blue → Yellow`)
- **Drag placed item** — Move to another empty cell or drop on the tray to return
- **Right-click / Shift+click placed item** — Return to tray
- **Play / Stop** — Fire or stop the laser (live edits work while lit!)
- **Undo / Reset** — Step back or reset the level

### Keyboard Shortcuts
| Key | Action |
| :--- | :--- |
| `Space` | Play / Stop laser |
| `Z` | Undo last move |
| `R` | Reset level |
| `H` | Highlight one subtle hint (placement, filter, or mirror) |
| `Esc` | Cancel selection, close modal, or return to Journey Map |

## Features

- **100 solver-verified levels** across 10 chapters with a connected **Journey Map** showing chapter progress, 3-star mastery links, and quick **Continue**
- **Mixed-placement puzzles** with a sleek optical tray, drag-and-drop repositioning, and ghost placement hints
- **Real-time live beam rerouting** with multi-color additive plasma arcs, photon pulses, specular mirror reflections, combiner blooms, and sparks
- **Near-miss diagnostics** for wrong beam colors, partial overcharge/combiner inputs, blocked lines, close misses, and remaining tray items
- **Procedural ambient background music** (`Fmaj9 → Am9 → Dm9 → Cmaj9`) + full Web Audio SFX suite with independent Settings controls
- Automatic local save (`localStorage`) for unlocked levels, best stars, best moves, seen tutorials, and settings

## Local Development

```bash
npm install
npm run dev
npm run lint
npm run build
npx --yes tsx --test src/game/engine.test.ts
```

## License

Apache-2.0
