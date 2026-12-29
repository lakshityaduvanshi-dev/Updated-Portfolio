# Lakshit Yaduvanshi — Portfolio

Static site (HTML, CSS, vanilla JS). No build step. GSAP, ScrollTrigger and Lenis are bundled in `vendor/`.

## Structure
- `index.html` — all sections
- `css/style.css` — design (light grey/white, navy ink, one blue accent)
- `js/main.js` — animations, form, nav
- `js/config.js` — contact form key
- `assets/` — favicon and resume PDF

## Contact form
The form uses FormSubmit (no signup). After deploying, send one test message from the live site, then click the Activate link FormSubmit emails to lakshityaduvanshi.dev@gmail.com. Optional: paste a Web3Forms key in `js</config.js`.

## Deploy
Push this folder to GitHub, import the repo in Vercel (framework: Other). `vercel.json` is included.
