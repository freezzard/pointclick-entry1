// Lanterns of Tanjung Senja — dialogue.
//
// Conversations are small trees: a speaker, a portrait kind, lines,
// and up to three choices. Pak Darma remembers what Kirana has
// done, so his lines change once the lantern is lit or the key is
// found. The keeper journal is a readable page, not a person, and
// it carries the tide rhyme the dials need.
//
// The dialogue box never covers the heroine or the hotspots: it
// sits low, its portrait small at the left, its choices stacked to
// the right of the words. Choice labels stay short on purpose: a
// long label spills past the box edge when the panel shrinks, and
// a spilled label reads as a mistake, not a choice.

function freshTanjungDialogue() {
  const dialogue = {
    open: false,
    speaker: "",
    portrait: "kirana",
    lines: [],
    lineIndex: 0,
    choices: [],
    onPick: null,
    onClose: null,
  };
  return dialogue;
}

function tanjungDialogueOpen(dialogue, speaker, portrait, lines, choices, onPick, onClose) {
  dialogue.open = true;
  dialogue.speaker = speaker;
  dialogue.portrait = portrait;
  dialogue.lines = lines;
  dialogue.lineIndex = 0;
  dialogue.choices = choices || [];
  dialogue.onPick = onPick || null;
  dialogue.onClose = onClose || null;
  return dialogue.open;
}

function tanjungDialogueLine(dialogue) {
  const index = dialogue.lineIndex;
  const capped = index >= dialogue.lines.length ? dialogue.lines.length - 1 : index;
  const line = dialogue.lines[capped];
  return line;
}

function tanjungDialogueAdvance(dialogue) {
  const last = dialogue.lineIndex >= dialogue.lines.length - 1;
  const advanced = last === false;
  if (advanced) {
    dialogue.lineIndex = dialogue.lineIndex + 1;
  }
  return advanced;
}

function tanjungDialogueClose(dialogue) {
  dialogue.open = false;
  dialogue.lines = [];
  dialogue.choices = [];
  const closer = dialogue.onClose;
  dialogue.onClose = null;
  const hasCloser = closer !== null;
  if (hasCloser) {
    closer();
  }
  return dialogue.open;
}

function tanjungDialoguePick(dialogue, index) {
  const choice = dialogue.choices[index];
  const known = choice !== undefined;
  const handler = dialogue.onPick;
  const hasHandler = handler !== null;
  if (known && hasHandler) {
    handler(index, choice);
  }
  return known;
}

function tanjungDarmaLines(story) {
  const firstMeeting = story.spokenDarma === false;
  const lit = story.lanternLit;
  const first = [
    "Kirana. The Great Lantern is dark, and my boats are out there in it.",
    "The fleet comes home at dawn. No light, no harbour. You know what that means.",
    "The brass key sleeps under the doormat, same as always. The old keeper never trusted pockets.",
  ];
  const again = [
    "The key is under the doormat, Kirana. Lift it and open the library.",
    "The oil flask waits in the fish crate. The journal inside knows the tide numbers.",
  ];
  const litLines = [
    "Look at her burn, Kirana. Look at her burn.",
    "The boats will see that light from three miles out. You did it, keeper.",
  ];
  const picked = lit ? litLines : (firstMeeting ? first : again);
  return picked;
}

function tanjungDarmaChoices(story) {
  const lit = story.lanternLit;
  const plain = [
    { id: "key", label: "The brass key?" },
    { id: "lantern", label: "The dark lantern?" },
    { id: "leave", label: "I will light it." },
  ];
  const litChoices = [
    { id: "fleet", label: "Will the fleet see it?" },
    { id: "leave", label: "Keep watching the sea." },
  ];
  const picked = lit ? litChoices : plain;
  return picked;
}

function tanjungDarmaAnswer(story, choiceId) {
  const answers = {
    key: "Under the doormat by the library door. The old keeper hid it there forty years and never once lost it.",
    lantern: "The wick drowned in the storm and the tide dials slipped. The journal on the desk knows the numbers. Read it.",
    leave: "Then go, keeper. Dawn does not wait for anyone.",
    fleet: "Three miles out, child. They will follow that gold straight home.",
  };
  const answer = answers[choiceId];
  const fallback = "The sea keeps its own counsel, Kirana.";
  const picked = answer === undefined ? fallback : answer;
  return picked;
}

function tanjungJournalLines() {
  const lines = [
    "Keeper's journal, last page, in a careful hand:",
    "Three tides carry the fleet home. Count them as the sea counts.",
    "First tide, three boats. Second tide, one bell. Third tide, four lanterns.",
    "Set the dials 3, then 1, then 4, and the Great Lantern will remember its fire.",
  ];
  return lines;
}

function tanjungNoticeLines() {
  const lines = [
    "Harbour notice, nailed crooked, salt-eaten at the edges:",
    "FLEET RETURNS AT DAWN. GREAT LANTERN MUST BURN.",
    "Keeper on duty: Kirana. Do not feed the gulls. They know.",
  ];
  return lines;
}

function tanjungHintLines(story) {
  const hint = storyHintText(story);
  const lines = ["A small voice, patient as tide:", hint];
  return lines;
}

function tanjungEndingLines(story) {
  const moves = story.movesMade;
  const lines = [
    "The Great Lantern wakes. Gold spills over the water, and the dark lifts off the bay.",
    "Out past the breakwater, the first fishing boat turns toward the light. Then another. Then all of them.",
    "Kirana stands on the pier as dawn breaks over Tanjung Senja, keeper of the light, keeper of the way home.",
    "The tale is done in " + moves + " moves. The fleet is home.",
  ];
  return lines;
}

function tanjungPortraitKind(portrait) {
  const kinds = {
    kirana: { skin: "#e8b98a", hair: "#2b1a12", cloth: "#b4552d", accent: "#e8bc5a" },
    darma: { skin: "#c98f5f", hair: "#d8d2c4", cloth: "#2e5d4f", accent: "#7fb3a3" },
    journal: { skin: "#f3e6c8", hair: "#7a4a2b", cloth: "#7a4a2b", accent: "#d9a441" },
  };
  const found = kinds[portrait];
  const fallback = kinds.kirana;
  const picked = found === undefined ? fallback : found;
  return picked;
}
