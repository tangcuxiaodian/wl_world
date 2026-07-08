import { useEffect, useState } from 'react';
import { useStudyStore } from '@/stores/useStudyStore';
import { useMemoryStore } from '@/stores/useMemoryStore';
import { useLifeStore } from '@/stores/useLifeStore';
import PageTransition from '@/components/layout/PageTransition';
import GlassCard from '@/components/ui/GlassCard';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend, RadialBarChart, RadialBar,
} from 'recharts';
import type { Mood } from '@/types';

const COLORS: Record<Mood, string> = {
  happy: '#fbbf24',
  calm: '#60a5fa',
  sad: '#a78bfa',
  anxious: '#fb923c',
  neutral: '#9ca3af',
};

const MOOD_LABELS: Record<Mood, string> = {
  happy: '开心', calm: '平静', sad: '难过', anxious: '焦虑', neutral: '一般',
};

export default function DashboardPage() {
  const { weekFocusData, todayTotalMinutes, weekTotalMinutes, consecutiveDays, loadStats } = useStudyStore();
  const { getMoodDistribution } = useMemoryStore();
  const { books, habits, habitLogsToday, sleepLogs, exerciseLogs, loadBooks, loadHabits, loadSleepLogs, loadExerciseLogs } = useLifeStore();

  const [moodData, setMoodData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [habitRate, setHabitRate] = useState(0);
  const [sleepTrend, setSleepTrend] = useState<{ date: string; hours: number }[]>([]);

  useEffect(() => {
    loadStats();
    loadBooks();
    loadHabits();
    loadSleepLogs(7);
    loadExerciseLogs(7);

    getMoodDistribution().then((dist) => {
      setMoodData(dist.map((d) => ({
        name: MOOD_LABELS[d.mood],
        value: d.count,
        color: COLORS[d.mood],
      })));
    });
  }, []);

  useEffect(() => {
    if (habits.length > 0 && habitLogsToday.length >= 0) {
      const total = habits.length;
      const completed = habitLogsToday.filter((l) => l.completed).length;
      setHabitRate(total > 0 ? Math.round((completed / total) * 100) : 0);
    }
  }, [habits, habitLogsToday]);

  useEffect(() => {
    setSleepTrend(sleepLogs.slice(0, 7).reverse().map((l) => ({
      date: l.date.slice(5),
      hours: Math.round((l.duration_minutes / 60) * 10) / 10,
    })));
  }, [sleepLogs]);

  const totalPages = books.reduce((s, b) => s + b.total_pages, 0);
  const readPages = books.reduce((s, b) => s + b.current_page, 0);
  const readingProgress = totalPages > 0 ? Math.round((readPages / totalPages) * 100) : 0;

  const weekExerciseMinutes = exerciseLogs.slice(0, 7).reduce((s, l) => s + l.duration_minutes, 0);

  return (
    <PageTransition>
      <h2 className="text-2xl font-bold text-white mb-6">📊 全局数据看板</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-white">{todayTotalMinutes}</p>
          <p className="text-xs text-white/50 mt-1">今日专注 / 分钟</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-white">{consecutiveDays}</p>
          <p className="text-xs text-white/50 mt-1">连续专注 / 天</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-white">{habitRate}%</p>
          <p className="text-xs text-white/50 mt-1">今日习惯完成率</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-white">{readingProgress}%</p>
          <p className="text-xs text-white/50 mt-1">总阅读进度</p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Focus Trend */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white/70 mb-4">📈 本周专注趋势</h3>
          {weekFocusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weekFocusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12}
                  tickFormatter={(d: string) => d.slice(5)} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }}
                />
                <Line type="monotone" dataKey="minutes" stroke="#818cf8" strokeWidth={2} dot={{ fill: '#818cf8' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">暂无数据</p>
          )}
        </GlassCard>

        {/* Mood Distribution */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white/70 mb-4">🎭 情绪分布</h3>
          {moodData.filter((d) => d.value > 0).length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={moodData.filter((d) => d.value > 0)}
                  cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="value" paddingAngle={4}
                >
                  {moodData.filter((d) => d.value > 0).map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">暂无数据</p>
          )}
        </GlassCard>

        {/* Sleep Trend */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white/70 mb-4">😴 睡眠趋势（近 7 天）</h3>
          {sleepTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sleepTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }}
                />
                <Bar dataKey="hours" fill="#a78bfa" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">暂无数据</p>
          )}
        </GlassCard>

        {/* Habit Completion Ring */}
        <GlassCard>
          <h3 className="text-sm font-semibold text-white/70 mb-4">✅ 习惯完成率</h3>
          {habitRate !== undefined ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadialBarChart
                innerRadius="70%" outerRadius="90%"
                data={[{ name: '完成率', value: habitRate }]}
                startAngle={90} endAngle={-270}
              >
                <RadialBar dataKey="value" fill="#4ade80" cornerRadius={10} background={{ fill: 'rgba(255,255,255,0.1)' }} />
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="24" fontWeight="bold">
                  {habitRate}%
                </text>
              </RadialBarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">暂无数据</p>
          )}
        </GlassCard>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="text-center">
          <p className="text-sm text-white/50">本周专注</p>
          <p className="text-2xl font-bold text-white">{weekTotalMinutes} min</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-sm text-white/50">在读书籍</p>
          <p className="text-2xl font-bold text-white">{books.length} 本</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-sm text-white/50">本周运动</p>
          <p className="text-2xl font-bold text-white">{weekExerciseMinutes} min</p>
        </GlassCard>
      </div>
    </PageTransition>
  );
}
