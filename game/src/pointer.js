// Lanterns of Tanjung Senja — pointer and keys.
//
// The mouse is the main instrument: hover lights a hotspot, a
// click walks Kirana there and works it. The keyboard is the second
// instrument: Tab walks the hotspots in turn, Enter uses the lit
// one, number keys arm the satchel, H asks for a hint, M hushes
// the sound, Esc closes a dialogue.
//
// Canvas coordinates are scaled from the page rectangle, so the
// game plays the same at any window size. The canvas itself is
// fixed at 1280 by 720, the size the screenshots are taken at.
// Clicks land in exactly one zone, in order: ending, dialogue
// choice, dialogue body, satchel slot, hotspot, open water.
//
// Where two hotspots share an edge, the first one listed wins the
// click. The scene builders list the small, precise target before
// the big one behind it, so a click on the middle tide dial turns
// the dial and never wakes the lantern housing behind it.
//
// Every hotspot use counts as one move of the tale, so the ending
// can honestly say how long the road home took. Slot fiddling and
// dialogue clicks are not moves; walking to a thing and working it
// is the unit the count keeps.

function freshTanjungPointer() {
  const pointer = {
    x: -1,
    y: -1,
    hoverSpot: null,
    activeIndex: -1,
  };
  return pointer;
}

function tanjungScalePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = 1280 / rect.width;
  const sy = 720 / rect.height;
  const point = {
    x: (clientX - rect.left) * sx,
    y: (clientY - rect.top) * sy,
  };
  return point;
}

function tanjungPointInRect(point, rect) {
  const insideX = point.x >= rect.x && point.x <= rect.x + rect.w;
  const insideY = point.y >= rect.y && point.y <= rect.y + rect.h;
  const inside = insideX && insideY;
  return inside;
}

function tanjungSpotAt(world, point) {
  const spots = tanjungSceneHotspots(world);
  let found = null;
  for (let i = 0; i < spots.length; i = i + 1) {
    const spot = spots[i];
    const inside = tanjungPointInRect(point, spot);
    const take = inside && found === null;
    if (take) {
      found = spot;
    }
  }
  return found;
}

function tanjungSlotAt(point) {
  const stripY = 636;
  const insideStrip = point.y >= stripY + 8 && point.y <= stripY + 64;
  let index = -1;
  for (let i = 0; i < 4; i = i + 1) {
    const sx = 330 + i * 78;
    const inside = insideStrip && point.x >= sx && point.x <= sx + 56;
    if (inside) {
      index = i;
    }
  }
  return index;
}

function tanjungChoiceAt(world, point) {
  const dialogue = world.dialogue;
  const open = dialogue.open && dialogue.choices.length > 0;
  let index = -1;
  for (let i = 0; i < dialogue.choices.length; i = i + 1) {
    const cy = 470 + 34 + i * 32;
    const inside = open && point.x >= 604 && point.x <= 824 && point.y >= cy - 16 && point.y <= cy + 10;
    if (inside) {
      index = i;
    }
  }
  return index;
}

function tanjungPointerMove(world, canvas, clientX, clientY) {
  const point = tanjungScalePoint(canvas, clientX, clientY);
  world.pointer.x = point.x;
  world.pointer.y = point.y;
  const spot = tanjungSpotAt(world, point);
  world.pointer.hoverSpot = spot;
  const choice = tanjungChoiceAt(world, point);
  world.choiceHover = choice;
  return point;
}

function tanjungPointerUseSpot(world, spot) {
  const deed = spot.deed;
  const known = deed !== undefined;
  if (known) {
    world.story.movesMade = world.story.movesMade + 1;
    deed();
  }
  return known;
}

function tanjungPointerClick(world, canvas, clientX, clientY) {
  const point = tanjungScalePoint(canvas, clientX, clientY);
  const story = world.story;
  const done = story.finished && world.dialogue.open === false;
  if (done) {
    tanjungWorldRestart(world);
    return "restart";
  }
  const dialogue = world.dialogue;
  const choice = tanjungChoiceAt(world, point);
  const pickedChoice = dialogue.open && choice >= 0;
  if (pickedChoice) {
    tanjungDialoguePick(dialogue, choice);
    return "choice";
  }
  const inBox = dialogue.open && point.x >= 24 && point.x <= 824 && point.y >= 470 && point.y <= 602;
  if (inBox) {
    const advanced = tanjungDialogueAdvance(dialogue);
    const atEnd = advanced === false && dialogue.choices.length === 0;
    if (atEnd) {
      tanjungDialogueClose(dialogue);
      return "close";
    }
    return "advance";
  }
  const slot = tanjungSlotAt(point);
  const hitSlot = slot >= 0;
  if (hitSlot) {
    const armed = tanjungPackSelectedItem(world.pack);
    const combining = armed !== null && world.pack.slots[slot] !== undefined && world.pack.slots[slot].id !== armed.id;
    if (combining) {
      const made = tanjungPackTryCombine(world.pack, slot);
      const worked = made.length > 0;
      if (worked) {
        tanjungSoundPickup(world.sound);
        const line = made === "oiledwick"
          ? "The wick drinks the oil and turns to gold. It is ready for the Great Lantern."
          : "Those two belong together now.";
        tanjungSay(world, "Kirana", "kirana", [line], [], null, null);
        const wickStep = story.journalRead;
        if (wickStep) {
          tanjungMarkStep(world, 6);
        }
        story.wickOiled = made === "oiledwick";
      }
      if (worked === false) {
        tanjungSay(world, "Kirana", "kirana", ["Those two do not belong together."], [], null, null);
      }
      return "combine";
    }
    tanjungPackSelect(world.pack, slot);
    tanjungSoundClick(world.sound);
    return "select";
  }
  const spot = tanjungSpotAt(world, point);
  const hitSpot = spot !== null;
  if (hitSpot) {
    world.pointer.activeIndex = tanjungSceneHotspots(world).indexOf(spot);
    tanjungSoundClick(world.sound);
    tanjungPointerUseSpot(world, spot);
    return "spot";
  }
  return "miss";
}

function tanjungCycleSpot(world, direction) {
  const spots = tanjungSceneHotspots(world);
  const count = spots.length;
  const none = count === 0;
  if (none) {
    return -1;
  }
  const current = world.pointer.activeIndex;
  const stepped = current + direction;
  const wrapped = ((stepped % count) + count) % count;
  world.pointer.activeIndex = wrapped;
  const spot = spots[wrapped];
  world.pointer.hoverSpot = spot;
  return wrapped;
}

function tanjungActiveSpot(world) {
  const spots = tanjungSceneHotspots(world);
  const index = world.pointer.activeIndex;
  const valid = index >= 0 && index < spots.length;
  const picked = valid ? spots[index] : null;
  return picked;
}

function tanjungKeyPress(world, key) {
  const story = world.story;
  const lower = key.length === 1 ? key.toLowerCase() : key;
  const tab = key === "Tab";
  if (tab) {
    tanjungCycleSpot(world, 1);
    return "tab";
  }
  const enter = key === "Enter" || key === " ";
  if (enter) {
    const spot = tanjungActiveSpot(world);
    const known = spot !== null;
    if (known) {
      tanjungPointerUseSpot(world, spot);
      return "enter";
    }
    const dialogue = world.dialogue;
    const open = dialogue.open;
    if (open) {
      const advanced = tanjungDialogueAdvance(dialogue);
      const atEnd = advanced === false && dialogue.choices.length === 0;
      if (atEnd) {
        tanjungDialogueClose(dialogue);
        return "close";
      }
      return "advance";
    }
    return "none";
  }
  const digit = lower >= "1" && lower <= "4";
  if (digit) {
    const index = Number(lower) - 1;
    tanjungPackSelect(world.pack, index);
    tanjungSoundClick(world.sound);
    return "slot";
  }
  const hint = lower === "h";
  if (hint) {
    const lines = tanjungHintLines(story);
    tanjungSay(world, "Kirana", "kirana", lines, [], null, null);
    story.hintCount = story.hintCount + 1;
    return "hint";
  }
  const mute = lower === "m";
  if (mute) {
    tanjungSoundToggleMute(world.sound);
    return "mute";
  }
  const escape = key === "Escape";
  if (escape) {
    const open = world.dialogue.open;
    if (open) {
      tanjungDialogueClose(world.dialogue);
      return "escape";
    }
    return "none";
  }
  return "none";
}
