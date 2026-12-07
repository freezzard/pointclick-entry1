// Lanterns of Tanjung Senja — procedural sound.
//
// No audio files ship with the game. Every sound is built at run
// time from the Web Audio graph: short oscillator blips for clicks
// and pickups, a filtered noise loop for the sea, and a low hum for
// a lit lantern. Sound starts only after a first gesture, which is
// what browsers ask for, and the M key hushes it again.
//
// The sea loop breathes through a slow oscillator on its gain, so
// the room never sits silent while Kirana thinks. Every voice is
// quiet on purpose: a point and click game should murmur, never
// shout.

function freshTanjungSound() {
  const sound = {
    context: null,
    master: null,
    muted: false,
    ambientOn: false,
    waveNode: null,
    humNode: null,
  };
  return sound;
}

function tanjungSoundEnsure(sound) {
  const ready = sound.context !== null;
  if (ready) {
    return sound.context;
  }
  const AudioKind = window.AudioContext || window.webkitAudioContext;
  const supported = AudioKind !== undefined;
  const missing = supported === false;
  if (missing) {
    const empty = null;
    return empty;
  }
  const context = new AudioKind();
  const master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  sound.context = context;
  sound.master = master;
  return context;
}

function tanjungSoundBlip(sound, freq, dur, kind, vol) {
  const context = tanjungSoundEnsure(sound);
  const blocked = context === null || sound.muted;
  if (blocked) {
    return false;
  }
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = kind;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + dur);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start();
  osc.stop(context.currentTime + dur + 0.02);
  return true;
}

function tanjungSoundClick(sound) {
  const played = tanjungSoundBlip(sound, 660, 0.09, "sine", 0.22);
  return played;
}

function tanjungSoundPickup(sound) {
  const first = tanjungSoundBlip(sound, 523, 0.12, "triangle", 0.26);
  const context = sound.context;
  const audible = context !== null && sound.muted === false;
  if (audible) {
    window.setTimeout(function () {
      tanjungSoundBlip(sound, 784, 0.18, "triangle", 0.24);
    }, 90);
  }
  return first;
}

function tanjungSoundUnlock(sound) {
  const first = tanjungSoundBlip(sound, 392, 0.14, "square", 0.12);
  const context = sound.context;
  const audible = context !== null && sound.muted === false;
  if (audible) {
    window.setTimeout(function () {
      tanjungSoundBlip(sound, 587, 0.2, "square", 0.1);
    }, 120);
  }
  return first;
}

function tanjungSoundChime(sound) {
  const notes = [523, 659, 784, 1047];
  let played = false;
  for (let i = 0; i < notes.length; i = i + 1) {
    const delay = i * 130;
    const note = notes[i];
    window.setTimeout(function () {
      tanjungSoundBlip(sound, note, 0.34, "sine", 0.2);
    }, delay);
    played = true;
  }
  return played;
}

function tanjungSoundStep(sound) {
  const played = tanjungSoundBlip(sound, 180, 0.06, "sine", 0.1);
  return played;
}

function tanjungSoundSea(sound) {
  const context = tanjungSoundEnsure(sound);
  const blocked = context === null || sound.ambientOn || sound.muted;
  if (blocked) {
    return false;
  }
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i = i + 1) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 320;
  const gain = context.createGain();
  gain.gain.value = 0.05;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(sound.master);
  source.start();
  sound.waveNode = source;
  sound.ambientOn = true;
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
  return true;
}

function tanjungSoundHum(sound) {
  const context = tanjungSoundEnsure(sound);
  const blocked = context === null || sound.humNode !== null;
  if (blocked) {
    return false;
  }
  const osc = context.createOscillator();
  osc.type = "sine";
  osc.frequency.value = 110;
  const gain = context.createGain();
  gain.gain.value = 0.04;
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start();
  sound.humNode = osc;
  return true;
}

function tanjungSoundToggleMute(sound) {
  sound.muted = sound.muted === false;
  const context = sound.context;
  const live = context !== null && sound.master !== null;
  if (live) {
    const level = sound.muted ? 0 : 0.5;
    sound.master.gain.value = level;
  }
  return sound.muted;
}
