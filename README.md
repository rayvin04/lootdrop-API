# LootDrop API

A free, no-signup public API that returns random RPG loot as JSON alongside a matching procedurally drawn 16×16 pixel-art icon (SVG or PNG). Zero dependencies, stateless, and hosted on Vercel.

**Live site:** https://lootdrop-api.r4yv.tech

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/item/random` | One random item |
| `GET /api/item/random/{count}` | 1–50 random items |
| `GET /api/item/{type}/random` | Random item of one type (`sword`, `axe`, `bow`, `staff`, `dagger`, `shield`, `helmet`, `potion`, `ring`, `scroll`) |
| `GET /api/item/{type}/random/{count}` | 1–50 random items of one type |
| `GET /api/item/seed/{seed}` | Always returns the same item for that seed |
| `GET /api/icon/{seed}` | Matching pixel-art icon (`?size=16..1024`, `?format=svg\|png`) |
| `GET /api/types` | All available item types |
| `GET /api/rarities` | All rarities with drop chances and colors |

Add `?rarity=common|uncommon|rare|epic|legendary` to any `/random` endpoint.

## Quick Example

```js
const res = await fetch('https://lootdrop-api.r4yv.tech/api/item/random');
const { item } = await res.json();
console.log(item.name, item.rarity, item.icon);
```

## Run Locally

Requires Node.js 20+. No `npm install` needed.

```bash
npm run dev
# Open http://localhost:3000
```

Run tests:

```bash
npm test
```

Render a contact sheet of all item icon templates:

```bash
npm run preview-icons
```

## Deploy to Vercel

```bash
vercel --prod
```

## License

Code is MIT licensed. Bundled heading font (*Press Start 2P*) is SIL Open Font License (see `public/fonts/OFL.txt`).
