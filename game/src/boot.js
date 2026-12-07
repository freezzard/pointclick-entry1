// Lanterns of Tanjung Senja — boot and render loop.
//
// The world is one object: story, satchel, dialogue, sound, the
// heroine's place, the baked backdrops, and the pointer. The loop
// paints one frame per animation tick: backdrop, living figures,
// hotspot glow, dial numbers, dialogue box, inventory strip, top
// bar, and the ending wash when the tale is done.
//
// A ?shot=1..4 address opens a fixed story moment with a frozen
// clock, so a still picture can be taken of the same code the
// player plays. The game sets window.__shotReady once the moment
// has painted, which is the signal the screenshot tool waits for.
// Each shot places the heroine clear of the thing the shot is
// about: the fisherman sits high on the pier edge, the journal
// paper never wears her head as a hat, and the middle tide dial
// never hides behind her.

function freshTanjungWorld() {
  const world = {
    story: freshTanjungStory(),
    pack: freshTanjungPack(),
    dialogue: freshTanjungDialogue(),
    sound: freshTanjungSound(),
    pointer: freshTanjungPointer(),
    hero: { x: 1010, feetY: 560, facing: -1 },
    backdrops: {},
    canvas: null,
    pen: null,
    choiceHover: -1,
    shotMode: 0,
    frozenClock: 0,
    started: false,
  };
  return world;
}

function tanjungWorldRestart(world) {
  const story = freshTanjungStory();
  const pack = freshTanjungPack();
  const dialogue = freshTanjungDialogue();
  world.story = story;
  world.pack = pack;
  world.dialogue = dialogue;
  world.hero = { x: 1010, feetY: 560, facing: -1 };
  world.pointer.activeIndex = -1;
  world.pointer.hoverSpot = null;
  world.choiceHover = -1;
  return world.story.scene;
}

function tanjungBakeWorld(world) {
  const baked = {
    pier: tanjungBakePier(),
    library: tanjungBakeLibrary(),
    lanternroom: tanjungBakeLanternRoom(),
  };
  world.backdrops = baked;
  return Object.keys(baked).length;
}

function tanjungShotNumber() {
  const query = new URLSearchParams(window.location.search);
  const raw = query.get("shot");
  const parsed = raw === null ? 0 : Number(raw);
  const valid = parsed >= 1 && parsed <= 4;
  const picked = valid ? parsed : 0;
  return picked;
}

function tanjungApplyShot(world, shot) {
  world.shotMode = shot;
  world.frozenClock = 1200;
  const story = world.story;
  const pack = world.pack;
  storyResetForShot(story, shot);
  const first = shot === 1;
  if (first) {
    tanjungPackAdd(pack, "brasskey");
    tanjungPackAdd(pack, "oilflask");
    pack.selected = 0;
    world.hero = { x: 1010, feetY: 560, facing: -1 };
    const lines = tanjungDarmaLines(story);
    const choices = tanjungDarmaChoices(story);
    tanjungDialogueOpen(world.dialogue, "Pak Darma", "darma", lines, choices, null, null);
  }
  const second = shot === 2;
  if (second) {
    tanjungPackAdd(pack, "oilflask");
    tanjungPackAdd(pack, "wick");
    pack.selected = 1;
    world.hero = { x: 560, feetY: 560, facing: 1 };
    const lines = tanjungJournalLines();
    tanjungDialogueOpen(world.dialogue, "Keeper Journal", "journal", lines, [
      { id: "tides", label: "Count the tides again" },
      { id: "close", label: "I know the numbers now" },
    ], null, null);
  }
  const third = shot === 3;
  if (third) {
    tanjungPackAdd(pack, "oilflask");
    tanjungPackAdd(pack, "journal");
    world.hero = { x: 590, feetY: 560, facing: 1 };
  }
  const fourth = shot === 4;
  if (fourth) {
    tanjungPackAdd(pack, "oiledwick");
    pack.selected = 0;
    story.dials = [3, 1, 4];
    story.dialsSolved = true;
    world.hero = { x: 560, feetY: 560, facing: 1 };
  }
  return world.shotMode;
}

function tanjungPaintFrame(world, clock) {
  const pen = world.pen;
  const story = world.story;
  const backdrop = world.backdrops[story.scene];
  const painted = backdrop !== undefined;
  if (painted) {
    pen.drawImage(backdrop, 0, 0, 1280, 640);
  }
  pen.fillStyle = "#0b1220";
  pen.fillRect(0, 600, 1280, 40);
  const spots = tanjungSceneHotspots(world);
  const active = tanjungActiveSpot(world);
  for (let i = 0; i < spots.length; i = i + 1) {
    const spot = spots[i];
    const isActive = active !== null && active.id === spot.id;
    const isHovered = world.pointer.hoverSpot !== null && world.pointer.hoverSpot.id === spot.id;
    tanjungDrawHotspotGlow(pen, spot, isActive, isHovered, clock);
  }
  const pierScene = story.scene === "pier";
  if (pierScene) {
    tanjungDrawDarma(pen, 300, 480);
  }
  const lit = story.lanternLit;
  tanjungDrawKirana(pen, world.hero.x, world.hero.feetY, world.hero.facing, lit);
  tanjungDrawDialNumbers(pen, world);
  tanjungDrawDialogueBox(pen, world, clock);
  tanjungDrawInventoryStrip(pen, world);
  tanjungDrawTopBar(pen, world);
  tanjungDrawEnding(pen, world, clock);
  return spots.length;
}

function tanjungStartLoop(world) {
  const tick = function (now) {
    const clock = world.shotMode > 0 ? world.frozenClock : now;
    tanjungPaintFrame(world, clock);
    const frozen = world.shotMode > 0;
    if (frozen === false) {
      window.requestAnimationFrame(tick);
    }
  };
  window.requestAnimationFrame(tick);
  return true;
}

function tanjungBootGame() {
  const canvas = document.getElementById("tanjungStage");
  const supported = canvas !== null && canvas.getContext !== undefined;
  if (supported === false) {
    const fallback = document.getElementById("tanjungFallback");
    const shown = fallback !== null;
    if (shown) {
      fallback.style.display = "block";
    }
    const empty = null;
    return empty;
  }
  const world = freshTanjungWorld();
  world.canvas = canvas;
  world.pen = canvas.getContext("2d");
  tanjungBakeWorld(world);
  const shot = tanjungShotNumber();
  const shotOn = shot > 0;
  if (shotOn) {
    tanjungApplyShot(world, shot);
  }
  canvas.addEventListener("mousemove", function (event) {
    tanjungPointerMove(world, canvas, event.clientX, event.clientY);
  });
  canvas.addEventListener("click", function (event) {
    tanjungSoundEnsure(world.sound);
    tanjungSoundSea(world.sound);
    tanjungPointerClick(world, canvas, event.clientX, event.clientY);
  });
  document.addEventListener("keydown", function (event) {
    const tabbed = event.key === "Tab";
    if (tabbed) {
      event.preventDefault();
    }
    tanjungSoundEnsure(world.sound);
    tanjungKeyPress(world, event.key);
  });
  tanjungStartLoop(world);
  const ready = shotOn;
  if (ready) {
    window.setTimeout(function () {
      window.__shotReady = true;
    }, 400);
  }
  world.started = true;
  return world;
}

const tanjungWorld = tanjungBootGame();
window.__tanjungWorld = tanjungWorld;
