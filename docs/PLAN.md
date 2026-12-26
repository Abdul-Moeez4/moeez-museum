# Plan

## Architecture

The engine owns the frame loop and calls a list of `System`s (`fixedUpdate`, `update`, `dispose`). Content is data; systems read it. No framework and no global game state.

| Folder                | Responsibility                                     | Stage |
| --------------------- | -------------------------------------------------- | ----- |
| `core/`               | Game lifecycle, fixed-step loop, resource disposal | 1     |
| `render/`             | Renderer, resizing, cameras                        | 1     |
| `assets/`             | Model loading, caching, progress                   | 1     |
| `world/`              | Layout data, architecture, environment objects     | 1, 2  |
| `player/`, `physics/` | Input, first-person controller, colliders          | 3     |
| `data/`, `exhibits/`  | Portfolio records; reusable exhibit types          | 4     |
| `characters/`         | NPC animation and dialogue trees                   | 5     |
| `ui/`                 | Menus, minimap, directory, settings                | 1, 6  |
| `audio/`              | Web Audio                                          | 7     |

Rules: portfolio facts live only in `data/`; the directory and the 3D exhibits read the same records, so they cannot disagree. The directory must work even if WebGL fails.

## Coordinates and scale

- 1 unit = 1 metre. Three.js right-handed, +Y up.
- +X east, -Z north (into the building). Yaw 0 faces north.
- Origin: middle of the front door threshold, floor level.
- Visitor: eye height 1.65 m, capsule 1.75 m tall, radius 0.35 m. Walk 3 m/s, sprint 5.5 m/s.
- Doorways 2.4 m or wider. Ceilings 4.5 m, reception 6.5 m.

## Layout

```
                +------- Technical Lab -------+        z -36
                |          16 x 10            |
      +---------+------------+----------------+------+  z -26
      |       Writing        |     Certificates      |
      |       16 x 12        |       16 x 12         |
+-----+--------+-------------+-----------+-----------+--+  z -14
|   Projects   |        Reception        |  Experience  |
|   18 x 14    |         16 x 14         |   16 x 14    |
+--------------+----------[door]---------+--------------+  z 0
                   Forecourt and signage
                        (spawn z +12)
```

Every gallery connects to at least two others, so visitors can walk loops without backtracking. The source of truth is `src/world/layout.ts`, checked by tests for overlaps, doorway placement and reachability.

## Dependencies

| Package                                                | Why                                       | Added   |
| ------------------------------------------------------ | ----------------------------------------- | ------- |
| three                                                  | Rendering                                 | Now     |
| typescript, vite                                       | Types, builds                             | Now     |
| vitest, @playwright/test                               | Unit and browser tests                    | Now     |
| eslint, typescript-eslint, prettier, globals, @types/* | Code quality                              | Now     |
| @dimforge/rapier3d-compat                              | Character controller and colliders        | Stage 3 |
| gsap                                                   | Camera and UI transitions, only if needed | Stage 6 |

TypeScript is held at 6.0 because typescript-eslint does not yet accept 7.x.

## Assets needed

**From the owner (nothing here will be invented):**

1. Portfolio records for both degrees, the 8 projects, the 5 roles (Telenor Shared Services, ITSOLERA, National CERT Pakistan, ProtectLab, Teaching Assistant), and writing (SOC Chronicles, Blue Team Labs, Windows Forensics): dates, descriptions, technologies, links.
2. Certification and training list, with scans where they can be public. Redact ID numbers, phone numbers and addresses first: the site and repository are public.
3. Real project screenshots.
4. Public links (GitHub, LinkedIn, blog, email if wanted). No phone number.

**To source or build:** stone, wood and plaster textures; furniture, display cases, plants and trees; rigged characters with idle and walk animations; ambient sound and footsteps. Prefer CC0 sources (Poly Haven, ambientCG, Kenney, Quaternius) and record each licence in `docs/ASSET-LICENCES.md`. Custom pieces are made in Blender and exported as GLB.

## Stages

1. Foundation and engine. 2. Architecture and environment. 3. Movement and physics. 4. Exhibitions and portfolio data. 5. Characters and dialogue. 6. UI, navigation, minimap. 7. Audio, lighting, atmosphere. 8. Mobile. 9. Testing and deployment.

The deploy workflow is set up in Stage 1 so each stage can be published and tried.
