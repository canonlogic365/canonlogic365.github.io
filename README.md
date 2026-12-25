# Canon Logic Company Website

Zero-build static HTML/CSS/vanilla JS site served at https://canonlogic365.github.io.

## Pages

- `/` Home: hero, what a Canon is, the three ways in (try, learn, build), who it's for, featured apps, latest video
- `/apps/` every app (free browser versions, Claude apps, playground)
- `/learn/` videos and the written learning-app guide
- `/build/` Build with me: personalized app (from $50), ready-made Claude app ($10), free 20-minute call
- `/about/`, `/contact/`, `/privacy/`
- `/money-walkthrough/` practice tour of a money dashboard, made-up numbers only. Unlisted (noindex, not in the menu or sitemap); share it by link
- Old `/products/...` and `/workflows/` URLs redirect to the new pages

## Preview locally

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Data files

- `data/site.json`: contact email, Formspree ID, Calendly URL, YouTube channel
- `data/apps.json`: the app list the Apps page was built from
- `data/products.json`: the Build with me offers. Add a `checkoutUrl` to show a pay button on a card that has a matching `data-checkout-slot`
- `data/videos.json`: YouTube videos
