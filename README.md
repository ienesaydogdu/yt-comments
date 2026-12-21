# YouTube Comments

Watch a YouTube video and read its comments side by side.
A small Manifest V3 extension for desktop Chrome and Edge.

[Türkçe](README.tr.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

## Features

- Move native comments into an independently scrolling right sidebar.
- Move recommendations below the video.
- Choose a vertical recommendation list or a horizontal strip in the extension popup.
- Optionally open a vertical recommendation drawer by holding the pointer at the left edge for 0.3 seconds.
- In horizontal mode, use the mouse wheel over recommendations to scroll left or right
  while the main page stays still.
- Restore the original layout with a toggle, or automatically in theater mode,
  fullscreen, and narrow windows.
- Keep preferences locally; no account, API key, or extension server is needed.

The extension interface is currently in Turkish.

## Install

No build step or Node.js installation is required to use the extension.

1. Download or clone this repository and locate its `extension/` folder.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Enable **Developer mode** and click **Load unpacked**.
4. Select the `extension/` folder containing `manifest.json`.
5. Refresh any existing YouTube tabs and open a video in normal viewing mode.

If you downloaded a release ZIP, extract it first and select the extracted folder
that directly contains `manifest.json`.

Open **YouTube Comments** in the browser toolbar to change the layout:

| Setting | Behavior |
| --- | --- |
| **Dikey liste** | Recommendations form a vertical list; the main page can scroll. |
| **Yatay şerit** | Recommendations scroll horizontally with the wheel; the main page stays fixed. |
| **Soldan açılan öneriler** | Adds a fixed left drawer showing the same loaded recommendations vertically. Off by default. |

Hold the pointer at the left edge for 0.3 seconds to open the optional drawer, regardless
of page scroll. It scrolls independently and overlays the page without resizing the player.
Move outside the drawer, click outside it, press Escape, or use its close button to dismiss it.
Its small edge button also supports keyboard access. The original recommendations remain below the video.

On opening and scrolling the drawer, missing titles, channel names, and thumbnails for
visible or nearby videos are requested from YouTube's oEmbed endpoint. Up to two requests
run at once, results are cached until leaving the video, and closing the drawer cancels
pending metadata requests. A retry button appears when information cannot be retrieved.

Reaching the drawer's end asks YouTube's native continuation renderer for more recommendations.
New items are added to the original list and mirrored into the drawer. Updates, removals and
metadata changes made by YouTube also appear in the drawer. The original horizontal strip can
request the same continuation at its end. Titles, channel names, view counts, publication text,
duration and badges are shown when provided by YouTube. No view counts or dates are invented.

In horizontal mode, the player fits above the video information and recommendation
strip. Long video information and comments scroll inside their own areas.

## Compatibility

The extension targets `https://www.youtube.com/watch` in a two-column layout at
window widths of at least 1100 CSS pixels. Shorts and mobile YouTube are not supported.
Playlists and live chat retain their native positions and may occupy sidebar space.

YouTube changes its markup and runs layout experiments. Some accounts or layouts
may behave differently. If required elements cannot be found, the extension leaves
the native layout in place.

## Privacy

The extension runs only on `https://www.youtube.com/*`. Its only additional
permission is `storage`, used for local preferences. It has no extension server, analytics,
or remote code. The optional drawer requests missing video metadata directly from YouTube's
oEmbed endpoint without cookies or API keys, using only the video ID. Thumbnails from the page
or YouTube's response load directly in the browser. Metadata responses are kept in memory for
the current video and are never executed as HTML. YouTube's own requests continue as usual.
Native continuation requests use YouTube's existing page components and session; the extension
does not extract authentication credentials or continuation tokens. The small MAIN-world bridge
is restricted to the active watch page's recommendation list and hydrate/continue operations.

## Development

Use Node.js 22 or newer:

```sh
npm ci
npm run check
npm test
```

On Windows, `npm.cmd` can be used if PowerShell blocks `npm.ps1`.
The optional `npm run preview` command starts a synthetic local layout fixture.
See [CONTRIBUTING.md](CONTRIBUTING.md) for manual browser checks.

```text
extension/   Loadable extension: manifest, content script, styles, popup
tests/       DOM tests and a local browser fixture
scripts/     Syntax/size checks and dependency lockfile formatting
.github/     CI workflow and issue/pull request templates
docs/        Publishing and release instructions
```

DOM tests cover native node preservation, settings, navigation, restoration,
filter placement, and wheel handling. They do not replace testing on real YouTube.
`npm run check` also enforces a 200-line file limit and a 15-line function limit.
Version 0.2.1 was also checked in Chrome for visible video playback, inline filters,
and horizontal wheel scrolling without moving the main page.

For publishing and release packaging, see [docs/publishing.md](docs/publishing.md).

## License

[MIT](LICENSE). This is an independent project and is not affiliated with YouTube or Google.
