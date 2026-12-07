# Voice recording brief: Trade Winds

Trade Winds is a crime story about a young charter pilot in the Caribbean who ends up flying for a smuggler. Players hear these lines over the radio, on the phone and from the right-hand seat while they fly in Microsoft Flight Simulator. Until recordings exist, the game uses the computer's built-in voice.

## What we need

`lines.csv` lists every line: the file name to deliver, who says it, the chapter, where it happens and the words. Start with **Castillo** (24 lines) and **Reyes**: those two carry the story. Then the others.

| Character | Who they are | Direction |
|---|---|---|
| Mateo Castillo | Smuggler who runs "shipping and logistics". Fifties. | Soft, unhurried, polite. Never raises his voice. The menace is in how calm he is. Light Latin American accent. |
| Agent Elena Reyes | DEA, Caribbean Division. | Tired, dry, stubborn. Says more with pauses than with volume. |
| Marisol "Mari" Vega | Owns Coral Wing Air, the player's first boss. | Warm Caribbean voice, worried, honest, a bit of humour. |
| Desmond "Dez" Richardson | Coral Wing's mechanic and fixer. | Laid-back, joking, conspiratorial. Caribbean. |
| Tico | Loader who wants to be a pilot. Early twenties. | Fast, eager, nervous, hopeful. Spanish-speaking, Caribbean. |
| Medina | Rival smuggler from Venezuela. | Charming on top, dangerous underneath. |
| Hartwell | British billionaire, owns the Starling jet. | Refined, weary, measured. |
| Radio | ATC, Coast Guard, other pilots. | Clipped, professional radio delivery. We add the radio filter in the game, so record it clean. |

## Delivery

- One file per line, named exactly as in the `file` column (for example `v8fm5un.mp3`).
- MP3, 44.1 kHz, mono, 128 kbps or better. Clean, close-mic, no music, no effects, no reverb.
- About half a second of silence at the start and end. Peaks around -3 dB.
- Phone and radio lines: record them clean. The game adds the phone and radio sound.

## How the files get into the game

Put the files in `art/voice/` in the repo and add their names (without `.mp3`) to `"voice": [...]` in `art/index.json`. Players get them on the next launch. Any line without a file keeps using the computer voice.

If a line changes, its file name changes too. Run the export again to get the new list.
