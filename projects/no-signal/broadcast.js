(function () {
  "use strict";
  const W = 960;
  const H = 600;

  function seeded(n) {
    let x = n;
    return function () {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function polygon(ctx, points, fill, stroke = null, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p => ctx.lineTo(...p));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function text(ctx, copy, x, y, color, size, align = "left", style = "normal") {
    ctx.fillStyle = color;
    ctx.font = style + " " + size + "px " + (style === "900" ? "Arial, sans-serif" : "monospace");
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(copy, x, y);
  }

  function gradient(ctx, stops) {
    const color = ctx.createLinearGradient(0, 0, 0, H);
    stops.forEach(([at, hex]) => color.addColorStop(at, hex));
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  }

  function circle(ctx, x, y, radius, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function dust(ctx, seed, count, color) {
    const rand = seeded(seed);
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      ctx.globalAlpha = .11 + rand() * .25;
      ctx.fillRect(rand() * W, rand() * H, .65 + rand() * 2, .6 + rand());
    }
    ctx.restore();
  }

  // Channel 01: layers of silhouettes and light. The slow-moving train is
  // deliberately non-interactive; the viewer decides how long to stay.
  function city(ctx, t) {
    gradient(ctx, [[0, "#2b1934"], [.42, "#8c3c51"], [.68, "#dd774d"], [1, "#352447"]]);
    dust(ctx, 42, 190, "#ffd0a1");
    ctx.save();
    ctx.beginPath();
    ctx.arc(566, 248, 158, 0, Math.PI * 2);
    ctx.clip();
    const sun = ctx.createLinearGradient(0, 92, 0, 410);
    sun.addColorStop(0, "#fbda94");
    sun.addColorStop(1, "#fe9666");
    ctx.fillStyle = sun;
    ctx.fillRect(404, 85, 336, 335);
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 ? "#af4c65" : "#d06c62";
      ctx.fillRect(369, 234 + i * 14, 380, 2.5 + i * .55);
    }
    ctx.restore();

    polygon(ctx, [[0, 360], [129, 273], [212, 328], [296, 292], [417, 354], [488, 334], [614, 377], [735, 288], [812, 307], [960, 254], [960, 439], [0, 439]], "#613552");
    polygon(ctx, [[0, 390], [89, 350], [177, 324], [245, 367], [308, 335], [420, 399], [537, 354], [670, 392], [809, 331], [873, 349], [960, 298], [960, 441], [0, 441]], "#412842");

    const rand = seeded(516);
    const street = 448;
    let x = -7;
    while (x < W) {
      const wide = 27 + Math.floor(rand() * 36);
      const y = street - 37 - Math.floor(rand() * (x > 315 && x < 690 ? 70 : 135));
      ctx.fillStyle = "#161722";
      ctx.fillRect(x, y, wide, street - y + 5);
      ctx.fillStyle = "#232133";
      ctx.fillRect(x + wide - 6, y + 4, 6, street - y);
      if (wide > 51) {
        ctx.fillStyle = "#252132";
        ctx.fillRect(x + 7, y - 9, wide - 19, 9);
        line(ctx, x + 11, y - 22, x + 11, y, "#2b2336", 2);
      }
      for (let wx = x + 7; wx < x + wide - 8; wx += 10) {
        for (let wy = y + 9; wy < street - 5; wy += 10) {
          if (rand() > .57) {
            ctx.fillStyle = rand() > .78 ? "#f4bb77cc" : "#df86686d";
            ctx.fillRect(wx, wy, 4, 2.3);
          }
        }
      }
      x += wide + Math.floor(rand() * 8);
    }
    ctx.fillStyle = "#171622";
    ctx.fillRect(0, 448, W, 152);
    line(ctx, 0, 449, W, 449, "#825761", 2);
    for (let x1 = -430; x1 < 1500; x1 += 105) line(ctx, 538 + (x1 - 538) * .23, 450, x1, H, "#592f50", 1);
    for (const y of [463, 485, 518, 565]) line(ctx, 0, y, W, y, "#6b3952", 1);
    line(ctx, 0, 459, W, 459, "#e491657d", 1.5);
    const train = ((t * 68 + 388) % (W + 280)) - 180;
    ctx.fillStyle = "#fbb97e";
    ctx.fillRect(train, 432, 127, 8);
    ctx.fillStyle = "#3a2641";
    for (let i = 0; i < 12; i++) ctx.fillRect(train + 7 + 10 * i, 434, 4, 3);
    text(ctx, "23:51 / NIGHT SERVICE", 53, 157, "#ffd19bc7", 17);
    text(ctx, "EVERY STOP IS THE SAME STOP.", 54, 180, "#ffc78b9c", 13);
  }

  // Channel 02: the imaginary commodity is attention, not something for sale.
  function commercial(ctx, t) {
    gradient(ctx, [[0, "#411832"], [.62, "#821753"], [1, "#361a45"]]);
    for (let x = -500; x < 1500; x += 82) {
      polygon(ctx, [[x, 0], [x + 21, 0], [x + 380, H], [x + 359, H]], "#feb0d50d");
    }
    const spin = .13 * Math.sin(t * .65) - .09;
    circle(ctx, 553, 300, 209, null, "#d981aa88", 2);
    circle(ctx, 553, 300, 234, null, "#fdb6d766", 1);
    circle(ctx, 553, 300, 171, null, "#f7d28a99", 1);
    text(ctx, "NEW FORMULA", 45, 148, "#ffd2ee", 18, "left", "bold");
    text(ctx, "SAME LOOP.", 45, 177, "#f5d1a4", 26, "left", "900");
    text(ctx, "COURTESY OF THE SIGNAL", 906, 536, "#f6c8e7c9", 15, "right");
    ctx.save();
    ctx.translate(545, 293);
    ctx.rotate(spin);
    polygon(ctx, [[-155, -107], [116, -107], [169, -70], [-113, -70]], "#ff9b9d");
    polygon(ctx, [[116, -107], [169, -70], [169, 115], [116, 143]], "#741c5b");
    ctx.shadowColor = "#110013aa";
    ctx.shadowBlur = 22;
    polygon(ctx, [[-155, -107], [116, -107], [116, 143], [-155, 143]], "#f6ccad");
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#351649";
    ctx.fillRect(-139, -91, 239, 124);
    text(ctx, "ATTN", -21, 3, "#f6e28c", 81, "center", "900");
    text(ctx, "THE PREMIUM CUT", -20, 26, "#f2b8de", 13, "center", "bold");
    text(ctx, "NET WT. 30 SECONDS", -132, 65, "#5d205c", 15, "left", "bold");
    const rand = seeded(57);
    for (let x = -134; x < 15; x += 3 + Math.floor(rand() * 3)) {
      ctx.fillStyle = "#3a1942";
      ctx.fillRect(x, 90, 1 + rand() * 2, 28);
    }
    text(ctx, "• 02", 85, 116, "#5d205c", 19, "right", "bold");
    ctx.restore();
    dust(ctx, 161, 150, "#ffd2eb");
  }

  // Channel 03: a feedback eye stays recognizable while repeated matching
  // frames encroach. Pressure sets the density, not any real click profile.
  function feedback(ctx, t, pressure) {
    gradient(ctx, [[0, "#111532"], [.67, "#253264"], [1, "#17182c"]]);
    for (let x = 40; x < W; x += 37) line(ctx, x, 0, x, H, "#9bb4ee1e");
    for (let y = 40; y < H; y += 37) line(ctx, 0, y, W, y, "#9bb4ee1e");
    const sw = 3 * Math.sin(t * .65);
    const count = 6 + Math.floor(pressure / 24);
    for (let i = count; i >= 0; i--) {
      const a = i * 25;
      const x = 479 + Math.sin(i * .72 + t * .2) * (a * .3 + sw);
      const y = 292 + i * 4 - 6;
      ctx.strokeStyle = i % 2 ? "#ba9eefb5" : "#778cf481";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x - 197 - a, y - 117 - a * .43, 394 + 2 * a, 234 + a * .86);
    }
    ctx.beginPath();
    ctx.moveTo(290, 289);
    ctx.bezierCurveTo(389, 171, 557, 171, 681, 289);
    ctx.bezierCurveTo(557, 415, 389, 415, 290, 289);
    ctx.closePath();
    ctx.fillStyle = "#e5c9ff";
    ctx.fill();
    circle(ctx, 482 + sw * 2, 289, 63, "#8271d1", "#372755", 2);
    circle(ctx, 482 + sw * 2, 289, 34, "#191938", "#3d3058", 2);
    circle(ctx, 493 + sw * 2, 276, 10, "#fce7ff");
    line(ctx, 466, 152, 494, 152, "#fce7ff", 2);
    line(ctx, 480, 138, 480, 166, "#fce7ff", 2);
    text(ctx, "RECOMMENDED AGAIN", 479, 467, "#dcbdff", 18, "center", "bold");
    text(ctx, "THE FRAME IS LEARNING.", 479, 493, "#aab4e9", 14, "center");
    dust(ctx, 20, 130, "#d1c2ff");
  }

  // Channel 04 steps out of the visual churn; the model drops pressure here.
  function deadAir(ctx, t) {
    gradient(ctx, [[0, "#101f22"], [.56, "#15322e"], [1, "#101a1e"]]);
    dust(ctx, 90, 160, "#b7e6c9");
    for (let i = 3; i >= 1; i--) circle(ctx, 480, 292, 69 * i, null, "#8edcba32", 1.2);
    line(ctx, 0, 292, W, 292, "#87e1c143", 1);
    line(ctx, 480, 127, 480, 455, "#87e1c130", 1);
    ctx.beginPath();
    for (let x = 65; x <= 895; x += 3) {
      const dist = (x - 480) / 158;
      const signal = Math.exp(-dist * dist) * (23 * Math.sin(x * .057 - t * 1.15) + 5 * Math.sin(x * .134 + t * .39));
      if (x === 65) ctx.moveTo(x, 292 + signal);
      else ctx.lineTo(x, 292 + signal);
    }
    ctx.strokeStyle = "#b8efd7";
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, "THERE IS NOTHING TO KEEP UP WITH.", 480, 442, "#a2d7c7", 15, "center");
  }

  window.NoSignalPicture = {
    draw(ctx, receiver, motion) {
      if (!ctx || !receiver.on) return;
      const t = motion ? receiver.elapsed : 0;
      [city, commercial, feedback, deadAir][receiver.channel](ctx, t, receiver.pressure);
      if (motion && receiver.tuning > 0) {
        ctx.fillStyle = "rgba(254, 223, 158, " + (receiver.tuning * .28) + ")";
        ctx.fillRect(0, 282 + 155 * (0.38 - receiver.tuning), W, 7);
      }
    },
  };
})();
