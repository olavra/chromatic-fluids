# Chromatic Fluids

Chromatic Fluids is a browser game that tests how closely you can match a target color by eye.

**Live demo:** https://chromatic-fluids.vercel.app/

## How it works

- The app generates a random target color and shows it as a swatch alongside a "Your mix" swatch.
- Three sliders (R, G, B) let you mix your own color, from 0 to 255 on each channel.
- A live similarity meter updates as you move the sliders, showing a Delta E (ΔE) readout and a status tier (Off / Good / Perfect).
- Click **Check Match** to evaluate your mix, or **New Color** to get a new random target.

Similarity isn't measured with raw RGB distance, since that doesn't match how humans actually perceive color. Instead, both colors are converted to the CIELAB color space and compared using the CIE76 Delta E formula, which better reflects perceptual differences.

## Tech

This is a pure frontend application with no build step or dependencies — just static HTML, CSS, and JavaScript:

- `index.html` — page structure and markup
- `style.css` — styling
- `color.js` — RGB → LAB conversion and Delta E similarity calculations
- `script.js` — UI logic (sliders, swatches, live meter, buttons)

## Running locally

Open `index.html` directly in a browser, or serve the folder with any static file server.

## Deployment

Configured for static hosting on [Vercel](https://vercel.com) via `vercel.json`.
