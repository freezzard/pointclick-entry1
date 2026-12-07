// Lanterns of Tanjung Senja — stage: hotspots, deeds and the HUD.
//
// The stage owns the list of what can be touched in each scene and
// what happens when Kirana touches it. A deed is a small function
// that reads the story, moves an item, opens a dialogue, or walks
// to another scene. The stage also paints the frame: backdrop,
// glow, heroine, fisherman, dialogue box, inventory strip, top bar.
//
// Hotspot rectangles are generous on purpose: a point and click
// game is played by looking, and a target you must hunt pixel by
// pixel is a chore, not a puzzle. The fisherman sits high on the
// pier edge, feet at the box line, so the dialogue box never hides
// the person speaking.
//
// Rectangles never swallow one another: the Great Lantern housing
// stops above the tide dials, so the middle dial stays its own
// target, and the first spot in the list wins a shared edge, so a
// click on the doormat reaches the doormat and not the door behind
// it. A hotspot you cannot reach by clicking is a bug, not a
// puzzle, and the playthrough proved the middle dial was one.

function tanjungMarkStep(world, target) {
  const story = world.story;
  const behind = story.stepsDone < target;
  if (behind) {
    story.stepsDone = target;
  }
  return story.stepsDone;
}

function tanjungHeroWalk(world, x, feetY) {
  const from = world.hero.x;
  const facing = x < from ? -1 : 1;
  world.hero.facing = facing;
  world.hero.x = x;
  world.hero.feetY = feetY;
  tanjungSoundStep(world.sound);
  return world.hero.x;
}

function tanjungSay(world, speaker, portrait, lines, choices, onPick, onClose) {
  const opened = tanjungDialogueOpen(world.dialogue, speaker, portrait, lines, choices, onPick, onClose);
  tanjungSoundClick(world.sound);
  return opened;
}

function tanjungPierHotspots(world) {
  const story = world.story;
  const pack = world.pack;
  const list = [
    {
      id: "darma", x: 235, y: 350, w: 130, h: 130, verb: "Talk", label: "Pak Darma",
      deed: function () {
        tanjungHeroWalk(world, 420, 560);
        const lines = tanjungDarmaLines(story);
        const choices = tanjungDarmaChoices(story);
        const had = story.spokenDarma;
        const pick = function (index, choice) {
          const answer = tanjungDarmaAnswer(story, choice.id);
          const follow = [answer];
          const leave = choice.id === "leave";
          const closer = leave ? null : function () { tanjungSay(world, "Pak Darma", "darma", follow, [], null, null); };
          tanjungDialogueClose(world.dialogue);
          const reopen = closer !== null;
          if (reopen) {
            closer();
          }
        };
        tanjungSay(world, "Pak Darma", "darma", lines, choices, pick, null);
        const first = had === false;
        if (first) {
          story.spokenDarma = true;
          tanjungMarkStep(world, 1);
        }
      },
    },
    {
      id: "doormat", x: 872, y: 472, w: 136, h: 40, verb: "Take", label: "Doormat",
      deed: function () {
        tanjungHeroWalk(world, 940, 560);
        const taken = story.keyTaken;
        if (taken) {
          tanjungSay(world, "Kirana", "kirana", ["Only dust and old salt under there now."], [], null, null);
          return;
        }
        story.keyTaken = true;
        tanjungPackAdd(pack, "brasskey");
        tanjungSoundPickup(world.sound);
        tanjungSay(world, "Kirana", "kirana", ["The brass key. Cold, heavy, honest. Darma was right, as always."], [], null, null);
        tanjungMarkStep(world, 2);
      },
    },
    {
      id: "crate", x: 1042, y: 462, w: 146, h: 96, verb: "Take", label: "Fish crate",
      deed: function () {
        tanjungHeroWalk(world, 1115, 560);
        const taken = story.flaskTaken;
        if (taken) {
          tanjungSay(world, "Kirana", "kirana", ["Empty crates and the smell of the morning catch."], [], null, null);
          return;
        }
        story.flaskTaken = true;
        tanjungPackAdd(pack, "oilflask");
        tanjungSoundPickup(world.sound);
        tanjungSay(world, "Kirana", "kirana", ["An oil flask, still half full. Whale oil burns slow and gold."], [], null, null);
        tanjungMarkStep(world, 3);
      },
    },
    {
      id: "door", x: 812, y: 172, w: 186, h: 316, verb: "Use", label: "Library door",
      deed: function () {
        tanjungHeroWalk(world, 905, 560);
        const open = story.doorOpen;
        if (open) {
          storySetScene(story, "library");
          world.hero.x = 640;
          world.hero.feetY = 560;
          tanjungSoundStep(world.sound);
          return;
        }
        const armed = tanjungPackSelectedItem(pack);
        const keyArmed = armed !== null && armed.id === "brasskey";
        if (keyArmed) {
          story.doorOpen = true;
          tanjungPackRemove(pack, "brasskey");
          tanjungSoundUnlock(world.sound);
          tanjungSay(world, "Kirana", "kirana", ["The key turns like it remembers the lock. Inside: lamplight, paper, and the smell of old rain."], [], null, function () {
            storySetScene(story, "library");
            world.hero.x = 640;
            world.hero.feetY = 560;
          });
          tanjungMarkStep(world, 4);
          return;
        }
        tanjungSay(world, "Kirana", "kirana", ["Locked. The old keeper's library keeps its own hours."], [], null, null);
      },
    },
    {
      id: "notice", x: 412, y: 292, w: 126, h: 136, verb: "Read", label: "Harbour notice",
      deed: function () {
        tanjungHeroWalk(world, 475, 560);
        const lines = tanjungNoticeLines();
        tanjungSay(world, "Harbour Notice", "journal", lines, [], null, null);
      },
    },
    {
      id: "greatlantern", x: 44, y: 96, w: 70, h: 260, verb: "Inspect", label: "Great Lantern",
      deed: function () {
        tanjungHeroWalk(world, 130, 560);
        tanjungSay(world, "Kirana", "kirana", ["Dark. The Great Lantern has stood dark since the storm, and the fleet is out there trusting it."], [], null, null);
      },
    },
  ];
  return list;
}

function tanjungLibraryHotspots(world) {
  const story = world.story;
  const pack = world.pack;
  const list = [
    {
      id: "journal", x: 600, y: 350, w: 130, h: 90, verb: "Read", label: "Keeper journal",
      deed: function () {
        tanjungHeroWalk(world, 665, 560);
        const lines = tanjungJournalLines();
        const read = story.journalRead;
        const closer = read ? null : function () {
          story.journalRead = true;
          tanjungPackAdd(pack, "journal");
          tanjungMarkStep(world, 5);
        };
        tanjungSay(world, "Keeper Journal", "journal", lines, [], null, closer);
      },
    },
    {
      id: "drawer", x: 292, y: 412, w: 136, h: 106, verb: "Take", label: "Desk drawer",
      deed: function () {
        tanjungHeroWalk(world, 360, 560);
        const taken = story.wickTaken;
        if (taken) {
          tanjungSay(world, "Kirana", "kirana", ["The drawer holds only string, sealing wax, and one bent nail."], [], null, null);
          return;
        }
        story.wickTaken = true;
        tanjungPackAdd(pack, "wick");
        tanjungSoundPickup(world.sound);
        tanjungSay(world, "Kirana", "kirana", ["A cotton wick, braided tight. Dry as a promise."], [], null, null);
        tanjungMarkStep(world, 6);
      },
    },
    {
      id: "shelves", x: 68, y: 68, w: 224, h: 470, verb: "Inspect", label: "Lantern shelves",
      deed: function () {
        tanjungHeroWalk(world, 190, 560);
        tanjungSay(world, "Kirana", "kirana", ["A hundred little lanterns sleep on these shelves, each one named for a boat that came home."], [], null, null);
      },
    },
    {
      id: "stair", x: 1042, y: 172, w: 166, h: 316, verb: "Climb", label: "Lantern stair",
      deed: function () {
        tanjungHeroWalk(world, 1125, 560);
        storySetScene(story, "lanternroom");
        world.hero.x = 640;
        world.hero.feetY = 560;
        tanjungSoundStep(world.sound);
      },
    },
    {
      id: "window", x: 842, y: 172, w: 166, h: 146, verb: "Inspect", label: "Sea window",
      deed: function () {
        tanjungHeroWalk(world, 925, 560);
        tanjungSay(world, "Kirana", "kirana", ["Through the glass the bay waits, black as ink, for one gold point of light."], [], null, null);
      },
    },
  ];
  return list;
}

function tanjungRoomHotspots(world) {
  const story = world.story;
  const pack = world.pack;
  const list = [];
  for (let i = 0; i < 3; i = i + 1) {
    const index = i;
    const dial = {
      id: "dial" + (index + 1),
      x: 362 + index * 220,
      y: 302,
      w: 116,
      h: 116,
      verb: "Turn",
      label: "Tide dial " + (index + 1),
      deed: function () {
        tanjungHeroWalk(world, 420 + index * 220, 560);
        const next = (story.dials[index] + 1) % 10;
        story.dials[index] = next;
        tanjungSoundClick(world.sound);
        const solved = dialsMatchCode(story);
        const fresh = solved && story.dialsSolved === false;
        if (fresh) {
          story.dialsSolved = true;
          tanjungSoundChime(world.sound);
          tanjungSay(world, "Kirana", "kirana", ["Three, one, four. The dials click home like a lock remembering its key."], [], null, null);
          tanjungMarkStep(world, 7);
        }
      },
    };
    list.push(dial);
  }
  const lantern = {
    id: "greatlantern", x: 552, y: 112, w: 176, h: 180, verb: "Use", label: "Great Lantern",
    deed: function () {
      tanjungHeroWalk(world, 640, 560);
      const armed = tanjungPackSelectedItem(pack);
      const wickArmed = armed !== null && armed.id === "oiledwick";
      const ready = storyCanLight(story);
      const lit = story.lanternLit;
      if (lit) {
        tanjungSay(world, "Kirana", "kirana", ["She burns steady and gold. The whole bay can see her."], [], null, null);
        return;
      }
      if (wickArmed && ready) {
        story.lanternLit = true;
        tanjungPackRemove(pack, "oiledwick");
        tanjungSoundChime(world.sound);
        tanjungSoundHum(world.sound);
        const lines = tanjungEndingLines(story);
        tanjungSay(world, "Kirana", "kirana", lines, [], null, function () {
          storyMarkFinished(story);
        });
        return;
      }
      const needDials = story.dialsSolved === false;
      if (needDials) {
        tanjungSay(world, "Kirana", "kirana", ["The lantern waits for its numbers. The tide dials below must read 3, 1, 4 first."], [], null, null);
        return;
      }
      tanjungSay(world, "Kirana", "kirana", ["The lantern needs a lit wick. Oil the cotton wick first, then bring it here."], [], null, null);
    },
  };
  list.push(lantern);
  const rail = {
    id: "rail", x: 80, y: 420, w: 1120, h: 80, verb: "Inspect", label: "Bay railing",
    deed: function () {
      tanjungHeroWalk(world, 640, 560);
      tanjungSay(world, "Kirana", "kirana", ["From up here the whole bay is a black plate, waiting for one gold point."], [], null, null);
    },
  };
  list.push(rail);
  return list;
}

function tanjungSceneHotspots(world) {
  const scene = world.story.scene;
  const tables = {
    pier: tanjungPierHotspots,
    library: tanjungLibraryHotspots,
    lanternroom: tanjungRoomHotspots,
  };
  const builder = tables[scene];
  const known = builder !== undefined;
  const list = known ? builder(world) : [];
  return list;
}
