# Calm Hands for content creators

## Giving a creator a free copy

1. Run `node tools/creator-code.js "Creator name"`. It prints a code like `CH-7KQ2-M9XD`.
   - Only the code's fingerprint (a SHA-256 hash) goes into `release.json`, so the code never appears in the public repo.
2. Ship the game as usual (`tools/ship.sh`) so the code starts working.
3. Send the creator the code. They open **Unlock the full story** and enter it where a licence key goes, and the whole game unlocks.
4. Keep your own private list of who got which code.

**To revoke a code**, delete its line from `creatorCodes` in `release.json` and ship. The game checks once a week.

## What to tell them (short pitch)

> Calm Hands is a story career for Microsoft Flight Simulator. You're a charter pilot in the Caribbean who takes one small favor (a taped box, a ten-minute hop to Anguilla) and ends up flying a 747 full of things that aren't on the manifest. Twenty chapters, five endings, and every choice you make on the ground or in the air changes who trusts you. It reads your landings straight from the sim, so the story knows how you flew.

## Talking points

- **Your choices count.** The story has twenty chapters and five endings, and the choices carry forward: people remember what you did.
- **The sim grades your flying.** Touchdown rate, the touchdown point, the centerline, fuel and block time all come straight from MSFS. Passengers react to how you fly.
- **You decide what goes on board.** Before each job you choose the load:
  - fish on ice, which has to arrive cold;
  - a crate of glass, which has to land soft;
  - a full hold of machine parts;
  - on night runs, the extra package nobody wrote down.
- **Every mission has its own mood.** Night runs, medical flights, VIP charters and storm days each look and sound different, and so does each of the story's five acts.
- **Streamer mode** (Hangar → Settings): Twitch chat votes on the story's choices live.
- **The Market:** after the story, you compete with other players' airlines for market share across the islands.

## Good first session for a video

- Start a new career and let the cold open play. Chapter 1 ("The Extra Box") is a ten-minute Cessna hop from Sint Maarten (TNCM) to Anguilla (TQPF).
- The first five chapters (Act 1 and the start of Act 2) make a complete episode, and chapter 5 ends on a cliffhanger.

## Please

- No spoilers for chapters 6 to 20 in titles or thumbnails.
- No Microsoft or Asobo logos in thumbnails. Calm Hands is an independent add-on and isn't made or endorsed by them.

## Press kit

Logo, capsule art, screenshots and the trailer are on the website's `/press/` page.
