# Beat Box: GitHub Copilot contribution

GitHub Copilot Chat, in Ask mode, was prompted to generate a one-slot groove
memory for an existing four-track, sixteen-step sequencer. The request asked
for Save/Recall button markup, a versioned localStorage record for the pattern
and BPM, validation and error messages, and no playback when recalling.

Copilot returned the button markup and the JavaScript that stores and restores
the groove. Its feature is integrated at the end of `app.js`. OpenAI Codex
assisted with the original sequencer, integrated Copilot's code, and refined
the null-value check, integer BPM validation, and tempo label.

The browser stores one JSON object locally. Recall checks the version, four
tracks of sixteen booleans, and the tempo range before touching the pattern.
It then calls the sequencer's existing `sync()` function to redraw the step
buttons. Neither button sends data to a server, and Recall never starts Play.
