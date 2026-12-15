# Engineering notes

## Historical baseline

This interpretation follows the twin counter-rotating, three-valley Island Three concept. Each 32,000 m cylinder has a 4,000 m radius and alternating 60° land and window sectors. Reflectors provide a conceptual source of daylight. Background reading from the National Space Society includes [O’Neill cylinder space settlements](https://nss.org/o-neill-cylinder-space-settlement/) and [the science of living in space](https://isdc.nss.org/sessions/space-settlement/what-are-oneill-cylinders-the-science-of-living-in-space/).

## Derived quantities

For target acceleration g₀ = 9.80665 m/s² at R = 4000 m, ω = √(g₀/R) ≈ 0.049514 rad/s. T = 2π/ω ≈ 126.9 s gives 60/T ≈ 0.473 RPM. The two angular positions are ±ωt. Equal and opposite angular velocities cancel spin angular momentum only with matching moments of inertia. For a stationary observer in the rotating frame, apparent outward acceleration is ω²r. At 2 km radius it is half standard gravity and at the axis it vanishes. Pausing rotation freezes animation while retaining nominal design gravity.

The Y axis is longitudinal. Arc length s gives θ = s/R. For height h the position is ((R−h)cos θ, y, (R−h)sin θ). Local up is (−cos θ, 0, −sin θ). Mesh strips sample this mapping continuously across each valley. Small rigid structures use tangent bases. The walker follows the rotating frame, recomputes the basis, clamps the valley bounds and samples triangular ground heights. Jump velocity integrates local radial acceleration. No inertial trajectory solver, Coriolis deflection or momentum transfer is included. Free flight intentionally uses a fixed orientation reference in the rotating frame to cross the zero-gravity axis without a singularity.

## Artistic and engineering assumptions

- One million people across both habitats is a scenario assumption. Population labels are illustrative shares by district class. No carrying capacity, resource sufficiency or structural safety is inferred.
- The design places the axes 22.4 km apart. Ring pods, cargo craft, station spacing, individual architecture, transport, dock bearings, solar panels and radiator placement are conceptual. The connecting truss and berths remain stationary while the hulls spin. Traffic loops at the route endpoints. The model does not simulate braking, timetables, docking contact or the full population.
- The Earth–Moon L5 setting is contextual. Actual distances from ideal L5 to Earth and Moon are each about 384,400 km, and to the Sun about 150 million km. The sky uses distances of hundreds of kilometers, exaggerated angular sizes and illustrative directions. There is no orbital propagation or accurate planetary geography.
- The daylight factor clamps 0.5 + 2 sin((hour−6)π/12) to [0,1]. It drives reflector hinge angles, atmospheric tint, interior fill and directional light and emissive window patterns. This approximates redirected sunlight. It does not trace rays, solve thermal balance or predict lux. Transparent glass, metal finish, vegetation, clouds and city textures use procedural approximations.
- All overlays are conceptual. District colors, moving beads for flows, arrows and clickable labels summarize design intent. The overlay is drawn through occluders for readability. Radiation shielding has no modeled dose response.

## Code and performance

- **src/model.ts** contains dimensions, physics, seeded random stream, district schedule, river, terrain and collision math. Change config.seed to vary parcels, vegetation and detailing. The road grid and macro zoning are deliberately planned. Geometry sampling counts assume the supplied dimensions.
- **src/mesh.ts** provides curved indexed strips, procedural CanvasTextures and shared per-geometry/per-material InstancedMesh batches. **src/orbit.ts** builds the stationary and rotating layers and sky. **src/city.ts** divides six valleys into 96 two-kilometer tiles. The random stream is keyed by habitat, valley and tile. Fine detail repeats the base layout stream.
- **src/main.ts** owns WebGL rendering, frame selection, the clock, controls, camera interpolation and DOM. **src/locale.ts** holds descriptions and the bilingual string selector. **src/overlays.ts** builds optional geometry. **src/style.css** handles responsive layout.
- Road meshes are merged by material. Three.js frustum-culls objects. Base tiles and simplified distant blocks are built at startup. Within 800 m of the surface, street details use a rolling window of 3, 5, 7 or 9 cells of 200 m each depending on preset. Leaving a neighborhood releases the instance buffers. Lower presets simplify terrain across the axis. Vehicles switch to detailed models within 230, 400, 650 or 900 axial meters in the active valley. Distant traffic transforms still update. Low, Medium, High and Ultra use pixel multipliers of 0.58, 0.85, 1 and 1.3 on device pixel ratio capped at 1.5. Full tile radii are 6.6, 10.5, 18 and 34 km. Cutaway keeps the inspected habitat detailed. Near-plane adjustment reduces depth artifacts across scales.
- Start on Low for integrated graphics. For comparison on the requested Core 5 220H, use a production build at 1920 × 1200 and browser zoom 100%, confirm hardware WebGL acceleration, warm up each camera and record FPS over at least a minute in orbit, downtown and flight. Rendering speed depends on fill rate, graphics drivers and scene. The 30 FPS target needs a measurement on that hardware.


## V1.1 implementation

- **src/walk.ts** integrates velocity in steps of at most 1/120 second with exponential smoothing. It caps catch-up at one second after stalls. Collision uses the same parcel positions and dimensions as generation, with 45 cm clearance on each side. Testing the two surface coordinates independently permits sliding along walls. The platform edge blocks uphill approaches. Use Destinations for platform entry. Change walk, sprint and eye in **src/model.ts** to tune speeds and height.
- **src/street.ts** builds local facades, signs, road furniture, planted banks and pedestrian areas. **src/vehicle.ts** constructs the nearby traffic models. The road vehicles and trains share routes with their distant representations.
- **src/materials.ts** scales a window atlas to approximately 3.6 m floors and 3.2 m bays on rectangular towers. Water uses moving surface-coordinate waves and a Fresnel approximation of the sky. Higher presets add ripple frequencies. Light pools are additive radial gradients. High and Ultra add a local shadow map and a nearby street lamp in Walk at night. Atmospheric density falls from 0.000092 to 0.000060 per meter.
