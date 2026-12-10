# Inkling

> *Paper that remembers what your numbers mean.*

**A smart notebook for the web.** Write the way you would on paper, stick photos onto the page, and give your numbers
names. Inkling turns those names into charts, keeps your plans honest, and lets an AI read your notebook with you,
without it ever holding the keys.

Notes apps made me choose between pretty and useful. I wanted both: a page that feels like paper, and a page that
understands that *"6.8 km"* is a run, that *"84 %"* is a mock exam, and that both should become a line on a chart
without me drawing it. So I built one.

<p align="center">
  <img src="docs/inkling-desktop.png" width="760" alt="Inkling on a desktop: a notebook page with chapter, score and exam countdown cards, a taped photo, and the page list on the left">
</p>
<p align="center">
  <img src="docs/inkling-phone.png" width="260" alt="Inkling on a phone: the empty notebook inviting you to start a page">
</p>

## What it does

| | |
|---|---|
| **Pages that feel like paper** | Rich text, checklists, headings. Photos you drag, resize, rotate and tape onto the page. |
| **Labels that become charts** | Name a number once (distance, mood, budget, chapters, a deadline) and drop it into any page as a card. Rings for goals, bars for scores, countdowns for dates. Every labelled number is charted for you across all your pages. |
| **Plans** | Today, late, coming up, someday. Tell it a goal and it breaks it into small, dated steps. |
| **Inkpal, the AI** | Ask your notebook a question, log things in plain words (*"ran 5 km, slept 7 hours"*) and watch the right charts update, get a weekly review with one thing to do next, dictate voice notes, read text from a photo. |
| **Music per page** | Pair a Spotify song, album or playlist with a notebook page. |
| **Yours** | Everything lives in your browser (IndexedDB) on your device. Export it as a file or Markdown, restore it anywhere. Works offline as an installable app. |

## How it's built

- **No framework, no build step.** Plain JavaScript, HTML and CSS: one app file, a tiny DOM helper, SVG charts drawn by hand.
- **Installable PWA** with a service worker, so it opens like an app and works without a connection.
- **Hosted on Cloudflare Workers.** `worker.js` serves the site and proxies the AI calls: the Gemini API key lives only
  in the server's environment, never in the browser or in this repository, and the proxy can require a passcode.
- **Typography matters:** Fraunces, Newsreader, Instrument Sans and JetBrains Mono, all bundled locally.

## Run it

Open `index.html` through any static server (for example `python -m http.server`), or deploy it yourself:

1. Fork this repo and connect it to Cloudflare Workers (`wrangler.jsonc` is ready).
2. Add a secret `GEMINI_KEY` (free key from Google AI Studio) and **`ACCESS_CODE`** as a passcode. Set it: without one, anyone who finds your site can spend your key.
3. Deploy. Without a server key, Inkling can also use a key pasted into its own settings, stored only on that device.

## How it was made

Inkling is **vibe coded**, and I say it plainly.

The idea, the design, the features and the feel are mine. I decided what it should be, used it, broke it and sent it
back to be fixed until it felt right. The code was written with **Claude** (Anthropic) as my AI pair programmer,
under my direction.

Concept, design and direction by **Rayan Cherif**. Code written with Claude.

## Licence

Copyright (c) 2026 Rayan Cherif. All rights reserved. The code is public to read and learn from, not to copy, host or resell. See [LICENSE](LICENSE).
