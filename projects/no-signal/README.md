# NO SIGNAL

An interactive digital broadcast by Richard Allen Rojas-Rangel for ART 109.
Tune an old television whose programming changes as you keep watching. Timers
are fictional viewing data kept only in the current tab.

## Open

Open `index.html` in a modern browser. No build, account, microphone, database,
network API, or external library is needed. The numbers 1–4 also tune the
channels. Sound is off by default, and Motion defaults to the visitor's system
setting. Use Clear memory to start fresh without changing channels.

## How to explain the code

- `signal.js` holds an in-memory receiver object. The visible time spent on
  stations 01–03 raises pressure. Station 04 lowers it. At three thresholds,
  the view shows progressively larger interruptions. A station you watched
  long enough leaves one nine-second impression after you switch.
- `broadcast.js` draws four original programs with Canvas gradients, geometry,
  and slow changes. Looping coordinates and seeded drawing data keep the
  broadcasts consistent without downloaded imagery.
- `app.js` translates clicks and number keys into those state changes, draws
  the screen about 25 times a second during playback, and maps pressure to
  the meter and ad overlays. It pauses when the tab is hidden. The Sound
  button starts three synthesized notes only after a visitor opts in.
- `style.css` controls the receiver layout, scan lines, and mobile stacking;
  all controls have labels and keyboard focus indicators.

Run `node --test tests/state.test.cjs` to check the pressure stages, echo
expiry, standby, the Dead Air cooldown, and resetting memory.

AI use: OpenAI Codex assisted with implementation, comments, test coverage,
publishing, and drafting the artist statement, based on Richard's proposal.
