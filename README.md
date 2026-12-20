# aladinabi.cv

Personal CV and portfolio website for **Ala Uddin (Aladin · `@aladinxbro`)**, hosted with GitHub Pages at **https://aladinabi.cv**.

## Highlights

- **Pure Vanilla zero-build architecture** — lightweight, dependency-free HTML5, CSS3, and Vanilla JavaScript (`index.html`, `styles.css`, `app.js`) with Google Fonts (`Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`) and zero runtime frameworks or build steps.
- **Living Aurora Liquid Glass** — optical frosted-glass surfaces driven by CSS custom properties (blur, translucent tint, specular bevel highlights, pointer-tracked caustic light catch, and drifting emerald/teal aurora backdrops) across **Dark Obsidian** and **Frosted-Ice Light** modes.
- **Floating Glass Bottom Dock** — fixed spatial navigation pill with a spring-animated sliding glass lens tracking the active section, plus quick actions for the Studio, Theme Toggle, and PDF Print.
- **Live Liquid Glass Studio** — interactive real-time glass customizer featuring presets (`Crystal`, `Frosted`, `Minimal`), accent themes (`Emerald`, `Cyan`, `Amber`, `Silver`), and live sliders for blur, surface tint, specular highlight, aurora intensity, and refraction—all persisted in `localStorage` and restored pre-paint with zero flash.
- **ATS-clean Print / PDF mode** — dedicated `@media print` stylesheet strips glass effects and chrome to output a crisp, pure-white, ink-friendly CV with direct contact details and URLs revealed.
- **Accessible & resilient** — keyboard skip link, `:focus-visible` states, `prefers-reduced-motion` support, modern Clipboard API email copy with fallback toast, and full content visibility without JavaScript.
- **SEO & social previews** — canonical URL, Open Graph / Twitter Card metadata, JSON-LD `Person` schema, `favicon.svg`, `og-image.png` (`1200x630`), `robots.txt`, and `sitemap.xml`.

## Repository Structure

```text
.
├── index.html     # Semantic CV/portfolio markup, pre-paint theme/glass init, and SEO metadata
├── styles.css     # Living Aurora Liquid Glass design system, dock, studio, and ATS print CSS
├── app.js         # Dock lens tracking, Live Liquid Glass Studio, theme toggle, clipboard, and reveals
├── CNAME          # Custom domain configuration for GitHub Pages (aladinabi.cv)
├── favicon.svg    # Living Aurora Liquid Glass vector emblem
├── og-image.png   # 1200x630 social preview card for link shares
├── robots.txt     # Search crawler directives
├── sitemap.xml    # Canonical sitemap
└── README.md      # Project documentation
```

## Local Preview

No build step or package installation is required. Run any static HTTP server from the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Updating & Deployment

- Edit CV details, skills, projects, or education directly in `index.html`, visual tokens in `styles.css`, and interactive controls in `app.js`.
- Keep `CNAME` set to `aladinabi.cv` when deploying via GitHub Pages.
- Pushing changes to the configured GitHub Pages branch automatically publishes the updated site.