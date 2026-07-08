import { useAmbientSound } from '@/hooks/useAmbientSound';
import type { AmbientSoundType } from '@/types';

const SOUNDS: { key: AmbientSoundType; label: string; icon: string }[] = [
  { key: 'rain', label: '雨声', icon: '🌧️' },
  { key: 'ocean', label: '海浪', icon: '🌊' },
  { key: 'forest', label: '森林', icon: '🌲' },
  { key: 'cafe', label: '咖啡馆', icon: '☕' },
  { key: 'white', label: '白噪音', icon: '📡' },
];

export default function AmbientSoundPanel() {
  const { activeSound, soundVolume, play, stop, setVolume } = useAmbientSound();

  return (
    <div className="glass-card p-5 flex flex-col gap-4 h-full">
      <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider">环境音</h3>

      <div className="flex flex-col gap-2">
        {SOUNDS.map((s) => (
          <button
            key={s.key}
            onClick={() => (activeSound === s.key ? stop() : play(s.key))}
            className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 ${
              activeSound === s.key
                ? 'bg-white/20 text-white'
                : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="text-xl">{s.icon}</span>
            <span className="text-sm font-medium">{s.label}</span>
            {activeSound === s.key && (
              <span className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse-soft" />
            )}
          </button>
        ))}
      </div>

      {/* Volume Slider */}
      <div className="mt-auto">
        <label className="text-xs text-white/50 mb-1 block">音量</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={soundVolume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full accent-white/60"
        />
      </div>
    </div>
  );
}
