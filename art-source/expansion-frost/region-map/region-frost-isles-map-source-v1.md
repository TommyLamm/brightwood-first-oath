# Frost Isles Route Map Source Log

Generated: 2026-10-24
Owner: frost-interface-art
Runtime contract: public/assets/interface/region-frost-isles-map-v1.webp, 960×540 opaque RGB, 16:9 region map.
Purpose: world-map detail/background art for the Frost Isles. The game_expansion owner overlays interactive HTML markers only for playable locations at visual centers coast (20%, 70%), pine pass (50%, 48%), and ice cave (80%, 25%). No node marks or text are baked into the image.

## Local visual references

- art-source/world-map/brightwood-world-map-main-v2.png — existing painted fantasy atlas/cartography finish and ocean treatment.
- art-source/expansion-frost/interface/region-frost-shore-v1.png — established Frost Isles snow, ice and sea palette.
No pine-pass or cave scene reference was present in this worktree when generated; their landforms follow the agreed visual brief.

## Imagegen output and preparation

Original imagegen output: C:\Users\Tommy\.codex\generated_images\01a16a05-d08d-7e72-b24c-599efeb1c5cc\exec-e481673f-f4bc-4cb5-9e42-d3cedd550f76.png
Archived unchanged as: region-frost-isles-map-generated-v1.png
Raw dimensions/mode: 1672×941, Format24bppRgb (opaque; no alpha channel).
SHA-256 raw: E2C1B43109E7CC3137950B6BDF7DF0F7C8F36500FD22290E9DDF43E0518BCEAE

Runtime asset: public/assets/interface/region-frost-isles-map-v1.webp (lossless encoding of the prepared PNG)
Runtime dimensions/mode: 960×540, Format24bppRgb (opaque RGB). The original was resampled to the exact runtime size with high-quality bicubic interpolation; no compositing or content repainting was performed.
SHA-256 prepared PNG: DD3B815964B24730A582005FC70267620EA82C446667FF7053B596ECB510608E

Visual check: viewed the runtime-size image and a temporary 320×180 reduction. The lower-left icy coast, central spruce pass and upper-right cave remain distinguishable at the intended detail-card size. The image contains no labels, UI, arrows, markers, circles or compass. Temporary preview was removed.

## Exact imagegen prompt

Create an original fully opaque 16:9 illustrated region map for the Frost Isles in a polished, charming fantasy adventure game. Use the supplied images only as style references: match their rich hand-painted game-cartography finish, clear readable terrain, cold blue sea, layered snow and ice, and warm natural highlights. Do not copy their geography or add their castles/towns. Show one complete compact snow-covered island centered in calm gray-teal ocean, viewed from a gentle top-down three-quarter angle like an illustrated game atlas. Keep the whole coastline comfortably inside the canvas with water margin all around. Give the island a distinct diagonal route from lower-left toward upper-right, shown only by a thin natural winding snow trail with no arrows. Place the three major terrain landmarks at these image-relative visual centers: (20% width, 70% height) a pale snowy shore with ice-scoured rocks and turquoise surf; (50% width, 48% height) a dark spruce pine pass where a narrow mountain saddle cuts through snowy evergreen ridges; (80% width, 25% height) a cold blue-gray glacier cliff with a small dark ice-cave entrance. Make the coast, pine pass, and cave clearly distinct and legible when reduced to 320×180, with enough clean terrain around each center for later HTML markers. Surrounding terrain may include snowfields, clustered firs, ridgelines and ice-blue rock, but no unimplemented settlement, castle, ship, bridge, tower, or other named landmark. Refined light storybook cartography with crisp terrain shapes and subtle painted texture; not satellite imagery, not photorealism, not 3D. No words, letters, numerals, labels, icons, nodes, circles, pins, arrows, compass, legend, UI panel, border, watermark, character, monster, or baked marker. Canvas composition exactly wide 16:9.
