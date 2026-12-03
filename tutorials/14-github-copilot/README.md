# Tutorial 14: Beat Box

Beat Box is a four-track, sixteen-step browser drum machine. **Save groove** stores
one rhythm and its tempo in this browser. **Recall groove** restores it, including
after a reload. It does not start playback. Saving again replaces the one saved slot.

Open `index.html` to preview. For reliable browser storage, serve the extracted
site root over HTTP, for example with `python -m http.server 8000`, and open
`http://localhost:8000/tutorials/14-github-copilot/`. No build step or library is needed.

AI disclosure: GitHub Copilot Chat (Ask mode) generated the Save/Recall buttons
and local-storage logic. OpenAI Codex assisted with the base sequencer, integrated
the generated code, and refined validation and tests. See [Copilot Notes](COPILOT-NOTES.md).

Publish this updated folder to the existing GitHub Pages path before submitting.
The live version is still the previous build until the files are uploaded.
Test with `node --test tests/groove-memory.test.cjs`.
