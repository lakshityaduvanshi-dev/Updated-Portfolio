# Lakshit Yaduvanshi — Portfolio

Static site (HTML, CSS, vanilla JS). No build step. GSAP, ScrollTrigger and Lenis are bundled in `vendor/`.

## Structure
- `index.html` — all sections
- `css/style.css` — design (light grey/white, navy ink, one blue accent)
- `js/main.js` — animations, form, nav
- `js/config.js` — contact form key
- `assets/` — favicon and resume PDF

## Contact form
Contact form: create a free form at formspree.io, copy the id from https://formspree.io/f/XXXXXXXX and paste XXXXXXXX into `FORMSPREE_ID` in `js/config.js`.

## Deploy
Push this folder to GitHub, import the repo in Vercel (framework: Other). `vercel.json` is included.
