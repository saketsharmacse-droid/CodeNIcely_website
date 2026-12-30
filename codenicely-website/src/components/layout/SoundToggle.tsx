"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { onSoundChange, pluckSound, setSound, soundOn } from "@/lib/wire/sound";

/**
 * The sound of the site, the wires and each page's own surroundings: off by default, remembered on this device. Turning
 * it on plays one soft pluck, so the visitor hears what they switched on.
 */
export function SoundToggle({ className }: { className?: string }) {
  const on = useSyncExternalStore(onSoundChange, soundOn, () => false);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      aria-label={on ? "Turn the sound off" : "Turn the sound on"}
      title={on ? "Sound on" : "Sound off"}
      onClick={() => {
        setSound(!on);
        if (!on) pluckSound(196, 0.7);
      }}
    >
      {on ? <Volume2 size={20} strokeWidth={1.5} aria-hidden /> : <VolumeX size={20} strokeWidth={1.5} aria-hidden />}
    </button>
  );
}
