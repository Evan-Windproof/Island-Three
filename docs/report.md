# Island Three development report

The application lives in the Space-Cities checkout. [Run and deploy](../README.md) with npm and Vite. See [engineering notes](design.md) for the module guide, historical sources, physical model, rendering choices and performance procedure.

## Delivered

- Twin counter-rotating cylinders with glazed openings, segmented hulls, endcaps, six hinged mirrors, service rings, external farms, bearings, solar arrays, cargo craft and an axial docking bridge. The surrounding sky is procedural.
- Six landscapes share a cylindrical coordinate system. Districts include downtown towers, low-rise housing, civic blocks, industrial tanks, crop fields, orchards, forest, water and reserves. The transport visualization includes moving trains, roads, representative pedestrians and cars, station platforms and radial lifts.
- Five cameras, a time slider with pause and speed controls, layer switches, eleven conceptual overlay choices, searchable destinations, a schematic map, four resolution and detail presets, two languages, fullscreen, science and controls panels.

## Validation

Installed dependencies and launched both Vite dev and production preview. TypeScript checking and all eight Node tests passed. Tests cover cylindrical coordinates and vertical direction, rotation and gravity, repeatable random streams, daylight and terrain, floor sampling, district coverage, station platforms and valley navigation. The static production build completed. Vite warned that the JavaScript bundle exceeds 500 kB minified (about 565 kB, 150 kB gzip).

Headless Linux Chromium with WebGL software rendering exercised these behaviors during development. An external Playwright harness inspected scene state in memory and advanced frames for interaction tests. It checked orbit drag and zoom, opposite spin angles, train displacement, pause, walking movement and jump, flight movement, cutaway selection, all four presets, all overlay selections, night and noon mirror states, habitat B station navigation, Chinese locale and tour entry. Viewports included 1200 × 800, 1152 × 768 and 390 × 844. The production preview also rendered the corrected platform and a second valley. No uncaught browser errors were observed in the completed checks. Early material and favicon warnings were fixed. Software rendering issued GPU readback stall warnings during capture.

**Performance remains unverified on the requested hardware.** Real-time software-rendered captures showed roughly 1–4 FPS. Scripted screenshots using controlled frame timestamps are for visual inspection only. There was no Core 5 220H integrated GPU, Arch Linux or Windows hardware run. The full tour cycle, pointer-lock interactions, fullscreen and real public hosting have not been exhaustively verified.

## Screenshots

- [Settlement overview](screenshots/overview.jpg)
- [Engineering cutaway](screenshots/engineering.jpg)
- [Free flight](screenshots/air.jpg)
- [Meridian City](screenshots/city.jpg) and [night lighting](screenshots/night.jpg)
- [Station platform](screenshots/station.jpg)
- [Second valley](screenshots/valley.jpg)
- [Chinese narrow layout](screenshots/mobile.jpg)

## Limits

- This is an interactive architectural visualization. The physical spin and gravity formulas are analytic. Optics, astronomical scale, population distribution, shielding, air, water, agriculture and energy flows are illustrative. It does not model closed-loop life support, structural load margins or individual economic activity.
- District archetypes represent groups of uses. Restaurants, libraries, emergency services, schools, hospitals, research and individual industrial processes do not each have unique usable facilities. Buildings have no explorable interiors. Hangars, cargo, maintenance, bearings, radiator panels and external agricultural units are simplified geometry. Traffic and animated lifts are visual routes without boarding or scheduling.
- Walking collision follows the terrain, approximate water surface, crossings and platforms. There is no general building or vehicle collision system. Platform edges can produce sudden changes in elevation. Free flight can pass through solid objects. Camera blends can cross geometry. Fine details can pop into view, distant surfaces may flicker and the lighting uses no ray tracing or dynamic cast shadows.
- The minimap is a longitudinal schematic. Overlay paths and labels can overlap or show through structures. The interface scales to narrow viewports, but keyboard and mouse are required for full exploration.
