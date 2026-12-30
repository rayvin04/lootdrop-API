<p align="center">
  <a href="https://lootdrop-api.r4yv.tech">
    <img src="public/og.png" alt="LootDrop API — Free RPG Loot JSON & Pixel-Art Icon API" width="100%" />
  </a>
</p>

<h1 align="center">LootDrop API</h1>

<p align="center">
  A free, zero-auth REST API that generates random RPG loot as JSON alongside matching <strong>16×16 procedural pixel-art icons</strong> (SVG &amp; PNG).<br />
  Built with zero dependencies, deterministic seeds, and open CORS — ideal for frontend demos, Discord bots, and game prototypes.
</p>

<p align="center">
  <a href="https://lootdrop-api.r4yv.tech"><img src="https://img.shields.io/badge/Live_API-lootdrop--api.r4yv.tech-f0b429?style=for-the-badge&labelColor=1b1e23" alt="Live API" /></a>
  <img src="https://img.shields.io/badge/Zero_Auth-No_API_Key-4cc964?style=for-the-badge&labelColor=1b1e23" alt="No API Key" />
  <img src="https://img.shields.io/badge/Dependencies-0-4d9aff?style=for-the-badge&labelColor=1b1e23" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white&labelColor=1b1e23" alt="Node.js 20+" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-98a1ae?style=for-the-badge&labelColor=1b1e23" alt="MIT License" /></a>
</p>

---

## Live Pixel-Art Preview

Every icon below is rendered **live** from the API — zero AI, zero copyrighted game assets, 100% deterministic code:

| Sword | Axe | Bow | Staff | Dagger | Shield | Helmet | Potion | Ring | Scroll |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="https://lootdrop-api.r4yv.tech/api/icon/sample38?size=64" width="48" height="48" alt="Sword" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample72?size=64" width="48" height="48" alt="Axe" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample21?size=64" width="48" height="48" alt="Bow" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample138?size=64" width="48" height="48" alt="Staff" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample4?size=64" width="48" height="48" alt="Dagger" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample149?size=64" width="48" height="48" alt="Shield" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample8?size=64" width="48" height="48" alt="Helmet" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample0?size=64" width="48" height="48" alt="Potion" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample34?size=64" width="48" height="48" alt="Ring" /> | <img src="https://lootdrop-api.r4yv.tech/api/icon/sample3?size=64" width="48" height="48" alt="Scroll" /> |

---

## Features

- **Zero signup or API keys** — paste a URL and get JSON or an image immediately.
- **Deterministic seeds** — every item has an `id`; pass it to `/api/item/seed/{id}` or `/api/icon/{id}` to get the exact same item and sprite forever.
- **10 item types & 5 rarities** — `sword`, `axe`, `bow`, `staff`, `dagger`, `shield`, `helmet`, `potion`, `ring`, `scroll`, weighted across `common` (50%), `uncommon` (25%), `rare` (15%), `epic` (8%), and `legendary` (2%).
- **Crisp SVG & PNG icons** — 16×16 templates with material palettes, elemental gems, rarity auras, and sparkle pixels (`?size=16..1024`, `?format=svg|png`).
- **Edge-cached & open CORS** — `Access-Control-Allow-Origin: *` everywhere; 1-year `immutable` CDN cache on seeded routes.
- **Zero-dependency API backend** — plain Node.js serverless functions on Vercel paired with a React + Tailwind + Radix UI interactive playground.

---

## Endpoints

Base URL: **`https://lootdrop-api.r4yv.tech`**

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/item/random` | One random item weighted by rarity |
| `GET` | `/api/item/random/{count}` | Multiple random items (`1`–`50`) |
| `GET` | `/api/item/{type}/random` | Random item of a specific type |
| `GET` | `/api/item/{type}/random/{count}` | Multiple random items of a specific type (`1`–`50`) |
| `GET` | `/api/item/seed/{seed}` | Deterministic item for any seed (`1`–`64` chars: `A-Z`, `a-z`, `0-9`, `-`, `_`) |
| `GET` | `/api/icon/{seed}` | Matching 16×16 pixel-art icon (`?size=16..1024`, `?format=svg\|png`) |
| `GET` | `/api/types` | List all 10 available item types |
| `GET` | `/api/rarities` | List all rarities with drop chances and colors |

> **Filter by rarity:** Append `?rarity=common|uncommon|rare|epic|legendary` to any `/random` endpoint (e.g. `/api/item/sword/random?rarity=legendary`).

### Example Response

```json
{
  "status": "success",
  "item": {
    "id": "sample138",
    "name": "Umbral Rod of the Forgotten",
    "type": "staff",
    "rarity": "epic",
    "element": "shadow",
    "material": "ebony",
    "level": 41,
    "stats": {
      "magic": 73,
      "mana": 103
    },
    "effect": "Spells drain 6 health",
    "flavorText": "Casts no shadow of its own.",
    "value": 647,
    "icon": "https://lootdrop-api.r4yv.tech/api/icon/sample138"
  }
}
```

---

## Quick Start

### JavaScript (`fetch`)

```js
const res = await fetch('https://lootdrop-api.r4yv.tech/api/item/random');
const { item } = await res.json();

console.log(item.name);   // "Umbral Rod of the Forgotten"
console.log(item.rarity); // "epic"
console.log(item.icon);   // "https://lootdrop-api.r4yv.tech/api/icon/sample138"
```

### Python (`requests`)

```python
import requests

item = requests.get("https://lootdrop-api.r4yv.tech/api/item/sword/random?rarity=legendary").json()["item"]
print(item["name"], "—", item["icon"])
```

### cURL

```bash
curl -s https://lootdrop-api.r4yv.tech/api/item/random | jq .
```

---

## Run Locally

Requires **Node.js 20+**. Zero packages to install.

```bash
git clone https://github.com/rayvin04/lootdrop-API.git
cd lootdrop-API
npm install
npm run build
npm run dev
# Open http://localhost:3000
```

Run the test suite:

```bash
npm test
```

Generate a PNG contact sheet of all icon templates and rarities:

```bash
npm run preview-icons
```

---

## Project Structure

```text
lootdrop-api/
├── api/                 # Zero-dependency Vercel serverless functions (item, icon, types, rarities)
├── lib/                 # Seeded RNG, item builder, SVG/PNG renderer, templates & palettes
├── src/                 # React + Tailwind + Radix UI interactive docs & playground
├── public/              # Static icons, custom pixel-art logos, and OG cover
├── assets/              # Original 32x32 & 16x16 Aseprite logo sources
├── scripts/             # Local dev server & icon contact-sheet generator
├── tests/               # Built-in node:test unit & API handler tests
└── vercel.json          # Build config & clean URL rewrites
```

---

## License & Author

- **Code:** [MIT License](LICENSE)
- **Logo:** Custom 32×32 pixel-art treasure chest created in Aseprite
- **Built by:** [Rayvin Gianan](https://rayvingianan.r4yv.tech/)
