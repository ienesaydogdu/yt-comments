# YouTube Comments

<p align="center">
  <img src="extension/icons/yt-comments.png" alt="YouTube Comments logo" width="160">
</p>

**Watch a YouTube video and read its comments side by side.**

YouTube Comments is an open-source browser extension for desktop Chrome and Edge.
It moves YouTube's existing comments into an independently scrolling right panel,
so you can read the conversation while watching the video.

**Chrome & Edge · Manifest V3 · MIT License**

[Türkçe](README.tr.md) · [Installation](#installation) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

## Features

| Feature | What it does |
| --- | --- |
| Comments beside the video | Read and scroll native YouTube comments in a right panel. |
| Original player dimensions | Keep YouTube's player size and controls. |
| Vertical recommendations | Browse recommendations below the video using normal page scrolling. |
| Optional left drawer | Hold the pointer at the left edge for **0.3 seconds** to open recommendations. |
| Shared recommendation list | New recommendations and native list changes appear in both views. |
| Video details | Show channel names, view counts, publication text, duration and badges supplied by YouTube. |
| Turkish and English | Follow the browser language automatically or choose a language in the popup. |
| Local preferences | Save panel settings on the device. No extension account or API key is needed. |

Comments retain YouTube's sorting and reply controls. The original layout is restored
when the extension is disabled, or when entering theater mode, fullscreen or a narrow layout.

## Layout

```text
┌──────────────────────────────┬────────────────────┐
│                              │ Comments           │
│         YouTube video        │                    │
│                              │ Independent scroll │
├──────────────────────────────┤                    │
│ Video information            │                    │
├──────────────────────────────┤                    │
│ Vertical recommendations     │                    │
└──────────────────────────────┴────────────────────┘
```

The optional left drawer overlays the page without resizing the video.

## Installation

No build step, Node.js or npm is required to use the extension.

1. Download this repository with **Code → Download ZIP** and extract it, or clone it.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Enable **Developer mode** and select **Load unpacked**.
4. Select the repository's **`extension/`** folder, which directly contains `manifest.json`.
5. Refresh your YouTube tab and open a video in normal viewing mode.
6. Pin **YouTube Comments** to the browser toolbar for quick access to its settings.

For a release ZIP, extract it and select the directory that directly contains `manifest.json`.
After updating the extension files, reload the extension and refresh YouTube.
Official installation instructions: [Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-an-unpacked-extension), [Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading).

## Usage

Open the extension's toolbar icon to configure its settings.
Automatic language uses Turkish for a Turkish browser and English for other browser languages.
Choose **Türkçe** or **English** to override it. The preference is saved locally and updates open panels.

| Setting | Default | Behavior |
| --- | --- | --- |
| **Language** | Automatic | Use the browser language or choose Turkish or English. |
| **Move comments to the right** | On | Place comments beside the video. Turn off to restore YouTube's layout. |
| **Left recommendations drawer** | Off | Enable the additional left recommendation drawer. |

Turning off **Move comments to the right** also turns off and disables the left drawer setting.
Turn comments back on to make the drawer setting available again; the drawer stays off until you enable it.

To use the left drawer:

1. Enable **Left recommendations drawer**.
2. Hold the pointer at the left edge for **0.3 seconds**, or activate the small edge button.
3. Scroll the drawer independently. Reaching its end asks YouTube to load more recommendations.
4. Close it with **×**, **Escape**, an outside click or by moving the pointer outside the drawer.
   Keyboard focus inside the drawer keeps it open when the pointer leaves.

New recommendations are added to the original list and reflected in the drawer.
Native additions, removals and metadata changes also update the drawer.
Missing titles, channel names and thumbnails are fetched for visible or nearby cards;
up to two metadata requests run at once. Results are cached for the current video.
If loading fails, use **Try again** to retry.

## Compatibility

- Desktop `https://www.youtube.com/watch` pages with two columns and a window at least **1100 CSS pixels** wide.
- Theater mode, fullscreen and narrow layouts automatically use YouTube's original layout.
- Shorts and mobile YouTube are outside the supported scope.
- Playlists and live chat retain their native positions and may occupy sidebar space.
- YouTube can serve different layouts. Missing required elements leave the native layout in place.

## Privacy and permissions

The only declared permission is **`storage`**, used for local preferences.
Content scripts run on `https://www.youtube.com/*`.

- No extension server, analytics, remote code or API key.
- Missing basic video metadata is requested directly from YouTube's oEmbed endpoint,
  without cookies, using the video ID. Thumbnails load from the page or YouTube's response.
- Metadata responses remain in memory for the current video and are rendered as text, never as HTML.
- Native recommendation loading uses YouTube's existing page components and session.
  The extension does not extract authentication credentials or continuation tokens.
- Closing the drawer cancels pending metadata requests. Native continuation requests
  can finish and update the original list after the drawer closes.

## Development

Use **Node.js 22 or newer**. Run these commands from the repository root:

```sh
npm ci
npm run check
npm test
```

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.
`npm run check` validates syntax and enforces **200 lines per file** and **15 lines per JavaScript function**.
The GitHub Actions workflow is configured to run checks and tests on Windows and Linux.

For a synthetic browser preview:

```sh
npm run preview
```

Open `http://127.0.0.1:4317/watch?v=fixture`.
The preview uses the extension's files with simulated YouTube components and local data.
DOM tests and this preview do not replace testing on live YouTube.

```text
extension/   Loadable extension, styles, popup and icon
tests/       DOM tests, fixtures and preview server
scripts/     Syntax, size and lockfile utilities
.github/     CI workflow and issue/PR templates
docs/        Publishing instructions and logo notes
```

## Contributing

Bug reports, compatibility fixes and documentation improvements are welcome.
For a layout issue, include the browser version, window size and steps to reproduce it.
See [CONTRIBUTING.md](CONTRIBUTING.md) for development rules and manual checks.

For publishing the repository or packaging a release, see [docs/publishing.md](docs/publishing.md).

## License

Released under the [MIT License](LICENSE).
YouTube Comments is an independent project and is not affiliated with YouTube or Google.
