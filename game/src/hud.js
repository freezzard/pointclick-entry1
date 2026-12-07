// Lanterns of Tanjung Senja — HUD: glow, dialogue box, strip, top bar.
//
// The HUD is painted on the canvas, not the DOM, so a screenshot
// holds the whole game in one frame. Three layers sit above the
// scene: the hotspot glow with its verb tooltip, the dialogue box
// with its small portrait, and the inventory strip with its painted
// icons. A slim top bar carries the title and the current errand.
//
// The dialogue box sits low and left, clear of the heroine, who
// stands to the right, and clear of the hotspots, which live above
// the box line. Choices stack at the right of the words. Slot names
// sit under their slots, inside the strip, never clipped by its
// lower edge: a name the frame cuts reads as a mistake.
//
// The ending wash lays its last line low on the floor, clear of
// the tide dials and the heroine, so the count of moves reads
// clean against the dark planks instead of crossing a dial.

function tanjungDrawHotspotGlow(pen, spot, active, hovered, clock) {
  const shown = active || hovered;
  if (shown === false) {
    return false;
  }
  const pulse = 0.55 + 0.35 * Math.sin(clock * 0.004);
  const cx = spot.x + spot.w / 2;
  const cy = spot.y + spot.h / 2;
  pen.save();
  pen.strokeStyle = active ? "rgba(232,188,90," + pulse + ")" : "rgba(255,220,150," + (pulse * 0.7) + ")";
  pen.lineWidth = active ? 4 : 2.5;
  pen.setLineDash([10, 6]);
  pen.lineDashOffset = -clock * 0.02;
  tanjungRoundRect(pen, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  pen.stroke();
  pen.setLineDash([]);
  const label = spot.verb + ": " + spot.label;
  pen.font = "bold 16px Georgia, serif";
  const tw = pen.measureText(label).width;
  const bx = cx - tw / 2 - 12;
  const by = spot.y - 34;
  pen.fillStyle = "rgba(10,14,22,0.92)";
  tanjungRoundRect(pen, bx, by, tw + 24, 26, 8);
  pen.fill();
  pen.strokeStyle = "#e8bc5a";
  pen.lineWidth = 1.5;
  tanjungRoundRect(pen, bx, by, tw + 24, 26, 8);
  pen.stroke();
  pen.fillStyle = "#f3e6c8";
  pen.fillText(label, bx + 12, by + 18);
  pen.restore();
  return true;
}

function tanjungDrawPortrait(pen, x, y, radius, portrait) {
  const kind = tanjungPortraitKind(portrait);
  pen.save();
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fillStyle = "#0b1220";
  pen.fill();
  pen.lineWidth = 3;
  pen.strokeStyle = "#e8bc5a";
  pen.stroke();
  pen.beginPath();
  pen.arc(x, y, radius - 3, 0, Math.PI * 2);
  pen.clip();
  pen.fillStyle = kind.cloth;
  pen.fillRect(x - radius, y + 4, radius * 2, radius);
  pen.fillStyle = kind.skin;
  pen.beginPath();
  pen.arc(x, y - 4, radius * 0.52, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = kind.hair;
  pen.beginPath();
  pen.arc(x, y - 12, radius * 0.55, Math.PI, Math.PI * 2);
  pen.fill();
  pen.fillStyle = kind.accent;
  pen.beginPath();
  pen.arc(x + radius * 0.3, y - radius * 0.5, 3, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
  return radius;
}

function tanjungDrawDialogueBox(pen, world, clock) {
  const dialogue = world.dialogue;
  const shown = dialogue.open;
  if (shown === false) {
    return false;
  }
  const boxX = 24;
  const boxY = 470;
  const boxW = 800;
  const boxH = 132;
  pen.save();
  pen.fillStyle = "rgba(10,14,22,0.92)";
  tanjungRoundRect(pen, boxX, boxY, boxW, boxH, 12);
  pen.fill();
  pen.strokeStyle = "#e8bc5a";
  pen.lineWidth = 2;
  tanjungRoundRect(pen, boxX, boxY, boxW, boxH, 12);
  pen.stroke();
  tanjungDrawPortrait(pen, boxX + 56, boxY + 52, 38, dialogue.portrait);
  pen.fillStyle = "#e8bc5a";
  pen.font = "bold 17px Georgia, serif";
  pen.fillText(dialogue.speaker, boxX + 108, boxY + 30);
  pen.fillStyle = "#f3e6c8";
  pen.font = "18px Georgia, serif";
  const line = tanjungDialogueLine(dialogue);
  const wrapped = tanjungWrapLines(pen, line, 460);
  for (let i = 0; i < wrapped.length; i = i + 1) {
    pen.fillText(wrapped[i], boxX + 108, boxY + 58 + i * 24);
  }
  const hasChoices = dialogue.choices.length > 0;
  const moreLines = dialogue.lineIndex < dialogue.lines.length - 1;
  if (hasChoices) {
    pen.font = "bold 14px Georgia, serif";
    for (let i = 0; i < dialogue.choices.length; i = i + 1) {
      const choice = dialogue.choices[i];
      const cy = boxY + 34 + i * 32;
      const picked = world.choiceHover === i;
      pen.fillStyle = picked ? "#e8bc5a" : "#c9b98a";
      pen.fillText((i + 1) + ". " + choice.label, boxX + 580, cy);
    }
  }
  if (hasChoices === false && moreLines) {
    pen.fillStyle = "#c9b98a";
    pen.font = "italic 14px Georgia, serif";
    pen.fillText("click to continue", boxX + boxW - 150, boxY + boxH - 12);
  }
  if (hasChoices === false && moreLines === false) {
    pen.fillStyle = "#c9b98a";
    pen.font = "italic 14px Georgia, serif";
    pen.fillText("click to close", boxX + boxW - 130, boxY + boxH - 12);
  }
  pen.restore();
  return true;
}

function tanjungDrawInventoryStrip(pen, world) {
  const pack = world.pack;
  const stripY = 636;
  pen.save();
  pen.fillStyle = "rgba(8,12,24,0.94)";
  pen.fillRect(0, stripY, 1280, 84);
  pen.fillStyle = "#e8bc5a";
  pen.fillRect(0, stripY, 1280, 2);
  pen.fillStyle = "#f3e6c8";
  pen.font = "bold 15px Georgia, serif";
  pen.fillText("Satchel", 24, stripY + 30);
  pen.font = "14px Georgia, serif";
  pen.fillStyle = "#c9b98a";
  pen.fillText("click a slot to arm it, click again to put it away", 24, stripY + 56);
  const slotSize = 56;
  for (let i = 0; i < pack.capacity; i = i + 1) {
    const sx = 330 + i * 78;
    const sy = stripY + 8;
    const selected = pack.selected === i;
    pen.fillStyle = selected ? "rgba(232,188,90,0.25)" : "rgba(255,255,255,0.06)";
    tanjungRoundRect(pen, sx, sy, slotSize, slotSize, 8);
    pen.fill();
    pen.strokeStyle = selected ? "#e8bc5a" : "#5a6a80";
    pen.lineWidth = selected ? 3 : 1.5;
    tanjungRoundRect(pen, sx, sy, slotSize, slotSize, 8);
    pen.stroke();
    const item = pack.slots[i];
    const filled = item !== undefined;
    if (filled) {
      tanjungIconDraw(pen, item, sx + slotSize / 2, sy + slotSize / 2, 36);
      pen.fillStyle = "#f3e6c8";
      pen.font = "11px Georgia, serif";
      const name = item.name;
      const nw = pen.measureText(name).width;
      pen.fillText(name, sx + slotSize / 2 - nw / 2, sy + slotSize + 13);
    }
    pen.fillStyle = "#c9b98a";
    pen.font = "bold 12px Georgia, serif";
    pen.fillText(String(i + 1), sx + 6, sy + 15);
  }
  const armed = tanjungPackSelectedItem(pack);
  const armedName = armed === null ? "hands empty" : armed.name + " armed";
  pen.fillStyle = "#e8bc5a";
  pen.font = "bold 15px Georgia, serif";
  pen.fillText(armedName, 660, stripY + 30);
  const hint = armed === null ? "" : armed.hint;
  pen.fillStyle = "#c9b98a";
  pen.font = "italic 14px Georgia, serif";
  pen.fillText(hint, 660, stripY + 56);
  pen.fillStyle = "#c9b98a";
  pen.font = "13px Georgia, serif";
  pen.fillText("Tab: hotspots   H: hint   M: sound", 1010, stripY + 30);
  pen.fillText("Click a hotspot to walk there and use it.", 1010, stripY + 56);
  pen.restore();
  return stripY;
}

function tanjungDrawTopBar(pen, world) {
  const story = world.story;
  pen.save();
  pen.fillStyle = "rgba(8,12,24,0.88)";
  pen.fillRect(0, 0, 1280, 42);
  pen.fillStyle = "#e8bc5a";
  pen.font = "bold 18px Georgia, serif";
  pen.fillText("Lanterns of Tanjung Senja", 24, 28);
  pen.fillStyle = "#f3e6c8";
  pen.font = "15px Georgia, serif";
  const sceneName = storySceneName(story.scene);
  pen.fillText(sceneName, 400, 28);
  pen.fillStyle = "#c9b98a";
  pen.font = "italic 14px Georgia, serif";
  const step = storyStepLabel(story);
  const trimmed = step.length > 64 ? step.slice(0, 64) + "..." : step;
  pen.fillText(trimmed, 640, 28);
  pen.restore();
  return 42;
}

function tanjungDrawEnding(pen, world, clock) {
  const story = world.story;
  const done = story.finished;
  if (done === false) {
    return false;
  }
  pen.save();
  const wash = pen.createLinearGradient(0, 0, 0, 640);
  wash.addColorStop(0, "rgba(27,47,82,0.82)");
  wash.addColorStop(0.6, "rgba(180,85,45,0.82)");
  wash.addColorStop(1, "rgba(232,151,74,0.88)");
  pen.fillStyle = wash;
  pen.fillRect(0, 0, 1280, 640);
  tanjungSunGlow(pen, 640, 300, 300, "rgba(255,220,150,0.95)", "rgba(255,170,90,0.5)");
  pen.fillStyle = "#f3e6c8";
  pen.font = "bold 44px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("The Fleet Comes Home", 640, 200);
  pen.font = "italic 22px Georgia, serif";
  pen.fillStyle = "#ffe9c4";
  pen.fillText("The Great Lantern burns again over Tanjung Senja.", 640, 250);
  pen.font = "18px Georgia, serif";
  pen.fillText("Kirana kept the light. Dawn kept its promise.", 640, 290);
  pen.font = "bold 16px Georgia, serif";
  pen.fillStyle = "#e8bc5a";
  pen.fillText("The tale is done in " + story.movesMade + " moves. Click anywhere to play again.", 640, 600);
  pen.textAlign = "left";
  pen.restore();
  return true;
}

function tanjungDrawDialNumbers(pen, world) {
  const story = world.story;
  const shown = story.scene === "lanternroom";
  if (shown === false) {
    return false;
  }
  pen.save();
  pen.fillStyle = "#f3e6c8";
  pen.font = "bold 34px Georgia, serif";
  pen.textAlign = "center";
  for (let i = 0; i < 3; i = i + 1) {
    const dx = 420 + i * 220;
    pen.fillText(String(story.dials[i]), dx, 372);
  }
  pen.textAlign = "left";
  pen.restore();
  return true;
}
