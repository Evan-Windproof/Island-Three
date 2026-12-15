# Island Three 1.1

A browser-based, procedural interpretation of Gerard K. O’Neill’s paired space habitats. Explore at orbital, aerial and street scale in English or Simplified Chinese.

![The settlement in orbit](docs/screenshots/overview.jpg)

## Run locally

Use Node.js 22 or 24, npm and a WebGL 2 desktop browser. From the directory containing package.json run

```sh
npm install
npm run dev
```

Follow the local URL printed by Vite. To verify and serve an optimized build run

```sh
npm run check
npm test
npm run build
npm run preview
```

## Explore

- **1 · Orbit** — drag to rotate, right-drag to pan, scroll to zoom. Open Destinations with the map pin. Pick habitat A or B and one of its three valleys, then select a landmark by name or on the strip map.
- **2 · Cutaway** — the selected habitat loses its outer shell and nearest valley. Use Layers to restore structure, toggle the axis or superimpose conceptual data. Zoom in for inspection.
- **3 · Walk** — click to capture the pointer, move with WASD, hold Left Shift to sprint at 6.5 m/s and press Space once per jump. Walking speed is 1.5 m/s. Look up to see the other valleys. Esc releases the mouse. Drag to look if capture is unavailable.
- **4 · Fly** — use WASD and E/Q for ascent and descent in the starting frame. Scroll to set speed. Flight can pass through the axis and hull.
- **5 · Tour** — nine views repeat automatically. Select another camera to leave. H hides and restores the interface.
- The lower clock controls simulation pause, speed and local solar time. In Graphics, enable head bob or a 3° sprint field of view increase as desired. High and Ultra offer shadow resolutions from 512 to 2048 or Off. The sliders panel controls spin, daylight acceleration and reset. By default one real second advances physical motion one second and the local clock one minute. Camera motion stays independent.
- The footer reports world coordinates in meters, approximate distance to the selected cylindrical surface, local nominal artificial gravity and walking speed or selected flight speed. Orbit speed is not measured. RPM describes nominal spin, independent of playback multiplier.

## Publish a static site

Run `npm ci && npm run build` in CI. Publish **the contents of dist/** including assets and third-party notices. Vite emits relative paths for subdirectory hosting. For GitHub Pages upload dist as the Pages artifact and deploy it with the Pages workflow. For GitLab Pages set the Pages job’s publish directory to dist. For Cloudflare Pages use the same build command and set the output directory to dist. Serve over HTTP(S). No application server, tokens, external models or CDN are required.

See the [changelog](CHANGELOG.md), [architecture, science and performance](docs/design.md) and the [validation report](docs/report.md).

## License

MIT. All generated imagery and geometry originate in this project. The runtime bundles Three.js including OrbitControls and BufferGeometryUtils (MIT), and Lucide icons (ISC and inherited notices). See [bundled licenses](public/THIRD-PARTY-NOTICES.txt). Development uses Vite (MIT), TypeScript (Apache-2.0), tsx (MIT) and type declarations. The lockfile pins transitive dependencies.
