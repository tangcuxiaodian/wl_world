import { useEffect, useState } from 'react';
import { Plus, BookOpen, Trash2 } from 'lucide-react';
import { useLifeStore } from '@/stores/useLifeStore';
import PageTransition from '@/components/layout/PageTransition';
import SubTabs from '@/components/layout/SubTabs';
import GlassCard from '@/components/ui/GlassCard';
import GlassButton from '@/components/ui/GlassButton';
import GlassInput from '@/components/ui/GlassInput';
import GlassModal from '@/components/ui/GlassModal';
import type { Book, Habit } from '@/types';
import { formatDate } from '@/utils/date';

const TABS = [
  { key: 'habits', label: '习惯', icon: '✅' },
  { key: 'reading', label: '阅读', icon: '📚' },
  { key: 'sleep', label: '睡眠', icon: '😴' },
  { key: 'exercise', label: '运动', icon: '🏃' },
];

// ── Habit Tracker ──
function HabitTab() {
  const { habits, habitLogsToday, loadHabits, addHabit, deleteHabit, toggleHabitToday, getStreak } = useLifeStore();
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('✅');
  const [streaks, setStreaks] = useState<Record<string, number>>({});

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  useEffect(() => {
    habits.forEach(async (h) => {
      const s = await getStreak(h.id);
      setStreaks((prev) => ({ ...prev, [h.id]: s }));
    });
  }, [habits, getStreak]);

  const isCompletedToday = (habitId: string) =>
    habitLogsToday.some((l) => l.habit_id === habitId && l.completed);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addHabit({ name: newName.trim(), icon: newIcon, color: '#6366f1' });
    setNewName('');
  };

  return (
    <div className="space-y-4">
      {/* Add Habit */}
      <GlassCard className="flex gap-2 items-end">
        <GlassInput
          label="新习惯"
          placeholder="例如：早起"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1"
        />
        <GlassButton onClick={handleAdd} size="sm">
          <Plus size={16} className="mr-1 inline" /> 添加
        </GlassButton>
      </GlassCard>

      {/* Habit List */}
      {habits.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">
          还没有习惯，快来添加第一个吧 ✨
        </GlassCard>
      ) : (
        <div className="grid gap-3">
          {habits.map((habit) => (
            <GlassCard key={habit.id} className="flex items-center gap-4" hover>
              <button
                onClick={() => toggleHabitToday(habit.id)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${
                  isCompletedToday(habit.id)
                    ? 'bg-green-500/30 border border-green-400/40'
                    : 'bg-white/10 border border-white/20'
                }`}
              >
                {isCompletedToday(habit.id) ? '✅' : habit.icon}
              </button>
              <div className="flex-1">
                <p className="text-white font-medium">{habit.name}</p>
                <p className="text-xs text-white/40">
                  连续 {(streaks[habit.id] || 0)} 天 · {isCompletedToday(habit.id) ? '今日已打卡' : '今日未打卡'}
                </p>
              </div>
              <button
                onClick={() => deleteHabit(habit.id)}
                className="p-2 text-white/30 hover:text-red-400 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Reading Tracker ──
function ReadingTab() {
  const { books, loadBooks, addBook, updateBookProgress, deleteBook } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState('');

  useEffect(() => { loadBooks(); }, [loadBooks]);

  const handleAdd = async () => {
    if (!title.trim() || !totalPages) return;
    await addBook({
      title: title.trim(),
      author: author.trim() || '未知',
      total_pages: parseInt(totalPages),
      current_page: 0,
      daily_increment: 0,
    });
    setTitle('');
    setAuthor('');
    setTotalPages('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">{books.length} 本书在读</p>
        <GlassButton onClick={() => setShowForm(true)} size="sm">
          <Plus size={16} className="mr-1 inline" /> 添加书籍
        </GlassButton>
      </div>

      {/* Add Book Modal */}
      <GlassModal isOpen={showForm} onClose={() => setShowForm(false)} title="添加新书">
        <div className="space-y-3">
          <GlassInput label="书名" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="书名" />
          <GlassInput label="作者" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="作者" />
          <GlassInput label="总页数" type="number" value={totalPages} onChange={(e) => setTotalPages(e.target.value)} placeholder="300" />
          <GlassButton onClick={handleAdd} className="w-full" variant="primary">确认添加</GlassButton>
        </div>
      </GlassModal>

      {/* Book List */}
      {books.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">
          还没有在读的书 📚
        </GlassCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {books.map((book) => {
            const progress = book.total_pages > 0
              ? Math.round((book.current_page / book.total_pages) * 100)
              : 0;
            return (
              <GlassCard key={book.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-white font-semibold flex items-center gap-2">
                      <BookOpen size={16} /> {book.title}
                    </h4>
                    <p className="text-sm text-white/50">{book.author}</p>
                  </div>
                  <button onClick={() => deleteBook(book.id)} className="text-white/30 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
                {/* Progress */}
                <div>
                  <div className="flex justify-between text-xs text-white/50 mb-1">
                    <span>{progress}%</span>
                    <span>{book.current_page} / {book.total_pages} 页</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-400/60 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                {/* Page Update */}
                <div className="flex gap-2">
                  <GlassInput
                    type="number"
                    placeholder="更新页数"
                    className="flex-1 text-sm py-1.5"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const v = parseInt((e.target as HTMLInputElement).value);
                        if (v > 0 && v <= book.total_pages) {
                          updateBookProgress(book.id, v);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Sleep Tracker ──
function SleepTab() {
  const { sleepLogs, loadSleepLogs, addSleepLog, deleteSleepLog } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [sleepTime, setSleepTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');

  useEffect(() => { loadSleepLogs(); }, [loadSleepLogs]);

  const handleAdd = async () => {
    await addSleepLog(sleepTime, wakeTime);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">最近 30 天记录</p>
        <GlassButton onClick={() => setShowForm(true)} size="sm">
          <Plus size={16} className="mr-1 inline" /> 记录睡眠
        </GlassButton>
      </div>

      <GlassModal isOpen={showForm} onClose={() => setShowForm(false)} title="记录睡眠">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <GlassInput label="入睡时间" type="time" value={sleepTime} onChange={(e) => setSleepTime(e.target.value)} />
            <GlassInput label="起床时间" type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
          </div>
          <GlassButton onClick={handleAdd} className="w-full" variant="primary">确认记录</GlassButton>
        </div>
      </GlassModal>

      {sleepLogs.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">还没有睡眠记录 😴</GlassCard>
      ) : (
        <div className="grid gap-2">
          {sleepLogs.slice(0, 14).map((log) => (
            <GlassCard key={log.id} className="flex items-center justify-between py-3 px-4">
              <span className="text-white/60 text-sm">{log.date}</span>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-white/70">🛏 {log.sleep_time}</span>
                <span className="text-white/70">⏰ {log.wake_time}</span>
                <span className="text-white font-medium">
                  {Math.floor(log.duration_minutes / 60)}h {log.duration_minutes % 60}m
                </span>
              </div>
              <button onClick={() => deleteSleepLog(log.id)} className="text-white/30 hover:text-red-400">
                <Trash2 size={14} />
              </button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Exercise Tracker ──
function ExerciseTab() {
  const { exerciseLogs, loadExerciseLogs, addExerciseLog, deleteExerciseLog } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('跑步');
  const [duration, setDuration] = useState('30');
  const [calories, setCalories] = useState('');

  useEffect(() => { loadExerciseLogs(); }, [loadExerciseLogs]);

  const handleAdd = async () => {
    if (!type.trim() || !duration) return;
    await addExerciseLog({
      type: type.trim(),
      duration_minutes: parseInt(duration),
      calories: calories ? parseInt(calories) : null,
    });
    setShowForm(false);
  };

  const exerciseTypes = ['跑步', '游泳', '瑜伽', '骑行', '健身', '篮球', '足球', '跳绳', '其他'];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">最近运动记录</p>
        <GlassButton onClick={() => setShowForm(true)} size="sm">
          <Plus size={16} className="mr-1 inline" /> 记录运动
        </GlassButton>
      </div>

      <GlassModal isOpen={showForm} onClose={() => setShowForm(false)} title="记录运动">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {exerciseTypes.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  type === t ? 'bg-indigo-500/40 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <GlassInput label="时长（分钟）" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
          <GlassInput label="消耗卡路里（可选）" type="number" value={calories} onChange={(e) => setCalories(e.target.value)} placeholder="200" />
          <GlassButton onClick={handleAdd} className="w-full" variant="primary">确认记录</GlassButton>
        </div>
      </GlassModal>

      {exerciseLogs.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">还没有运动记录 🏃</GlassCard>
      ) : (
        <div className="grid gap-2">
          {exerciseLogs.slice(0, 14).map((log) => (
            <GlassCard key={log.id} className="flex items-center justify-between py-3 px-4">
              <span className="text-white/60 text-sm">{log.date}</span>
              <div className="flex items-center gap-3 text-sm">
                <span className="text-white/80 font-medium">{log.type}</span>
                <span className="text-white/60">{log.duration_minutes} 分钟</span>
                {log.calories && <span className="text-orange-400/80">{log.calories} kcal</span>}
              </div>
              <button onClick={() => deleteExerciseLog(log.id)} className="text-white/30 hover:text-red-400">
                <Trash2 size={14} />
              </button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Life Page ──
export default function LifePage() {
  const [activeTab, setActiveTab] = useState('habits');

  return (
    <PageTransition>
      <SubTabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'habits' && <HabitTab />}
      {activeTab === 'reading' && <ReadingTab />}
      {activeTab === 'sleep' && <SleepTab />}
      {activeTab === 'exercise' && <ExerciseTab />}
    </PageTransition>
  );
}
