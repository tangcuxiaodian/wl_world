import { useTimer } from '@/hooks/useTimer';
import { useStudyStore } from '@/stores/useStudyStore';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const PRESETS = [25, 45, 50, 90];

export default function PomodoroTimer() {
  const { timerStatus, remainingSeconds, totalSeconds, progress, duration, start, pause, resume, reset } = useTimer();
  const { presetDuration, goal, setPreset, setGoal, customDuration, setCustomDuration } = useStudyStore();

  const circumference = 2 * Math.PI * 120; // radius 120
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Duration Presets */}
      <div className="flex gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setPreset(p)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              presetDuration === p && !customDuration
                ? 'bg-white/25 text-white'
                : 'bg-white/10 text-white/60 hover:bg-white/15 hover:text-white'
            }`}
          >
            {p}min
          </button>
        ))}
        <input
          type="number"
          min="1"
          max="180"
          placeholder="自定义"
          value={customDuration || ''}
          onChange={(e) => {
            const v = parseInt(e.target.value);
            if (v > 0 && v <= 180) setCustomDuration(v);
            else if (e.target.value === '') {
              // Reset custom duration
              setCustomDuration(0);
            }
          }}
          className="w-16 px-2 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm text-center placeholder-white/30 outline-none focus:border-white/40"
        />
      </div>

      {/* Circular Timer */}
      <div className="relative flex items-center justify-center">
        <svg width="280" height="280" className="-rotate-90">
          {/* Background circle */}
          <circle
            cx="140" cy="140" r="120"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="140" cy="140" r="120"
            fill="none"
            stroke={timerStatus === 'finished' ? '#4ade80' : 'rgba(255,255,255,0.6)'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute text-center">
          <span className="text-5xl font-bold text-white tabular-nums tracking-wide">
            {formatTime(remainingSeconds)}
          </span>
          {timerStatus === 'idle' && (
            <p className="text-white/40 text-sm mt-2">准备开始</p>
          )}
          {timerStatus === 'finished' && (
            <p className="text-green-400 text-sm mt-2">🎉 专注完成!</p>
          )}
        </div>
      </div>

      {/* Goal Input */}
      {timerStatus === 'idle' && (
        <input
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="今日最重要的事..."
          className="glass-input w-64 text-center"
        />
      )}

      {/* Controls */}
      <div className="flex gap-3">
        {timerStatus === 'idle' && (
          <button onClick={start} className="glass-btn px-8 py-3 text-lg">
            ▶ 开始专注
          </button>
        )}
        {timerStatus === 'running' && (
          <button onClick={pause} className="glass-btn px-8 py-3 text-lg">
            ⏸ 暂停
          </button>
        )}
        {timerStatus === 'paused' && (
          <>
            <button onClick={resume} className="glass-btn px-8 py-3 text-lg">
              ▶ 继续
            </button>
            <button onClick={reset} className="glass-btn px-6 py-3 text-lg bg-white/5">
              重置
            </button>
          </>
        )}
        {timerStatus === 'finished' && (
          <button onClick={reset} className="glass-btn px-8 py-3 text-lg">
            再来一组
          </button>
        )}
      </div>
    </div>
  );
}
