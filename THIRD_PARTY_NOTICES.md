# Third-party notices

## Whale-girl sprites

The whale-girl illustrations in `assets/whale-girl/`, the chibi fish
illustrations in `assets/whale-fish/`, the 16 info-bubble icons in
`assets/whale-info/`, and the plugin icon (`icon.webp`) are adapted from
**dsh-whale-musume**:

- Project: <https://github.com/Sutera-Diffusus/dsh-whale-musume>
- Package: `dsh-whale-musume` 2.5.4
- License: MIT
- Copyright: © 2026 Sutera-Diffusus
- Source files in `assets/generated/` of that project:
  - `dsh-whale-state-wink.webp` → `happy.webp`
  - `dsh-whale-state-meme-doubt.webp` → `cautious.webp`
  - `dsh-whale-state-work-deadline.webp` → `worried.webp`
  - `dsh-whale-state-daily-melt.webp` → `panic.webp`
  - `dsh-whale-state-work-debug.webp` → `assets/whale-fish/debug.webp`
  - `dsh-whale-state-daily-coffee.webp` → `assets/whale-fish/coffee.webp`
  - `dsh-whale-state-work-review.webp` → `assets/whale-fish/laptop.webp`
  - `dsh-whale-state-weather-umbrella.webp` → `assets/whale-fish/umbrella.webp`
  - `dsh-whale-state-daily-fishing.webp` → `assets/whale-fish/fishing.webp`
  - `dsh-whale-state-celebrate.webp` → `assets/whale-fish/celebrate.webp`

Changes: the whale-girl images were cropped to visible content, scaled to
224×224, re-encoded as WebP and embedded into `client.js` as base64 data URLs.
The fish images were cropped to visible content, centered on a transparent
square canvas, scaled to 96×96, re-encoded as WebP and embedded the same way.
The 16 info-bubble icons reuse those whale-girl and fish sprites, add
plugin-specific item badges (flag, robot, tag, folder, abacus, hourglass,
lightning, gem, coin, fishbowl, bubbles, alarm clock, banknotes, subagent fish,
queue fish, warning sign) and a circular bubble backdrop, are scaled to
96×96, and are embedded the same way. The icon is a cropped, resized version
of the `wink` sprite. The upstream MIT license follows.

### Upstream MIT license

MIT License

Copyright (c) 2026 Sutera-Diffusus

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Status-bar dashboard logic

The 16-segment tank dashboard and its data handling are adapted from
**@bananiceee/dsh-status-bar**:

- Project: <https://github.com/Starlight-bananice/dsh-status-bar>
- Package: `@bananiceee/dsh-status-bar` 0.4.0
- License: MIT
- Copyright: © 2026 Starlight-bananice
- Adapted parts: display formatters (`formatTokens`, `formatDuration`,
  `formatTokensPerSecond`, `formatCost`), chat-derived metrics (turn run time,
  error count, model fallback), segment concepts, and the optional
  `dsh.statusBar.v1` price-book lookup for a rough cost estimate.

### Upstream MIT license

MIT License

Copyright (c) 2026 Starlight-bananice

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
