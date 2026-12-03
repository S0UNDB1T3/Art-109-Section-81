const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const js = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const key = "beat-box.groove.v1";

function start(storage = new Map()) {
  const elements = new Map();
  class Element {
    children = [];
    attributes = new Map();
    handlers = new Map();
    value = "";
    textContent = "";
    append(child) { this.children.push(child); }
    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    addEventListener(name, fn) { this.handlers.set(name, fn); }
    click() { this.onclick?.(); this.handlers.get("click")?.(); }
  }
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    elements.set(id, new Element());
  }
  elements.get("tempo").value = "110";
  elements.get("bpm").textContent = "110 BPM";
  elements.get("play").textContent = "Play";
  const context = vm.createContext({
    document: {
      createElement: () => new Element(),
      querySelector: selector => elements.get(selector.slice(1)),
    },
    localStorage: {
      getItem: k => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
    },
    AudioContext: function () { throw new Error("Unexpected audio start"); },
    setTimeout: () => { throw new Error("Unexpected playback timer"); },
    clearTimeout: () => {},
  });
  vm.runInContext(js, context);
  return {
    elements,
    click: id => elements.get(id).click(),
    step: (track, beat) => elements.get("grid").children[track].children[beat + 1],
    pattern: () => JSON.parse(vm.runInContext("JSON.stringify(pattern)", context)),
    status: () => elements.get("status").textContent,
  };
}

test("Save and Recall restore all steps and tempo after a reload", () => {
  const storage = new Map();
  const first = start(storage);
  first.click("reset");
  first.step(0, 2).click();
  first.step(1, 5).click();
  first.step(2, 8).click();
  first.step(3, 15).click();
  first.elements.get("tempo").value = "134";
  const expected = first.pattern();
  first.click("save-groove");
  assert.match(first.status(), /saved/);
  first.click("preset");
  first.click("recall-groove");
  assert.deepEqual(first.pattern(), expected);

  const reloaded = start(storage);
  reloaded.click("recall-groove");
  assert.deepEqual(reloaded.pattern(), expected);
  assert.equal(Number(reloaded.elements.get("tempo").value), 134);
  assert.equal(reloaded.elements.get("bpm").textContent, "134 BPM");
  assert.equal(reloaded.step(3, 15).attributes.get("aria-pressed"), "true");
  assert.equal(reloaded.elements.get("play").textContent, "Play");
});

test("an empty or corrupt save leaves the current groove unchanged", () => {
  const storage = new Map();
  const app = start(storage);
  const initial = app.pattern();
  app.click("recall-groove");
  assert.match(app.status(), /No saved groove/);
  for (const invalid of ["not JSON", "null", JSON.stringify({version: 1, pattern: initial, bpm: 99.5}),
    JSON.stringify({version: 1, pattern: [[]], bpm: 90})]) {
    storage.set(key, invalid);
    app.click("recall-groove");
    assert.match(app.status(), /malformed/);
    assert.deepEqual(app.pattern(), initial);
  }
});

test("blocked browser storage reports the problem without affecting the loop", () => {
  const unavailable = { get() { throw Error("Blocked"); }, set() { throw Error("Blocked"); } };
  const app = start(unavailable);
  const initial = app.pattern();
  app.click("save-groove");
  assert.match(app.status(), /storage is unavailable/);
  app.click("recall-groove");
  assert.match(app.status(), /storage is unavailable/);
  assert.deepEqual(app.pattern(), initial);
});
