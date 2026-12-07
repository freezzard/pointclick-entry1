// Lanterns of Tanjung Senja — story state.
//
// One plain object holds everything the tale remembers: which scene
// Kirana stands in, what she carries, what she has learned, and
// which puzzle steps are done. Nothing here touches the canvas.
// Scenes read flags through the small ask functions below so a
// hotspot can decide what it does from the story alone.
//
// The chain, in order:
//   1 talk to Pak Darma on the pier (he remembers the dark lantern)
//   2 lift the brass key from under the doormat
//   3 take the oil flask from the fish crate
//   4 unlock the library door and step inside
//   5 read the keeper journal on the desk (tide rhyme: 3 - 1 - 4)
//   6 take the wick from the drawer, oil it with the flask
//   7 climb to the lantern room and set the three tide dials
//   8 light the Great Lantern with the oiled wick: dawn, fleet, end.
//
// The story never jumps a step on its own. Each deed marks the
// step it completes, and the hint and objective lines follow the
// lowest step still undone, so the player always knows the next
// honest move without being handed the answer.

function freshTanjungStory() {
  const story = {
    scene: "pier",
    stepsDone: 0,
    spokenDarma: false,
    darmaWarned: false,
    keyTaken: false,
    flaskTaken: false,
    doorOpen: false,
    journalRead: false,
    wickTaken: false,
    wickOiled: false,
    dials: [0, 0, 0],
    dialsSolved: false,
    lanternLit: false,
    finished: false,
    hintCount: 0,
    startedAt: 0,
    movesMade: 0,
  };
  return story;
}

function tideCodeNumbers() {
  const code = [3, 1, 4];
  return code;
}

function dialsMatchCode(story) {
  const code = tideCodeNumbers();
  const first = story.dials[0] === code[0];
  const second = story.dials[1] === code[1];
  const third = story.dials[2] === code[2];
  const matched = first && second && third;
  return matched;
}

function storyStepLabel(story) {
  const labels = [
    "Talk to Pak Darma, the fisherman mending nets by the pier.",
    "Find the brass key. Darma swears it sleeps under the doormat.",
    "Take the oil flask from the fish crate by the lantern post.",
    "Unlock the library door with the brass key and step inside.",
    "Read the keeper journal on the desk. Mind the tide rhyme.",
    "Take a wick from the drawer and oil it with the flask.",
    "Climb to the lantern room and set the three tide dials.",
    "Light the Great Lantern with the oiled wick before dawn.",
    "The fleet is coming home. The light is lit. The tale is done.",
  ];
  const index = story.stepsDone;
  const capped = index > 8 ? 8 : index;
  const label = labels[capped];
  return label;
}

function storyHintText(story) {
  const hints = [
    "Pak Darma mends his nets near the pier steps. Ask him about the dark lantern.",
    "Darma said the key sleeps under the doormat by the library door.",
    "The fish crate by the lantern post holds an oil flask. Take it.",
    "The brass key fits the library door. Use the key on the door.",
    "The keeper journal waits on the desk inside. Read every line.",
    "A wick sleeps in the desk drawer. Oil it with the flask you carry.",
    "Climb the stair. Turn each tide dial until it reads 3, then 1, then 4.",
    "Touch the oiled wick to the Great Lantern and watch the dark lift.",
    "Nothing left to do but watch the boats come home.",
  ];
  const index = story.stepsDone;
  const capped = index > 8 ? 8 : index;
  const hint = hints[capped];
  return hint;
}

function storyAdvance(story) {
  const next = story.stepsDone + 1;
  const capped = next > 8 ? 8 : next;
  story.stepsDone = capped;
  story.movesMade = story.movesMade + 1;
  return story.stepsDone;
}

function storyCanLight(story) {
  const ready = story.wickOiled && story.dialsSolved;
  return ready;
}

function storyTitleLine(story) {
  const line = story.finished
    ? "The Great Lantern burns again over Tanjung Senja."
    : "Relight the Great Lantern before the fleet comes home.";
  return line;
}

function storySceneName(scene) {
  const names = {
    pier: "The Pier at Dusk",
    library: "The Lantern Library",
    lanternroom: "The Lantern Room",
  };
  const named = names[scene];
  const fallback = "Tanjung Senja";
  const picked = named === undefined ? fallback : named;
  return picked;
}

function storySceneOrder(scene) {
  const order = { pier: 1, library: 2, lanternroom: 3 };
  const found = order[scene];
  const picked = found === undefined ? 0 : found;
  return picked;
}

function storyIsScene(story, scene) {
  const match = story.scene === scene;
  return match;
}

function storySetScene(story, scene) {
  story.scene = scene;
  return story.scene;
}

function storyMarkFinished(story) {
  story.finished = true;
  story.stepsDone = 8;
  return story.finished;
}

function storyResetForShot(story, shot) {
  const presets = {
    1: { scene: "pier", stepsDone: 1, spokenDarma: true },
    2: { scene: "library", stepsDone: 5, journalRead: true },
    3: { scene: "library", stepsDone: 4, doorOpen: true },
    4: { scene: "lanternroom", stepsDone: 7, dialsSolved: true },
  };
  const preset = presets[shot];
  const found = preset !== undefined;
  if (found) {
    const keys = Object.keys(preset);
    for (let i = 0; i < keys.length; i = i + 1) {
      const key = keys[i];
      story[key] = preset[key];
    }
  }
  return story.scene;
}
