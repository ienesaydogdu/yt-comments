# Contributing

Bug reports, layout fixes, and documentation improvements are welcome.
For a substantial feature, open an issue describing the intended behavior first.

## Development

Use Node.js 22 or newer. The extension itself has no runtime dependencies or build step.

```sh
npm ci
npm run check
npm test
```

Load the `extension/` directory as an unpacked extension in Chrome or Edge.
After editing files, reload the extension on the extensions page and refresh YouTube.
On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

The optional `npm run preview` command serves a synthetic fixture at
`http://127.0.0.1:4317/watch?v=fixture`. It is useful for local development,
but does not reproduce all native YouTube behavior.

## Pull requests

Create a branch from `main`, keep the change focused, and explain the user-visible
behavior. Preserve native YouTube nodes and restore their positions when the
extension is disabled or the page changes. Avoid adding permissions or runtime
dependencies unless the feature requires them.

For layout changes, check native page scrolling, the optional left recommendation drawer,
restoring the native layout, video-to-video navigation, theater mode, fullscreen, and narrow
windows. Preserve the player's original dimensions. Include screenshots and identify anything you could not verify.
DOM tests do not establish that the real player is visible or that more comments load.

## Source structure

Every project text file must have at most 200 physical lines. Every JavaScript
function, including callbacks, must have at most 15 physical lines, including
the declaration and closing line. Blank lines and comments inside a function count.
`npm run check` parses JavaScript with Acorn and enforces these limits in CI.
Generated archives, dependencies, caches, and Git metadata are outside this check.

Keep the `yt-comments` namespace for extension-owned classes, attributes, CSS
variables, and messages. Classic content-script modules share the isolated-world
`globalThis["yt-comments"]` registry. The manifest defines their load order;
the tests and preview server load those same files in that order.

The dependency lockfile stores one generated package record per line to stay
within the file limit. After changing dependencies, run `npm run format:lock`.
This changes JSON formatting only; do not edit dependency records manually.

Use descriptive commit messages, for example `fix: preserve native player dimensions`.
Contributions are provided under the project's [MIT license](LICENSE).
