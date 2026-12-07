// Lanterns of Tanjung Senja — inventory and item combining.
//
// The strip at the bottom of the screen holds up to four objects.
// Each object is an illustrated icon drawn in code, never an emoji:
// a brass key, an oil flask, a cotton wick, an oiled wick, and the
// keeper journal. Two objects can meet: the wick and the flask make
// an oiled wick, the one thing that can wake the Great Lantern.
//
// Selecting a slot arms that object. Clicking a hotspot with an
// armed object tries to use it there. Clicking a second slot while
// one is armed tries to combine the two. Combining is the only
// crafting in the game, and it is the hinge the ending turns on:
// no oiled wick, no light, no fleet coming home.

function freshTanjungPack() {
  const pack = {
    slots: [],
    selected: -1,
    capacity: 4,
  };
  return pack;
}

function tanjungPackHas(pack, id) {
  let found = false;
  for (let i = 0; i < pack.slots.length; i = i + 1) {
    const match = pack.slots[i].id === id;
    if (match) {
      found = true;
    }
  }
  return found;
}

function tanjungPackCount(pack) {
  const count = pack.slots.length;
  return count;
}

function tanjungPackAdd(pack, id) {
  const already = tanjungPackHas(pack, id);
  const full = pack.slots.length >= pack.capacity;
  const blocked = already || full;
  if (blocked) {
    return false;
  }
  const item = tanjungPackItem(id);
  pack.slots.push(item);
  return true;
}

function tanjungPackRemove(pack, id) {
  const kept = [];
  let removed = false;
  for (let i = 0; i < pack.slots.length; i = i + 1) {
    const slot = pack.slots[i];
    const match = slot.id === id;
    if (match) {
      removed = true;
    }
    if (match === false) {
      kept.push(slot);
    }
  }
  pack.slots = kept;
  const selectedLost = pack.selected >= pack.slots.length;
  if (selectedLost) {
    pack.selected = -1;
  }
  return removed;
}

function tanjungPackItem(id) {
  const table = {
    brasskey: { id: "brasskey", name: "Brass Key", verb: "Use", hint: "Cold brass, warm from Darma's pocket." },
    oilflask: { id: "oilflask", name: "Oil Flask", verb: "Use", hint: "Whale oil, thick and gold." },
    wick: { id: "wick", name: "Cotton Wick", verb: "Use", hint: "A dry wick, braided tight." },
    oiledwick: { id: "oiledwick", name: "Oiled Wick", verb: "Use", hint: "The wick drinks the oil. It is ready." },
    journal: { id: "journal", name: "Keeper Journal", verb: "Read", hint: "The old keeper's hand, tide rhymes inside." },
  };
  const found = table[id];
  const fallback = { id: id, name: id, verb: "Use", hint: "" };
  const picked = found === undefined ? fallback : found;
  return picked;
}

function tanjungPackSelectedItem(pack) {
  const armed = pack.selected >= 0 && pack.selected < pack.slots.length;
  const picked = armed ? pack.slots[pack.selected] : null;
  return picked;
}

function tanjungPackSelect(pack, index) {
  const valid = index >= 0 && index < pack.slots.length;
  const armed = valid === false ? -1 : index;
  const same = pack.selected === armed && armed >= 0;
  const next = same ? -1 : armed;
  pack.selected = next;
  return pack.selected;
}

function tanjungPackCombine(pack, firstId, secondId) {
  const pair = [firstId, secondId].sort().join("+");
  const makesWick = pair === "oilflask+wick";
  const made = makesWick === false ? "" : "oiledwick";
  if (makesWick) {
    tanjungPackRemove(pack, "wick");
    tanjungPackRemove(pack, "oilflask");
    tanjungPackAdd(pack, "oiledwick");
  }
  return made;
}

function tanjungPackTryCombine(pack, index) {
  const armed = tanjungPackSelectedItem(pack);
  const targetValid = index >= 0 && index < pack.slots.length;
  const usable = armed !== null && targetValid && pack.slots[index].id !== armed.id;
  const made = usable ? tanjungPackCombine(pack, armed.id, pack.slots[index].id) : "";
  return made;
}

// Illustrated icons, drawn with the canvas pen. Each icon is a
// small still life in the game's palette: brass, glass, cotton,
// paper. The strip draws these, so the inventory reads as painted
// objects rather than symbols.

function tanjungIconKey(pen, x, y, size) {
  pen.save();
  pen.translate(x, y);
  pen.strokeStyle = "#d9a441";
  pen.fillStyle = "#e8bc5a";
  pen.lineWidth = 3;
  pen.beginPath();
  pen.arc(-size * 0.22, 0, size * 0.26, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.lineTo(size * 0.42, 0);
  pen.stroke();
  pen.beginPath();
  pen.moveTo(size * 0.3, 0);
  pen.lineTo(size * 0.3, size * 0.2);
  pen.moveTo(size * 0.42, 0);
  pen.lineTo(size * 0.42, size * 0.2);
  pen.stroke();
  pen.fillStyle = "rgba(255,240,190,0.7)";
  pen.beginPath();
  pen.arc(-size * 0.28, -size * 0.08, size * 0.07, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
  return size;
}

function tanjungIconFlask(pen, x, y, size) {
  pen.save();
  pen.translate(x, y);
  pen.fillStyle = "#7fb3a3";
  pen.strokeStyle = "#2e5d4f";
  pen.lineWidth = 2.5;
  pen.beginPath();
  pen.moveTo(-size * 0.1, -size * 0.42);
  pen.lineTo(size * 0.1, -size * 0.42);
  pen.lineTo(size * 0.14, -size * 0.18);
  pen.quadraticCurveTo(size * 0.36, 0, size * 0.3, size * 0.28);
  pen.quadraticCurveTo(size * 0.2, size * 0.44, 0, size * 0.44);
  pen.quadraticCurveTo(-size * 0.2, size * 0.44, -size * 0.3, size * 0.28);
  pen.quadraticCurveTo(-size * 0.36, 0, -size * 0.14, -size * 0.18);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#e8a93c";
  pen.beginPath();
  pen.moveTo(-size * 0.24, size * 0.12);
  pen.quadraticCurveTo(0, size * 0.02, size * 0.24, size * 0.12);
  pen.quadraticCurveTo(size * 0.2, size * 0.36, 0, size * 0.36);
  pen.quadraticCurveTo(-size * 0.2, size * 0.36, -size * 0.24, size * 0.12);
  pen.fill();
  pen.fillStyle = "#8a5a1d";
  pen.fillRect(-size * 0.13, -size * 0.5, size * 0.26, size * 0.12);
  pen.restore();
  return size;
}

function tanjungIconWick(pen, x, y, size, oiled) {
  pen.save();
  pen.translate(x, y);
  const tone = oiled ? "#c98f2e" : "#efe6cf";
  pen.strokeStyle = tone;
  pen.lineWidth = 5;
  pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(-size * 0.34, size * 0.3);
  pen.quadraticCurveTo(0, -size * 0.42, size * 0.34, size * 0.3);
  pen.stroke();
  pen.strokeStyle = oiled ? "#8a5a1d" : "#b9ac8d";
  pen.lineWidth = 2;
  pen.beginPath();
  pen.moveTo(-size * 0.2, size * 0.1);
  pen.quadraticCurveTo(0, -size * 0.28, size * 0.2, size * 0.1);
  pen.stroke();
  const flame = oiled;
  if (flame) {
    pen.fillStyle = "#ffb84d";
    pen.beginPath();
    pen.moveTo(0, -size * 0.52);
    pen.quadraticCurveTo(size * 0.16, -size * 0.2, 0, -size * 0.08);
    pen.quadraticCurveTo(-size * 0.16, -size * 0.2, 0, -size * 0.52);
    pen.fill();
  }
  pen.restore();
  return size;
}

function tanjungIconJournal(pen, x, y, size) {
  pen.save();
  pen.translate(x, y);
  pen.fillStyle = "#7a4a2b";
  pen.strokeStyle = "#3c2412";
  pen.lineWidth = 2.5;
  tanjungRoundRect(pen, -size * 0.34, -size * 0.44, size * 0.68, size * 0.88, 4);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#f3e6c8";
  tanjungRoundRect(pen, -size * 0.26, -size * 0.36, size * 0.52, size * 0.72, 3);
  pen.fill();
  pen.strokeStyle = "#5a4632";
  pen.lineWidth = 1.5;
  for (let i = 0; i < 4; i = i + 1) {
    const ly = -size * 0.24 + i * size * 0.16;
    pen.beginPath();
    pen.moveTo(-size * 0.18, ly);
    pen.lineTo(size * 0.18, ly);
    pen.stroke();
  }
  pen.strokeStyle = "#d9a441";
  pen.lineWidth = 2;
  pen.beginPath();
  pen.moveTo(0, -size * 0.44);
  pen.lineTo(0, size * 0.44);
  pen.stroke();
  pen.restore();
  return size;
}

function tanjungIconDraw(pen, item, x, y, size) {
  const painters = {
    brasskey: tanjungIconKey,
    oilflask: tanjungIconFlask,
    wick: function (p, px, py, s) { tanjungIconWick(p, px, py, s, false); return s; },
    oiledwick: function (p, px, py, s) { tanjungIconWick(p, px, py, s, true); return s; },
    journal: tanjungIconJournal,
  };
  const painter = painters[item.id];
  const known = painter !== undefined;
  if (known) {
    painter(pen, x, y, size);
  }
  return known;
}
