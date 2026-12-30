import { Haptics, ImpactStyle } from "@capacitor/haptics";

export type Preferences = { sound: boolean; haptics: boolean };

let audio: AudioContext | undefined;

async function tick() {
  audio ??= new AudioContext();
  if (audio.state !== "running") await audio.resume();
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.frequency.value = 640;
  volume.gain.setValueAtTime(0.04, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.06);
}

// Feedback is optional. A missing or blocked device must never interrupt navigation.
export function feedback({ sound, haptics }: Preferences) {
  if (sound) void tick().catch(() => {});
  if (haptics) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}
