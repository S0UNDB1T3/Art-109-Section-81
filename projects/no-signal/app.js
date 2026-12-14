(function () {
  "use strict";
  const model = window.NoSignalModel;
  const picture = window.NoSignalPicture;
  const receiver = model.create();
  const el = id => document.getElementById(id);
  const choices = Array.from(document.querySelectorAll("[data-tune]"));
  const screen = el("screen");
  const canvas = el("picture");
  let ctx = null;
  try { ctx = canvas.getContext("2d"); } catch (_) { /* Controls still work without Canvas. */ }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let motion = !reduced.matches;
  let motionOverride = false;
  let soundEnabled = false;
  let soundEngine = null;
  let audioBusy = false;
  let frame = 0;
  let lastTick = null;
  let lastPaint = -Infinity;
  let lastUI = -Infinity;
  let paintedState = "";

  const frequencies = [
    [110, 164.81, 220, 780],
    [130.81, 195.99, 293.66, 1100],
    [98, 146.83, 206.0, 560],
    [73.42, 110, 146.83, 220],
  ];

  function setText(id, next) {
    const node = el(id);
    if (node.textContent !== next) node.textContent = next;
  }

  function announce(message) {
    setText("announcement", message);
  }

  function syncUI() {
    const channel = model.channels[receiver.channel];
    const pct = Math.round(receiver.pressure);
    const stage = model.stage(receiver);
    const mins = Math.floor(receiver.elapsed / 60);
    const secs = Math.floor(receiver.elapsed % 60);
    screen.dataset.channel = String(receiver.channel + 1);
    screen.dataset.stage = String(stage);
    screen.dataset.power = receiver.on ? "on" : "off";
    choices.forEach((button, index) => button.setAttribute("aria-pressed", String(index === receiver.channel)));
    setText("on-air", receiver.on ? "On air" : "Standby");
    setText("screen-channel", "CH 0" + (receiver.channel + 1));
    setText("screen-clock", String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0"));
    setText("screen-name", channel.name);
    setText("genre", channel.genre);
    setText("now-playing", receiver.on ? channel.name + ": " + channel.reading : "In standby. Power on or select a channel to resume.");
    setText("interrupt-copy", stage === 3 ? "YOU ARE STILL HERE." : channel.sponsor);
    const echo = receiver.echo && receiver.echo.from !== receiver.channel ? model.channels[receiver.echo.from] : null;
    el("echo-card").hidden = !echo;
    if (echo) setText("echo-copy", echo.sponsor);
    el("pressure").value = pct;
    setText("pressure-text", String(pct).padStart(2, "0") + "%");
    setText("pressure-note", echo && receiver.on ? "An impression followed you from " + echo.name + "." :
      !receiver.on ? "Tuning is paused." :
      receiver.channel === 3 ? "No program. Attention is cooling." :
      stage > 0 ? "The receiver is working to keep you here." : "The receiver is listening.");
    el("power").setAttribute("aria-pressed", String(receiver.on));
    el("sound").setAttribute("aria-pressed", String(soundEnabled));
    el("motion").setAttribute("aria-pressed", String(motion));
    setText("power-state", receiver.on ? "ON" : "OFF");
    setText("sound-state", soundEnabled ? "ON" : "OFF");
    setText("motion-state", motion ? "ON" : "OFF");
  }

  // All three voices go through a filter and master gain. Never construct or
  // resume an AudioContext until the visitor activates the Sound control.
  function openAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("Web Audio is not supported.");
    const audio = new Audio();
    const bus = audio.createGain();
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 750;
    bus.gain.value = 0;
    filter.connect(bus);
    bus.connect(audio.destination);
    const voices = ["sine", "triangle", "sine"].map((type, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      gain.gain.value = [0.38, 0.13, 0.16][index];
      oscillator.type = type;
      oscillator.frequency.value = frequencies[receiver.channel][index];
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
      return oscillator;
    });
    return { audio, bus, filter, voices };
  }

  function syncAudio() {
    if (!soundEngine) return;
    const { audio, bus, filter, voices } = soundEngine;
    const notes = frequencies[receiver.channel];
    const now = audio.currentTime;
    filter.frequency.setTargetAtTime(notes[3], now, .14);
    voices.forEach((osc, index) => osc.frequency.setTargetAtTime(notes[index], now, .18));
    const level = soundEnabled && receiver.on && !document.hidden ? (receiver.channel === 3 ? .035 : .085) : 0;
    bus.gain.setTargetAtTime(level, now, .07);
  }

  async function toggleSound() {
    if (audioBusy) return;
    if (soundEnabled) {
      soundEnabled = false;
      announce("Sound off.");
    } else {
      audioBusy = true;
      try {
        soundEngine ||= openAudio();
        await soundEngine.audio.resume();
        soundEnabled = true;
        announce("Sound on.");
      } catch (_) {
        announce("Sound is unavailable in this browser. The picture still works.");
      } finally {
        audioBusy = false;
      }
    }
    syncAudio();
    syncUI();
  }

  function animate(t) {
    frame = 0;
    if (!receiver.on || document.hidden) {
      lastTick = null;
      return;
    }
    model.advance(receiver, lastTick === null ? 0 : (t - lastTick) / 1000);
    lastTick = t;
    // Drawing is capped at roughly 25 frames per second. In reduced motion,
    // pictures only redraw for content changes; the timer doesn't animate them.
    const still = [receiver.channel, model.stage(receiver)].join(":");
    if ((motion && t - lastPaint >= 40) || (!motion && paintedState !== still)) {
      paint();
      lastPaint = t;
    }
    if (t - lastUI >= 145) {
      syncUI();
      lastUI = t;
    }
    schedule();
  }

  function paint() {
    picture.draw(ctx, receiver, motion);
    paintedState = [receiver.channel, model.stage(receiver)].join(":");
  }

  function schedule() {
    if (receiver.on && !document.hidden && !frame) frame = requestAnimationFrame(animate);
  }

  function halt() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTick = null;
  }

  function refresh() {
    syncUI();
    syncAudio();
    paint();
    schedule();
  }

  function switchChannel(index) {
    if (!model.tune(receiver, index)) return;
    const channel = model.channels[index];
    announce("Channel " + (index + 1) + ", " + channel.name + ". " + channel.reading);
    refresh();
  }

  choices.forEach(button => button.addEventListener("click", () => switchChannel(Number(button.dataset.tune))));
  document.addEventListener("keydown", event => {
    // Leave navigation, browser shortcuts and IME controls alone.
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat ||
        event.isComposing || event.target.matches("input, textarea, select, [contenteditable]")) return;
    if (/^[1-4]$/.test(event.key)) {
      event.preventDefault();
      switchChannel(Number(event.key) - 1);
    }
  });
  el("power").addEventListener("click", () => {
    model.power(receiver);
    if (!receiver.on) halt();
    announce(receiver.on ? "Receiver on." : "Receiver in standby. The attention timer is paused.");
    refresh();
  });
  el("sound").addEventListener("click", toggleSound);
  el("motion").addEventListener("click", () => {
    motionOverride = true;
    motion = !motion;
    announce(motion ? "Motion on." : "Motion off. Channel artwork remains visible.");
    refresh();
  });
  reduced.addEventListener("change", event => {
    if (!motionOverride) {
      motion = !event.matches;
      refresh();
    }
  });
  el("reset").addEventListener("click", () => {
    model.clear(receiver);
    lastTick = null;
    announce("Receiver memory cleared.");
    refresh();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) halt();
    else refresh();
    syncAudio();
  });
  refresh();
})();
