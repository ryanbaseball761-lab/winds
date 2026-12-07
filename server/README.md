# The Market (Trade Winds multiplayer server)

One small Node server, no dependencies. Players' flights earn market share (legit work) and turf (network runs) at airports. Seasons are 14 days, three contracts run each week, and four AI rival companies keep the board busy.

Run locally: `node market.js` (port 8787). Test: `node test.js`.

Deploy on Fly.io (about $2 a month): `fly launch --copy-config --no-deploy`, `fly volumes create market_data --size 1`, `fly deploy`.
Then put the URL in `release.json` as `"market": "https://trade-winds-market.fly.dev"`. Games pick it up within an hour.

## Play stats (opt-in)

Players who say yes send anonymous events (an install id, chapter reached, crashes, aircraft). To read them, set `ADMIN_KEY` on the server and run:

```
curl -H "x-admin: YOUR_KEY" https://YOUR-SERVER/v1/stats-summary
```

`stopped_at` counts players who haven't opened the game for a week, by the last chapter they finished. That's where the story loses people.
