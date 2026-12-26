# LATYS — Landing page

Static site for **latys.app**. No build step — plain HTML/CSS/JS.

## Is Vicky out yet?
`release.js` holds one word: `soon` or `out`. It decides what every page says about her (elements with the class
`soon` or `out`). While it says `soon`, the site sells and downloads LATYS as it is today and only announces Vicky.

## The day LATYS 2 goes out
The app's repository makes the installer and `release/public-<version>/` (`v2/scripts/public/release.mjs`). Then, in this order:
1. The installer goes to GitHub under its own tag, `latys2-<version>`, and is never marked as the latest release: LATYS 1 fetches
   its updates from the latest one.
2. `node tools/latys2-day.mjs pages <that folder>` writes `latys2-terms.html` and `latys2-privacy.html`, word for word.
   In the app's repository `node scripts/public/site-words.mjs --ready <that folder> --site <this folder>` holds them against the
   app's. Commit, push.
3. Last: `node tools/latys2-day.mjs feed <that folder>` checks everything, puts `latys2-latest.json` here and sets `release.js`
   to `out`. Commit, push. From then on every LATYS 2 offers this version.

`latys2-latest.json` is LATYS 2's own feed; the script writes it, nobody by hand. `oauth/client.json` says who LATYS 2 is when
somebody signs in to a service with it: it must stay at that address, unchanged. LATYS 2 opens `code.html` for a lost key: it must
be online together with 2.0.0.

## Files
- `index.html`: the front page. It opens in Vicky's house, live: moving water, six places, and five invented
  businesses she makes things for. `try.html` is the same house with the whole question-and-answer flow.
- `house/`: everything the house is made of.
  - `place.js`: one record for each place (light, mist, air, her words). Add a place here, plus `house-`, `view-`,
    `water-`, `still-` and `pane-` pictures in `house/rooms/`.
  - `lake.js` (the water), `air.js` (petals, dust, leaves, snow), `her.js` (Vicky), `made.js` and `made.css` (what she
    makes), `room.js` and `room.css` (the room, the bar, the end of every page), `home.js`, `home.css`, `try.js`.
  - Sizes of the pictures: `-s`, none, `-l`, `-xl` by the window's width. A phone gets `-p` (up to 480 wide) or `-t` (up to 860): only the part
    of the room and of the view that it shows, two pixels for one of the stage's (`PHONE` in `house/place.js`).
  - Type and measures are in `rem`: above 2400 pixels the root size in `house/room.css` grows, and the whole site with it. Write new sizes in `rem`.
  - `her/*.mp4`: her eleven films, colour above and outline below, so every browser can play them; `-l` is the larger size for
    large windows. Every film begins and ends on the same picture, `first.webp`, which stands there until the first film has come.
    `still.webp` stands in where a film cannot be drawn. They are one library: replace all or none.
    880x1856 and 1320x2784, nothing else: the page refuses any other size.
    `tools/her-films.py` looks every file over and copies all of them or none.
  - Before every push: `node tools/files-there.mjs`. It tries every address the pages, style sheets and scripts can ask for, also the
    names a script puts together, and says what is not there.
  - The pictures are rendered from the app repository: `v2/planning/design/seasons/` (`house.py`, `world.py`, `still.py`).
- `developers.html`: LATYS as it is today: the film, the features, the nine agents. Old `#film`, `#features`,
  `#agents`, `#pricing`, `#download` and `#tour` addresses on the front page lead to the right page.
- `download.html`: installer, SmartScreen steps, agent install commands.
- `guide.html`: the eleven tour chapters with clickable transcripts built from `media/tour/*.vtt`. Keep `CHAPTERS` in
  step with `src/components/onboarding/tourChapters.ts`.
- `changelog.html`: release notes read live from GitHub, falling back to `latys-latest.json`.
- `pricing.html`: the licence, the live seat counter, questions.
- `site.css` / `site.js`: every page but the front one: colours, type, version feed, seat counter, copy buttons. Bump
  the `?v=` on every page when you change them. The same goes for `release.js` and everything in
  `house/`: saved copies live for four hours.
- `privacy.html` / `terms.html`, and `remote.html` (the phone remote of LATYS 1, `latys.app/remote`; since LATYS 2 no page links to it, and it stays reachable).
- `latys-latest.json`: the update feed the app reads (`https://latys.app/latys-latest.json`). Never move it.
- `media/`: film, feature loops, tour chapters with captions, icons, the share picture (`og-house.jpg`).
- `fonts/`: Newsreader and Instrument Sans (both under the Open Font License), served from here, not from Google.

## Deploy
Drop this folder on any static host (Netlify, Vercel, Cloudflare Pages, GitHub
Pages, S3). Point the `latys.app` domain at it.

Then upload the installer so the download button resolves:
```
/downloads/LATYS-0.1.0-setup.exe   ← from release/ after `npm run package:win`
```

## Before publishing
- [ ] Replace `[YOUR NAME / COMPANY]` and `[YOUR JURISDICTION]` in
      `privacy.html` + `terms.html` (and the source `legal/*.md`).
- [ ] Upload the signed (or unsigned) installer to `/downloads/`.
- [ ] Bump `version` + `url` in `latys-latest.json` on each release to light up
      the in-app update banner.

<!-- pages redeploy 0.1.28 @ 2026-07-03T21:24:52Z -->
