# Canon Logic Company Website (Local Draft)

Zero-build static HTML/CSS/vanilla JS site ready for `canonlogic365.github.io`.

## Preview Locally

```bash
cd /workspace/cl2/apps/canon-logic-site
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Config Placeholders to Fill Before Publishing

Edit `data/site.json`:
- `contactEmail`: public contact email
- `formspreeId`: Formspree form ID (leave placeholder to use `mailto:` fallback)
- `calendlyUrl`: Calendly inline booking URL (stays hidden while placeholder/empty)
- `youtubeChannelUrl`: verify `https://www.youtube.com/@CanonLogic-w3w` or update
- `logoUrl`: optional path or URL to logo image

Edit `data/products.json`:
- `checkoutUrl`: optional Stripe Payment Link, Gumroad, or Lemon Squeezy URL per product. Hidden while empty; zero paid files live in this repo.
- `priceLabel`: optional display price shown only when `checkoutUrl` is set.

Edit `data/videos.json`:
- Add YouTube video IDs and set `"published": true` as new workflow demos go live.
