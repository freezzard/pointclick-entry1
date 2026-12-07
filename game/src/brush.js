// Lanterns of Tanjung Senja — painted texture helpers.
//
// Every backdrop is painted in code at load time onto offscreen
// canvases: layered sky bands, sea strokes, wood grain, plaster
// cracks and warm lamp glow. A seeded generator keeps every stroke
// in the same place on every run, so a screenshot is repeatable.
//
// The palette is warm against cool on purpose: amber lantern light
// and dusk orange sit inside deep teal shadow, which is what gives
// the scenes their chiaroscuro read at thumbnail size. Sea strokes
// stay faint on purpose: a loud sea reads as stripes when the
// contact sheet shrinks it, while a quiet sea reads as water.

function tanjungSeeded(seed) {
  let s = seed >>> 0;
  const next = function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t = t ^ (t + Math.imul(t ^ (t >>> 7), t | 61));
    const out = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return out;
  };
  return next;
}

function tanjungCanvas(width, height) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const pen = sheet.getContext("2d");
  return { sheet, pen };
}

function tanjungSkyWash(pen, width, height, top, middle, low) {
  const wash = pen.createLinearGradient(0, 0, 0, height);
  wash.addColorStop(0, top);
  wash.addColorStop(0.55, middle);
  wash.addColorStop(1, low);
  pen.fillStyle = wash;
  pen.fillRect(0, 0, width, height);
  return wash;
}

function tanjungSunGlow(pen, x, y, radius, core, halo) {
  const glow = pen.createRadialGradient(x, y, 4, x, y, radius);
  glow.addColorStop(0, core);
  glow.addColorStop(0.45, halo);
  glow.addColorStop(1, "rgba(255,140,60,0)");
  pen.fillStyle = glow;
  pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  return glow;
}

function tanjungLampGlow(pen, x, y, radius, strength) {
  const glow = pen.createRadialGradient(x, y, 2, x, y, radius);
  glow.addColorStop(0, "rgba(255,196,110," + strength + ")");
  glow.addColorStop(0.5, "rgba(255,150,70," + (strength * 0.45) + ")");
  glow.addColorStop(1, "rgba(255,140,60,0)");
  pen.fillStyle = glow;
  pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  return glow;
}

function tanjungSeaStrokes(pen, width, top, bottom, rand, base, light) {
  pen.save();
  for (let y = top; y < bottom; y = y + 9) {
    const drift = rand() * 60 - 30;
    const wobble = 40 + rand() * 180;
    const shade = rand();
    const pick = shade > 0.72 ? light : base;
    pen.strokeStyle = pick;
    pen.globalAlpha = 0.12 + rand() * 0.25;
    pen.lineWidth = 1 + rand() * 1.4;
    pen.beginPath();
    pen.moveTo(drift, y);
    pen.bezierCurveTo(300 + drift, y - 3 + rand() * 6, 700 + drift, y + 3 - rand() * 6, width - wobble + drift, y);
    pen.stroke();
  }
  pen.restore();
  return top;
}

function tanjungPlankRow(pen, y, width, plankHeight, rand, dark, light) {
  pen.save();
  const count = Math.ceil(width / 150);
  for (let i = 0; i < count; i = i + 1) {
    const x = i * 150;
    const tone = rand() > 0.5 ? dark : light;
    pen.fillStyle = tone;
    pen.fillRect(x + 2, y, 146, plankHeight);
    pen.strokeStyle = "rgba(20,12,6,0.85)";
    pen.lineWidth = 2;
    pen.strokeRect(x + 2, y, 146, plankHeight);
    pen.strokeStyle = "rgba(255,210,140,0.10)";
    pen.lineWidth = 1;
    pen.beginPath();
    pen.moveTo(x + 10, y + 6);
    pen.lineTo(x + 136, y + 6);
    pen.moveTo(x + 14, y + plankHeight - 7);
    pen.lineTo(x + 120, y + plankHeight - 7);
    pen.stroke();
  }
  pen.restore();
  return y;
}

function tanjungGrain(pen, width, height, rand, amount) {
  pen.save();
  for (let i = 0; i < amount; i = i + 1) {
    const x = rand() * width;
    const y = rand() * height;
    const warm = rand() > 0.5;
    const tone = warm ? "255,220,170" : "10,20,40";
    pen.fillStyle = "rgba(" + tone + "," + (0.03 + rand() * 0.06) + ")";
    pen.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
  }
  pen.restore();
  return amount;
}

function tanjungBrushBand(pen, x, y, width, height, rand, color) {
  pen.save();
  pen.fillStyle = color;
  pen.globalAlpha = 0.16 + rand() * 0.2;
  pen.beginPath();
  pen.moveTo(x, y + height * 0.5);
  pen.bezierCurveTo(x + width * 0.3, y - height * 0.2, x + width * 0.7, y + height * 1.2, x + width, y + height * 0.5);
  pen.bezierCurveTo(x + width * 0.7, y + height * 1.1, x + width * 0.3, y - height * 0.1, x, y + height * 0.5);
  pen.fill();
  pen.restore();
  return height;
}

function tanjungSoftShadow(pen, x, y, halfWidth, height) {
  const shade = pen.createRadialGradient(x, y, 2, x, y, halfWidth);
  shade.addColorStop(0, "rgba(5,8,16,0.55)");
  shade.addColorStop(0.7, "rgba(5,8,16,0.28)");
  shade.addColorStop(1, "rgba(5,8,16,0)");
  pen.save();
  pen.translate(x, y);
  pen.scale(1, height / halfWidth);
  pen.translate(-x, -y);
  pen.fillStyle = shade;
  pen.fillRect(x - halfWidth, y - halfWidth, halfWidth * 2, halfWidth * 2);
  pen.restore();
  return halfWidth;
}

function tanjungRimLight(pen, x, y, width, height, color) {
  pen.save();
  pen.strokeStyle = color;
  pen.lineWidth = 3;
  pen.globalAlpha = 0.9;
  pen.beginPath();
  pen.moveTo(x - width / 2, y - height / 2 + 8);
  pen.quadraticCurveTo(x - width / 2 - 4, y - height / 2 - 6, x, y - height / 2 - 4);
  pen.quadraticCurveTo(x + width / 2 + 4, y - height / 2 - 6, x + width / 2, y - height / 2 + 8);
  pen.stroke();
  pen.restore();
  return width;
}

function tanjungRoundRect(pen, x, y, width, height, radius) {
  pen.beginPath();
  pen.moveTo(x + radius, y);
  pen.lineTo(x + width - radius, y);
  pen.quadraticCurveTo(x + width, y, x + width, y + radius);
  pen.lineTo(x + width, y + height - radius);
  pen.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  pen.lineTo(x + radius, y + height);
  pen.quadraticCurveTo(x, y + height, x, y + height - radius);
  pen.lineTo(x, y + radius);
  pen.quadraticCurveTo(x, y, x + radius, y);
  pen.closePath();
  return radius;
}

function tanjungVignette(pen, width, height) {
  const shade = pen.createRadialGradient(width / 2, height / 2, height * 0.42, width / 2, height / 2, width * 0.72);
  shade.addColorStop(0, "rgba(4,6,12,0)");
  shade.addColorStop(1, "rgba(4,6,12,0.42)");
  pen.fillStyle = shade;
  pen.fillRect(0, 0, width, height);
  return shade;
}
