import { useEffect, useRef, useCallback } from 'react';
import { Howl } from 'howler';
import { useStudyStore } from '@/stores/useStudyStore';
import type { AmbientSoundType } from '@/types';

// Sound URLs - using generated oscillator tones as fallback placeholders
// In production, replace with actual audio file URLs
const SOUND_URLS: Record<AmbientSoundType, string> = {
  rain: 'https://assets.mixkit.co/active_storage/sfx/2516/2516.wav',
  ocean: 'https://assets.mixkit.co/active_storage/sfx/2517/2517.wav',
  forest: 'https://assets.mixkit.co/active_storage/sfx/2518/2518.wav',
  cafe: 'https://assets.mixkit.co/active_storage/sfx/2519/2519.wav',
  white: 'https://assets.mixkit.co/active_storage/sfx/2520/2520.wav',
};

export function useAmbientSound() {
  const { activeSound, soundVolume, setActiveSound, setSoundVolume } = useStudyStore();
  const howlRef = useRef<Howl | null>(null);

  const play = useCallback(
    (sound: AmbientSoundType) => {
      // Stop current
      if (howlRef.current) {
        howlRef.current.stop();
        howlRef.current.unload();
      }

      const howl = new Howl({
        src: [SOUND_URLS[sound]],
        loop: true,
        volume: soundVolume,
        html5: true,
        onloaderror: () => {
          // Silently handle load errors (audio may not be available in all environments)
          console.warn(`Failed to load audio: ${sound}`);
        },
      });

      howl.play();
      howlRef.current = howl;
      setActiveSound(sound);
    },
    [soundVolume, setActiveSound]
  );

  const stop = useCallback(() => {
    if (howlRef.current) {
      howlRef.current.stop();
      howlRef.current.unload();
      howlRef.current = null;
    }
    setActiveSound(null);
  }, [setActiveSound]);

  const setVolume = useCallback(
    (vol: number) => {
      setSoundVolume(vol);
      if (howlRef.current) {
        howlRef.current.volume(vol);
      }
    },
    [setSoundVolume]
  );

  // Update volume on existing sound when slider changes
  useEffect(() => {
    if (howlRef.current) {
      howlRef.current.volume(soundVolume);
    }
  }, [soundVolume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (howlRef.current) {
        howlRef.current.stop();
        howlRef.current.unload();
      }
    };
  }, []);

  return { activeSound, soundVolume, play, stop, setVolume };
}
