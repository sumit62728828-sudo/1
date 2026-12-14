# SentaX Multiplayer — Lobby Edition

A mobile-friendly third-person multiplayer prototype with a custom sci-fi battle lobby inspired by the supplied screenshot.

## Run locally
1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Add your 3D assets
The game code looks for these files:
- `public/assets/character.glb`
- `public/assets/ak74.glb`
- `public/assets/ump.obj`

Add the matching texture files under `public/assets/` too, and update the loader paths in `game.js` if your filenames differ. The screenshot and source-code uploads did not include the actual GLB/OBJ model files, so the lobby will use the built-in fallback character until those models are added.

## Lobby features
- Futuristic blue/cyan lobby environment and central character platform
- Top profile/currency bar, left-side navigation, mode panel and START button
- START opens the room creation/join panel
- Existing Socket.IO room join and mobile third-person controls are retained

## Prototype limits
This is still a starter multiplayer prototype: up to 12 connected players per room, basic position/rotation sync, and no accounts, matchmaking, authoritative combat, damage, inventory, safe zone, or anti-cheat.
