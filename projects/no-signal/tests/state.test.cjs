"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const receiver = require("../signal.js");

function elapse(state, seconds) {
  for (let i = 0; i < seconds * 4; i++) receiver.advance(state, .25);
}

test("watching raises pressure through all the interruption stages and caps it", () => {
  const state = receiver.create();
  assert.equal(receiver.stage(state), 0);
  elapse(state, 6);
  assert.equal(receiver.stage(state), 1);
  elapse(state, 8);
  assert.equal(receiver.stage(state), 2);
  elapse(state, 6);
  assert.equal(receiver.stage(state), 3);
  elapse(state, 30);
  assert.equal(state.pressure, 100);
});

test("a substantive watch leaves one echo which expires nine viewing seconds later", () => {
  const state = receiver.create();
  elapse(state, 6);
  assert.ok(receiver.tune(state, 1));
  assert.equal(state.echo.from, 0);
  receiver.tune(state, 2);
  assert.equal(state.echo.from, 0);
  elapse(state, 9);
  assert.equal(state.echo, null);
});

test("Dead Air suppresses interruptions even at high pressure and then cools off", () => {
  const state = receiver.create();
  elapse(state, 30);
  receiver.tune(state, 3);
  assert.equal(receiver.stage(state), 0);
  elapse(state, 8);
  assert.equal(state.pressure, 0);
});

test("standby freezes attention, and selecting a channel turns the receiver back on", () => {
  const state = receiver.create();
  elapse(state, 6);
  receiver.power(state);
  const held = state.pressure;
  elapse(state, 9);
  assert.equal(state.pressure, held);
  assert.ok(receiver.tune(state, 0));
  assert.equal(state.on, true);
});

test("clearing erases all viewing memory without changing the station", () => {
  const state = receiver.create();
  elapse(state, 6);
  receiver.tune(state, 1);
  receiver.clear(state);
  assert.deepEqual(state, {...receiver.create(), channel: 1});
});

test("invalid channel requests and elapsed values don't corrupt the receiver", () => {
  const state = receiver.create();
  assert.equal(receiver.tune(state, 100), false);
  assert.equal(receiver.tune(state, "1"), false);
  receiver.advance(state, Infinity);
  receiver.advance(state, -10);
  receiver.advance(state, 100);
  assert.equal(state.elapsed, .25);
  assert.equal(state.channel, 0);
});
