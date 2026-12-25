# Mark's app launcher

Flip through moving previews of the apps, then press and hold one to open it. There are four interfaces to choose from, switched with the tabs at the top:

| Interface | Link | Flip by | Hold |
| --- | --- | --- | --- |
| Window | `#window` | Swiping the full-screen app, or tapping a thumbnail | Anywhere; a ring fills round your finger |
| Cards | `#cards` | Swiping the carousel, or tapping a side card | The front card; its edge fills |
| Reel | `#reel` | Turning the reel, pulling the lever, or swiping the picture (up to nine apps to a reel; the next reel drops in by itself) | The picture; a white frame closes in |
| TV | `#tv` | Turning the channel dial, or swiping the screen | The screen; on-screen bars fill |

All four loop round from the last app to the first. Arrow keys flip and Enter opens in all four. The launcher remembers the last interface and app. With reduced motion turned on, previews stay still.

## Install it on a phone

- **iPhone or iPad:** open the site in Safari, tap Share, then Add to Home Screen.
- **Android:** open it in Chrome and tap the install button beside the tabs, or use the browser menu > Install app.

Once opened, the launcher itself also works offline (`sw.js`); whether each app does is up to that app. If you replace a preview file under the same name, raise `VERSION` in `sw.js`.

The launcher gets the latest version each time it loads. It also checks whenever you switch back to it, and refreshes itself if something changed.

## Run it

It is a static site with no build step: `python3 -m http.server 8000`, then open http://localhost:8000. To publish, use Settings > Pages > Deploy from a branch, folder `/ (root)`.

## Files

- `apps.js`: the list of apps. Add one here, plus its four preview files in `media/`.
- `app.js`: previews, press and hold, and the four interfaces (`UIS`).
- `style.css`: one section per interface.
- `media/`: for each app a 3.6 second loop and a still, in portrait (`-p`, 540 × 720) and landscape (`-l`, 800 × 450). They were recorded from the apps themselves, mostly with their controls hidden. The Morse reader, Flipbook maker and Pair oscillator were given sample content to show.

To keep a single interface, delete `<nav id="modes">` from `index.html` and set the fallback in `show()` in `app.js`.
