# Changelog

## Unreleased

- Add the selected two-panel logo as the extension icon, popup logo, and documentation mark.

- Remove the horizontal recommendation strip, its popup selector, page scroll lock, and player sizing overrides; keep native vertical recommendations and the optional left drawer.

- Read view counts from current camel-case and older Wiz metadata classes, and preserve count-only or inline metadata rows.

- Share native recommendation continuations between the left drawer and original list, and mirror view counts, publication text, duration and badges alongside channel metadata.

- Load missing left-drawer titles, channels, and thumbnails on opening and scrolling using bounded, cached YouTube oEmbed requests, with cancellation and retry handling.

- Add an opt-in left recommendation drawer with a 0.3-second edge hover, independent scrolling, and keyboard access, without resizing the player.

- Remove the comments panel's restore button and toolbar, leaving more room for comments.
- Follow YouTube's current theme colors, with legacy tokens and light/dark fallbacks for the comments panel.
- Keep native comment buttons styled by YouTube.
- Fit four larger recommendation cards to the available panel width, including at 1920×1080.
- Replace stale filter rows when YouTube regenerates them, preventing duplicate filters.
- Size the horizontal recommendation strip to its content instead of reserving empty vertical space.
- Standardize internal identifiers and messages under `yt-comments`.
- Split content scripts, styles, test fixtures, and test helpers into focused files.
- Enforce 200-line files and 15-line functions with an AST-based syntax/structure check.

- Prepare the repository for public development with the MIT license, contributor
  documentation, issue/PR templates, and a GitHub Actions test workflow.

## 0.2.1

- Fix the missing main video in horizontal mode by explicitly sizing its containers.
- Place the recommendation heading and native filters on the same row.
- Remove vertical clipping around nested recommendation containers.

## 0.2.0

- Add a saved choice between vertical recommendations and a horizontal strip.
- Convert wheel input over recommendations to horizontal scrolling.
- Keep the page stationary in horizontal mode while comments scroll independently.
- Remove the “İzle & oku” label.

## 0.1.0

- Move native comments to the right sidebar and recommendations below the video.
- Add a persistent toggle and restore native positions for unsupported viewing modes.
- Rename the extension to YouTube Comments.
