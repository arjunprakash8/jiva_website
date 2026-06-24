# JIVA Technologies — Website

A single-page marketing site for JIVA Technologies, built from the pitch deck, Kenya market
research, and the JIVA Band + Mobile Health Unit hardware specs. Dark, premium medical-tech theme
replicating the exact palette and typography of **jiva360.info**.

## Run it

It's a plain static site — no build step. Just open `index.html`, or serve the folder:

```bash
cd ~/Desktop/jiva-website
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Structure

| File | Purpose |
|------|---------|
| `index.html` | All page content & sections |
| `styles.css` | Design system — brand tokens copied from jiva360.info (HSL) |
| `script.js`  | Scroll reveals, count-up stats, Health Index ring, hardware tabs, mobile nav |
| `assets/`    | Drop your Higgsfield renders here |

## Brand tokens (from jiva360.info)

- Background `hsl(220 20% 6%)` · card `hsl(220 20% 9%)` · border `hsl(220 20% 18%)`
- Cyan `hsl(190 80% 50%)` · cyan-glow `hsl(185 90% 60%)` · teal `hsl(180 60% 40%)`
- Fonts: **Cormorant Garamond** (serif display) + **Inter** (body)

## Adding Higgsfield visuals

The page ships with CSS/SVG fallbacks so it looks complete today. To swap in generated imagery,
search `HIGGSFIELD IMAGE SLOT` in `index.html`. Each slot has a commented `<img>` tag — save the
render into `assets/` with the suggested filename and uncomment it. Suggested renders:

1. `assets/hero-band.png` — hero: JIVA Band on a wrist, glowing biometric data, dark cinematic.
2. `assets/band.png` — studio product render of the JIVA Band (titanium, IP68).
3. `assets/mhu.png` — the SK-T9 Mobile Health Unit cabin.

Sections, in order: Hero · Problem · Why Kenya · Model · Platform · Hardware · Markets/Expansion ·
Traction · Team · Partner (CTA).
