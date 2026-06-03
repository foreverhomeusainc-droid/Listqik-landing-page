# ListQik Landing Pages

Conversion landing pages for ListQik MLS flat-fee listings.

## Versions

| URL (local) | Language | File |
|-------------|----------|------|
| http://127.0.0.1:8080/ | Spanish | `index.html` |
| http://127.0.0.1:8080/es/ | Spanish (saved copy) | `es/index.html` |
| http://127.0.0.1:8080/en/ | English | `en/index.html` |

Spanish and English share `css/`, `js/`, and `assets/`. Use the **ES | EN** links in the header to switch.

## Quick start

```bash
cd /Users/davidjosh/listqik-landing
python3 -m http.server 8080 --bind 127.0.0.1
```

## Customize

Edit `js/config.js`:

| Key | Purpose |
|-----|---------|
| `ctaPricing` | Primary CTAs → Subsonic checkout |
| `ctaCompare` | Compare / savings CTAs |
| `videoSrcEs` / `videoSrcEn` | Promo video per language |
| `phone` / `email` | Replace when available |

## CTAs (current)

- **Pricing:** `https://www.listqik.com/pricing?plan=subsonic&promo=start-now`
- **Compare:** `https://www.listqik.com/pricing`

## Assets

- Video (ES): `assets/listqik-promo-es.mp4` — Elena Caster ad
- Video (EN): `assets/listqik-promo-en.mp4` — Vicky English ad
- Logo: text mark `LQ` until a logo file is added

## Deploy

Upload `index.html`, `es/`, `en/`, `css/`, `js/`, and `assets/` to any static host. The video is ~41MB — compress or use a CDN for production.
