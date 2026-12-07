# Putting Trade Winds on Steam

Most flight-sim players buy on Steam, and Steam handles payments, tax, refunds, updates and cloud saves. Cost: a one-time $100 Steam Direct fee per game (paid back after $1,000 in sales). Steam takes 30% of each sale.

## What only you can do
1. Sign up at partner.steamgames.com, pay the $100 fee, and fill in the tax and bank forms (takes a few days to clear).
2. Create the app. Steam gives you an App ID (a number).
3. Send Claude the App ID.

## What Claude does once there is an App ID
- Adds `steam_appid.txt` and the Steamworks library (steamworks.js) to the desktop build, so Steam achievements unlock as you earn them in game. The game side is already wired: every achievement calls `twNative.steamAch(apiName)` when it's earned.
- Builds a Steam depot (a plain folder build of the desktop app) in GitHub Actions and uploads it with SteamCMD.
- Imports the achievements: `achievements.csv` in this folder lists all of them with Steam API names (`TW_...`).
- Turns on Steam Cloud for the save folder.

## Store page checklist (about two hours of your time)
- Capsule images: 920x430 header, 460x215 small, 1232x706 main, 600x900 library. Claude can lay these out from in-game art if you want.
- At least 5 screenshots at 1920x1080 (in-game pages plus real MSFS footage).
- A trailer (Steam strongly favours pages with one).
- Short description: use the one in `docs/store-listing.md`.
- Tags: Flight, Simulation, Story Rich, Crime, Choices Matter, Singleplayer, Multiplayer.
- Mark it as a companion app for Microsoft Flight Simulator in the description: players need MSFS to play.

Steam requires a "Coming soon" page for at least two weeks before release. Wishlists gathered during that time decide how much Steam shows the game at launch, so start the page early.

## Store art

Every capsule size is ready in `site/press/` (also on the press kit page): header 920×430, small 462×174, main 1232×706, vertical 748×896, library 600×900, library hero 3840×1240, logo 1280×720 (transparent) and page background 1438×810. The trailer is `site/media/trade-winds-trailer.mp4`.
