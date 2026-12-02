# Creacet collection

Static GitHub Pages site, published from main at /mustycetin/.

## Edit
- `scripts/build-pages.py`: HTML and bilingual copy for home and Cat Stack Sort.
- `collection.css`: responsive layout, tabs, motion and mascot.
- `collection.js`: language, device links, motion, gallery, tabs and mascot.
- `assets/ASSET-SOURCES.md`: asset provenance.

Run `python3 scripts/build-pages.py` after content changes. Commit generated HTML too. Update the CSS/JS query version in the generator when changing shared assets. No Node dependencies or build service required.

Preview from the parent directory: `python3 -m http.server 8765 --bind 127.0.0.1`, then visit `/mustycetin/`.

Verify 320/390/820/1440 px, one panel per product tab, keyboard navigation, Cat gallery, TR/EN persistence, Android/iOS links, reduced motion and actual image loads.

Product availability is explicit. Android links supplied by the owner are test enrollment URLs. AstroCut App Store link awaits approval. Nursaver is excluded by the owner.

Original AstroCut art is adapted for this site with no React Native dependencies. Pupil positions remain those of the original vector. Do not replace it with a generic astronaut.
