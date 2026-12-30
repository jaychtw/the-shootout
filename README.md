# The Shootout · 水果大亂鬥

Choose a red panda, bunny, Shiba, raccoon or kitten. The other four join you in a sunny orchard with five kinds of fruit. Every splat adds a little paint. There are no teams, scores, knockouts or winners.

選擇小貓熊、小白兔、柴犬、浣熊或小貓咪，在果園裡跟另外四位動物朋友一起用水果作畫。沒有分數，也沒有輸贏。時間到了，鏡頭會帶你繞一圈果園，看看每位朋友身上沾了哪些顏色。

![A red panda and four friends splashing fruit in the orchard](docs/orchard.jpg)

*In-game 3D render with the interface hidden.*

## Play

Open `index.html` in a current WebGL 2 browser. The game also runs on a static server under any subdirectory. It needs no account, network service, CDN, build system or external API.

Select a portrait before you play. You can also use Tab to focus the selected portrait and the arrow keys to change it. Your animal gets the last close-up in the replay.

Use the plus and minus buttons to adjust the timer by 15 seconds. Select the numbers to enter an exact duration between 00:10 and 30:00. Use minutes and seconds separated by a colon, four digits in MMSS format, or one to three digits for total seconds.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | W A S D | Left stick |
| Look | Mouse or arrow keys | Swipe the scene |
| Shoot | Hold left click or F | Hold the target button and drag to aim |
| Change fruit | 1–5, Q/E or wheel | Tap a fruit |
| Jump | Space | Up arrow |
| Pause | P or Esc | Pause button |
| Sound | M or speaker | Speaker or pause menu |

If the browser doesn't capture the mouse, move it to either edge to keep turning, or use the arrow keys. The pause screen includes volume, language, resume and early finish. Switching tabs pauses play. Character, duration, language and sound preferences stay on the device if local storage is available.

- **Strawberries** make bright pink splashes.
- **Oranges** cover a wider patch.
- **Kiwi slices** leave a lime-green trail of splats.
- **Blueberries** fire quickly in small bursts of blue.
- **Grapes** spread out in a three-fruit fan.

When time runs out, a 22-second camera tour shows the actual painted scene, with an individual portrait of each animal. Pause on a favorite moment or use the camera button to save a PNG without the interface. Watch again keeps the same session. New round returns to the time selector. Starting the next round washes everything clean.

## Offline build and checks

Run `node build.cjs` to package the current source, artwork, font, engine and license notices into a single offline file named `The-Shootout.html`. The optional first argument changes the output path.

Run `node tests/round.cjs` with `@napi-rs/canvas` available to Node for simulation regression checks. The checks use a fixed random seed and exercise all five playable animals and fruit types, the opening shot, deck and ramp traversal, a jump, a sustained play sequence, the final tour and a portrait reset. The optional test dependency was checked with version 0.1.100. The browser game has no Node dependencies.

## Implementation

- `src/game.js` handles the camera, movement, computer-controlled friends, projectile paths and tour.
- `src/paint.js` indexes the arena triangles, clips splashes to geometry and maps juice onto articulated characters. To bound memory on very long sessions, the oldest scenery batches are recycled when the geometry buffer is full.
- `src/animals.js`, `src/orchard.js` and `src/fruit.js` build the original models, materials, scenery and fruit illustrations.
- `src/effects.js` supplies Web Audio effects and 3D reactions. There is no music track.
- `src/main.js` and `src/style.css` handle the bilingual interface, time settings, input, state transitions and layout.

The orchard title illustration was generated for this game. The title lettering, in-game models, animations and fruit icons are built in code. Three.js r160 is bundled under the [MIT license](vendor/THREE-LICENSE.txt). Fredoka is bundled under the [SIL Open Font License](vendor/OFL.txt).
