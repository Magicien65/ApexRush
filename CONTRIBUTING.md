# Contributing to Apex Rush

Try [an open issue](https://github.com/Magicien65/ApexRush/issues) or propose a change before a large rewrite. A useful bug report includes browser, device, selected car, circuit, steps and expected versus actual behavior. Never post WebRTC connection codes.

## Local workflow

1. Fork the repository, clone your fork and create a topic branch.
2. Open index.html locally. No package install is required.
3. Make one focused change. Keep the German controls understandable and preserve offline solo play.
4. Run `node test.cjs`. The test drives a slower player through every circuit, checks all finishers, pause and restart, and rejects invalid circuit data.
5. Check keyboard and touch layouts. For editor changes test a save and text round trip. For multiplayer changes race in two windows.
6. Open a pull request with the reason, testing results and a screenshot for visible changes. Link the issue if applicable.

## Where to start

| File | Responsibility |
| --- | --- |
| index.html | Layout, dialogs and responsive controls |
| tracks.js | Circuit coordinates, validation and vehicle tuning |
| game.js | Track sampling, physics, AI, timing and drawing |
| editor.js | Point dragging, local saves and sharing |
| duel.js | Peer connection and remote ghost |
| test.cjs | Headless race simulation |

Keep the first two points and the horizontal finish straight when adding circuits. Check that the entire route fits the minimap. Use only assets you have permission to publish under the project license.
