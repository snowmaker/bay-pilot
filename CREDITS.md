# Credits

Bay Pilot was designed by Jared Friedman and built with Astra 6.3. Everything not listed here was made for this game (see [LICENSE](LICENSE) and [LICENSE-ASSETS.md](LICENSE-ASSETS.md)).

## Code shipped in the game

| Component | Where | Source | License |
| --- | --- | --- | --- |
| three.js r187 | bundled into `web/index.html` | https://threejs.org · https://github.com/mrdoob/three.js | MIT (notice embedded in `web/index.html`) |
| meshoptimizer decoder (via three.js GLTFLoader) | bundled into `web/index.html` | https://github.com/zeux/meshoptimizer | MIT, © Arseny Kapoulkine ([src/NOTICE.txt](src/NOTICE.txt)) |
| Basis Universal transcoder | `web/assets/basis/basis_transcoder.js`, `.wasm` | https://github.com/BinomialLLC/basis_universal (distributed with three.js) | Apache License 2.0 ([src/NOTICE.txt](src/NOTICE.txt)) |

Build and test tools (not shipped in `web/`): esbuild (MIT), glTF Transform (MIT), meshoptimizer (MIT), Playwright (Apache 2.0). The asset generators in `build/` use NumPy, SciPy, OpenCV, Pillow, shapely, rasterio, trimesh, fontTools and Blender, under their own open-source licenses.

## Source materials (CC0)

All of these were downloaded at build time and processed (cropped, recoloured, tiled, baked, decimated or re-rendered); only the derived assets ship. Poly Haven assets are CC0: https://polyhaven.com/license

- **Skies and light probes (Poly Haven HDRIs):** [umhlanga_sunrise](https://polyhaven.com/a/umhlanga_sunrise), [kloofendal_38d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky), [overcast_soil_puresky](https://polyhaven.com/a/overcast_soil_puresky), [belfast_sunset_puresky](https://polyhaven.com/a/belfast_sunset_puresky), [industrial_sunset_puresky](https://polyhaven.com/a/industrial_sunset_puresky)
- **Textures (Poly Haven):** [green_metal_rust](https://polyhaven.com/a/green_metal_rust), [rusty_metal_03](https://polyhaven.com/a/rusty_metal_03), [rusty_painted_metal](https://polyhaven.com/a/rusty_painted_metal), [dirty_concrete](https://polyhaven.com/a/dirty_concrete), [painted_concrete_02](https://polyhaven.com/a/painted_concrete_02), [poly_wool_herringbone](https://polyhaven.com/a/poly_wool_herringbone), [knitted_fleece](https://polyhaven.com/a/knitted_fleece), [brown_leather](https://polyhaven.com/a/brown_leather), [teak_veneer](https://polyhaven.com/a/teak_veneer), [fine_grained_wood](https://polyhaven.com/a/fine_grained_wood), [rock_face_04](https://polyhaven.com/a/rock_face_04), [rock_face_03](https://polyhaven.com/a/rock_face_03), [aerial_rocks_02](https://polyhaven.com/a/aerial_rocks_02), [withered_grass](https://polyhaven.com/a/withered_grass), [aerial_grass_rock](https://polyhaven.com/a/aerial_grass_rock), [rocky_terrain_02](https://polyhaven.com/a/rocky_terrain_02), [sparse_grass](https://polyhaven.com/a/sparse_grass), [box_profile_metal_sheet](https://polyhaven.com/a/box_profile_metal_sheet), [weathered_plank_siding](https://polyhaven.com/a/weathered_plank_siding), [tarred_gravel](https://polyhaven.com/a/tarred_gravel), [rusty_metal_shutter](https://polyhaven.com/a/rusty_metal_shutter), [worn_shutter](https://polyhaven.com/a/worn_shutter), [brick_wall_07](https://polyhaven.com/a/brick_wall_07), [rough_plaster_brick_02](https://polyhaven.com/a/rough_plaster_brick_02), [wood_textured_concrete](https://polyhaven.com/a/wood_textured_concrete), [aerial_asphalt_01](https://polyhaven.com/a/aerial_asphalt_01), [concrete_floor_damaged_01](https://polyhaven.com/a/concrete_floor_damaged_01)
- **Models and scans (Poly Haven), for the vegetation renders, outcrops and talus:** [wild_rooibos_bush](https://polyhaven.com/a/wild_rooibos_bush), [island_tree_01](https://polyhaven.com/a/island_tree_01), [tree_small_02](https://polyhaven.com/a/tree_small_02), [jacaranda_tree](https://polyhaven.com/a/jacaranda_tree), [boulder_01](https://polyhaven.com/a/boulder_01), [coast_land_rocks_02](https://polyhaven.com/a/coast_land_rocks_02), [coastal_cliff_04](https://polyhaven.com/a/coastal_cliff_04), [namaqualand_cliff_02](https://polyhaven.com/a/namaqualand_cliff_02)
- **Human base data (MakeHuman / MPFB2):** face, finger and eye geometry from the [MPFB2 core assets](https://github.com/makehumancommunity/mpfb2) and skin and iris map crops from the [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), both CC0 ([license](https://static.makehumancommunity.org/about/license.html)). The pilot's coat, cap, hair, rig and animation were made for this game.

## Map and elevation data (public domain)

- [USGS 3DEP 1/3 arc-second elevation](https://www.usgs.gov/3d-elevation-program) for the terrain and coastline
- USGS historical 1:24,000 topographic quadrangles (San Francisco North, Oakland West) via [topoView](https://ngmdb.usgs.gov/topoview/), for the period waterfront
- NOAA nautical chart 18649 (San Francisco Entrance), used as a guide

Works of the U.S. federal government are in the public domain. Buoys, currents, soundings and courses in the game are made up for play.

## Fonts

The game UI uses fonts already on your device (Georgia or a fallback serif). No font files are bundled. Some lettering baked into textures and models (ship markings, container serials, signs) was drawn with [Lato](https://www.latofonts.com) (SIL Open Font License 1.1) and [DejaVu](https://dejavu-fonts.github.io) (Bitstream Vera / DejaVu license, free to use).

## Sound and voice

All sound effects are synthesised in code with the Web Audio API. The mentor's radio lines use your browser's built-in speech synthesis when it's available. No recorded audio is bundled.

## Research

Historical sources consulted for the look of the 1970 bay (photos, surveys, reports) are listed with links in [refs/REFERENCES.md](refs/REFERENCES.md). None of those images or documents are included in this repository.
