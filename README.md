# Good Roots by MNK

Static website for Good Roots by MNK: a 3D product still life, the collection, the packing room and contact details.

## Files
- `index.html`: the page
- `scene.js`: 3D packaging scenes (uses three.js r128 from cdnjs)
- `logo.webp`, `logo-sm.webp`: brand logo

## Run locally
Serve the folder over HTTP (opening the file directly will not load the 3D textures):

    python3 -m http.server 8000

Then open http://localhost:8000

## Hosting
Any static host works: GitHub Pages, Netlify, Cloudflare Pages, AWS Amplify, or cPanel `public_html`.
