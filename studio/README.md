# The shoe studio

You do not need this folder to run or edit the website. It is here to show how the shoe was made, and to change its shape.

| File | What it does |
|---|---|
| `smark.py` | Draws the S once. The emblem, the engraving and the website logo all use this drawing. |
| `shape.py` | The curves of the shoe: footprint, opening, toe, and where upper meets sole. |
| `build.py` | Builds every part in Blender from those curves. |
| `textures.py` | Draws leather grain, knit, carbon, webbing and the engraved soles. |
| `render.py`, `gallery.py` | Studio lamps, materials, camera, and the photographs on the site. |
| `stores.py` | Builds the three concept stores around the shoe and photographs them. |
| `world.mjs` | Makes the dotted world map from Natural Earth data. |
| `bake.py`, `pack.mjs` | Bakes soft shadows into a lighter model and packs it for the browser. |

It needs Python with `pip install bpy scipy opencv-python-headless pillow matplotlib`.
