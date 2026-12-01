# The Market (Trade Winds multiplayer server)

One small Node server, no dependencies. Players' flights earn market share (legit work) and turf (network runs) at airports. Seasons are 14 days, three contracts run each week, and four AI rival companies keep the board busy.

Run locally: `node market.js` (port 8787). Test: `node test.js`.

Deploy on Fly.io (about $2 a month): `fly launch --copy-config --no-deploy`, `fly volumes create market_data --size 1`, `fly deploy`.
Then put the URL in `release.json` as `"market": "https://trade-winds-market.fly.dev"`. Games pick it up within an hour.
