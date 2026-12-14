(function (root, factory) {
  "use strict";
  const model = factory();
  // This state module runs in an extracted ZIP and in the Node.js tests.
  if (typeof module === "object" && module.exports) module.exports = model;
  else root.NoSignalModel = model;
})(globalThis, function () {
  "use strict";

  const channels = Object.freeze([
    { name: "After Hours", genre: "Ambient relay", reading: "a night commute looping under a paper sun.", sponsor: "THE LAST TRAIN IS STILL WAITING.", rate: 4.3 },
    { name: "Buy Now", genre: "Sponsored feed", reading: "a commercial for the only thing you cannot buy back: time.", sponsor: "YOUR NEXT SELF IS ON SALE.", rate: 6.0 },
    { name: "For You", genre: "Feedback loop", reading: "a feed making more copies of what it thinks you want to see.", sponsor: "BECAUSE YOU KEPT WATCHING.", rate: 5.1 },
    { name: "Dead Air", genre: "Unprogrammed", reading: "no program; the receiver is letting go of your attention.", sponsor: "", rate: -12.0 },
  ].map(Object.freeze));

  function create() {
    return { on: true, channel: 0, pressure: 0, elapsed: 0, dwell: 0, echo: null, tuning: 0 };
  }

  function advance(receiver, seconds) {
    if (!receiver.on || !Number.isFinite(seconds) || seconds <= 0) return;
    // Ignore long gaps when the tab sleeps; only time spent with this signal counts.
    const dt = Math.min(seconds, 0.25);
    receiver.elapsed += dt;
    receiver.dwell += dt;
    receiver.tuning = Math.max(0, receiver.tuning - dt);
    receiver.pressure = Math.max(0, Math.min(100, receiver.pressure + dt * channels[receiver.channel].rate));
    if (receiver.echo && receiver.elapsed >= receiver.echo.until) receiver.echo = null;
  }

  function tune(receiver, index) {
    if (!Number.isInteger(index) || !channels[index]) return false;
    if (receiver.on && receiver.channel === index) return false;

    // A watched channel leaves a small afterimage on the *next* channel. Tuning
    // quickly never fills a hidden history; there is just one temporary echo.
    if (receiver.on && receiver.channel !== index && receiver.channel !== 3 &&
        receiver.dwell >= 3.2 && receiver.pressure >= 18) {
      receiver.echo = { from: receiver.channel, until: receiver.elapsed + 9 };
    }
    receiver.channel = index;
    receiver.on = true;
    receiver.dwell = 0;
    receiver.tuning = 0.38;
    receiver.pressure = Math.max(0, receiver.pressure - 6);
    return true;
  }

  function power(receiver) {
    receiver.on = !receiver.on;
    receiver.tuning = receiver.on ? 0.38 : 0;
  }

  function clear(receiver) {
    // Keep the visitor's channel/settings but erase the simulated viewing memory.
    receiver.pressure = 0;
    receiver.elapsed = 0;
    receiver.dwell = 0;
    receiver.echo = null;
    receiver.tuning = 0;
  }

  function stage(receiver) {
    if (!receiver.on || receiver.channel === 3) return 0;
    if (receiver.pressure >= 82) return 3;
    if (receiver.pressure >= 56) return 2;
    if (receiver.pressure >= 24) return 1;
    return 0;
  }

  return Object.freeze({ channels, create, advance, tune, power, clear, stage });
});
