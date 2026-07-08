import { useEffect } from 'react';
import { useStudyStore } from '@/stores/useStudyStore';
import GlassCard from '@/components/ui/GlassCard';

export default function FocusStats() {
  const { todayTotalMinutes, weekTotalMinutes, consecutiveDays, loadStats } = useStudyStore();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="flex flex-row lg:flex-col gap-3 lg:gap-4">
      <GlassCard className="text-center flex-1 lg:flex-none">
        <p className="text-2xl lg:text-3xl font-bold text-white">{todayTotalMinutes}</p>
        <p className="text-[10px] lg:text-xs text-white/50 mt-1">今日专注/分</p>
      </GlassCard>
      <GlassCard className="text-center flex-1 lg:flex-none">
        <p className="text-2xl lg:text-3xl font-bold text-white">{weekTotalMinutes}</p>
        <p className="text-[10px] lg:text-xs text-white/50 mt-1">本周累计/分</p>
      </GlassCard>
      <GlassCard className="text-center flex-1 lg:flex-none">
        <p className="text-2xl lg:text-3xl font-bold text-white">{consecutiveDays}</p>
        <p className="text-[10px] lg:text-xs text-white/50 mt-1">连续专注/天</p>
      </GlassCard>
    </div>
  );
}
