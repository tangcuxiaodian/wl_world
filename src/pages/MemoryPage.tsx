import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, Edit3, Calendar, Smile, Frown, Meh, Heart, CloudRain } from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useMemoryStore } from '@/stores/useMemoryStore';
import { getEntryPreview } from '@/utils/tiptap-text';
import PageTransition from '@/components/layout/PageTransition';
import SubTabs from '@/components/layout/SubTabs';
import GlassCard from '@/components/ui/GlassCard';
import GlassButton from '@/components/ui/GlassButton';
import GlassModal from '@/components/ui/GlassModal';
import type { Mood, DiaryEntry } from '@/types';

const TABS = [
  { key: 'diary', label: '日记', icon: '📝' },
  { key: 'timeline', label: '时间线', icon: '📅' },
  { key: 'inspiration', label: '灵感', icon: '💡' },
];

const MOODS: { key: Mood; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'happy', label: '开心', icon: <Smile size={20} />, color: 'bg-yellow-500/30 border-yellow-400/40' },
  { key: 'calm', label: '平静', icon: <Heart size={20} />, color: 'bg-blue-500/30 border-blue-400/40' },
  { key: 'sad', label: '难过', icon: <Frown size={20} />, color: 'bg-purple-500/30 border-purple-400/40' },
  { key: 'anxious', label: '焦虑', icon: <CloudRain size={20} />, color: 'bg-orange-500/30 border-orange-400/40' },
  { key: 'neutral', label: '一般', icon: <Meh size={20} />, color: 'bg-gray-500/30 border-gray-400/40' },
];

// ── Diary Tab ──
function DiaryTab() {
  const { entries, loadEntries, createEntry, updateEntry, deleteEntry } = useMemoryStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>('neutral');
  const editorReady = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: '今天发生了什么？写下来吧...' }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none outline-none min-h-[200px] px-4 py-3 focus:outline-none',
      },
    },
    onUpdate: () => {
      editorReady.current = true;
    },
  });

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // Set editor content after editor is ready
  useEffect(() => {
    if (!editor || !isEditing) return;
    // For new entries, clear content
    if (!editId) {
      const timer = setTimeout(() => editor.commands.setContent(''), 50);
      return () => clearTimeout(timer);
    }
  }, [editor, isEditing, editId]);

  const handleNew = () => {
    setEditId(null);
    setMood('neutral');
    setIsEditing(true);
  };

  const handleEdit = (entry: DiaryEntry) => {
    setEditId(entry.id);
    setMood(entry.mood);
    setIsEditing(true);
    // Use setTimeout to ensure modal/editor is rendered before setting content
    setTimeout(() => {
      try {
        editor?.commands.setContent(JSON.parse(entry.content));
      } catch {
        editor?.commands.setContent('<p>' + entry.content + '</p>');
      }
    }, 100);
  };

  const handleSave = async () => {
    if (!editor) return;
    const content = JSON.stringify(editor.getJSON());
    if (editId) {
      await updateEntry(editId, { content, mood });
    } else {
      await createEntry({
        date: new Date().toISOString().split('T')[0],
        content,
        mood,
        image_paths: [],
        inspiration_id: null,
        ai_summary: null,
        ai_sentiment: null,
      });
    }
    setIsEditing(false);
    setEditId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">{entries.length} 篇日记</p>
        <GlassButton onClick={handleNew} size="sm">
          <Plus size={16} className="mr-1 inline" /> 写日记
        </GlassButton>
      </div>

      {/* Editor Modal */}
      <GlassModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title={editId ? '编辑日记' : '新日记'}
        className="max-w-2xl"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm text-white/60 block mb-2">情绪</label>
            <div className="flex gap-2 flex-wrap">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMood(m.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all text-sm ${
                    mood === m.key
                      ? `${m.color} text-white`
                      : 'bg-white/10 border-white/20 text-white/50 hover:bg-white/20'
                  }`}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-0 overflow-hidden">
            <div className="border-b border-white/10 px-4 py-2 flex gap-2 flex-wrap">
              {[
                ['bold', 'B'],
                ['italic', 'I'],
                ['heading', 'H2'],
                ['bulletList', '•L'],
                ['blockquote', '"Q'],
              ].map(([cmd, label]) => (
                <button
                  key={cmd}
                  onClick={() => {
                    const chain = editor?.chain().focus();
                    if (cmd === 'bold') chain?.toggleBold().run();
                    if (cmd === 'italic') chain?.toggleItalic().run();
                    if (cmd === 'heading') chain?.toggleHeading({ level: 2 }).run();
                    if (cmd === 'bulletList') chain?.toggleBulletList().run();
                    if (cmd === 'blockquote') chain?.toggleBlockquote().run();
                  }}
                  className={`p-1.5 rounded text-sm font-medium transition-colors ${
                    editor?.isActive(cmd === 'heading' ? 'heading' : cmd)
                      ? 'bg-white/20 text-white'
                      : 'text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <EditorContent editor={editor} />
          </div>

          <div className="flex gap-2 justify-end">
            <GlassButton onClick={() => setIsEditing(false)}>取消</GlassButton>
            <GlassButton onClick={handleSave} variant="primary">保存</GlassButton>
          </div>
        </div>
      </GlassModal>

      {/* Diary List */}
      {entries.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">
          还没有日记，写一篇吧 📝
        </GlassCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {entries.map((entry) => {
            const moodInfo = MOODS.find((m) => m.key === entry.mood);
            return (
              <GlassCard key={entry.id} hover>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm text-white/50">
                    <Calendar size={14} />
                    {entry.date}
                    {moodInfo && (
                      <span className={`px-2 py-0.5 rounded-full text-xs ${moodInfo.color} text-white/80`}>
                        {moodInfo.label}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(entry)} className="p-1 text-white/50 hover:text-white transition-colors">
                      <Edit3 size={14} />
                    </button>
                    <button onClick={() => deleteEntry(entry.id)} className="p-1 text-white/30 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-white/70 text-sm line-clamp-3">
                  {getEntryPreview(entry.content)}
                </p>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Timeline Tab ──
function TimelineTab() {
  const { entries, loadEntries } = useMemoryStore();

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const grouped: Record<string, DiaryEntry[]> = {};
  entries.forEach((e) => {
    const month = e.date.slice(0, 7);
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(e);
  });

  return (
    <div className="space-y-8">
      {Object.entries(grouped).length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">还没有日记 📅</GlassCard>
      ) : (
        Object.entries(grouped)
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([month, monthEntries]) => (
            <div key={month}>
              <h3 className="text-lg font-bold text-white/70 mb-4 flex items-center gap-2">
                <Calendar size={18} /> {month}
              </h3>
              <div className="relative border-l-2 border-white/15 pl-6 space-y-4">
                {monthEntries.map((entry) => {
                  const moodInfo = MOODS.find((m) => m.key === entry.mood);
                  return (
                    <div key={entry.id} className="relative">
                      <div className="absolute -left-[25px] top-2 w-3 h-3 rounded-full bg-white/30 border-2 border-white/20" />
                      <GlassCard className="text-sm">
                        <div className="flex items-center gap-2 text-white/50 mb-1">
                          <span className="text-xs">{entry.date}</span>
                          {moodInfo && <span className="text-xs">{moodInfo.label}</span>}
                        </div>
                        <p className="text-white/70 line-clamp-2">
                          {getEntryPreview(entry.content, 100)}
                        </p>
                      </GlassCard>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
      )}
    </div>
  );
}

// ── Inspiration Tab ── (persisted to localStorage)
function InspirationTab() {
  const [notes, setNotes] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('spaceos:inspirations') || '[]');
    } catch { return []; }
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('spaceos:inspirations', JSON.stringify(notes));
  }, [notes]);

  const handleAdd = () => {
    if (!input.trim()) return;
    setNotes((prev) => [input.trim(), ...prev]);
    setInput('');
  };

  const handleDelete = (index: number) => {
    setNotes((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <GlassCard className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="记录灵光一闪的想法..."
          className="glass-input flex-1"
        />
        <GlassButton onClick={handleAdd} size="sm">
          <Plus size={16} />
        </GlassButton>
      </GlassCard>

      {notes.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">
          💡 灵感碎片将在这里收集（刷新不丢失）
        </GlassCard>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note, i) => (
            <GlassCard key={i} className="text-sm text-white/70 relative group">
              <p className="pr-6 whitespace-pre-wrap break-words">{note}</p>
              <button
                onClick={() => handleDelete(i)}
                className="absolute top-3 right-3 text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Memory Page ──
export default function MemoryPage() {
  const [activeTab, setActiveTab] = useState('diary');

  return (
    <PageTransition>
      <SubTabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'diary' && <DiaryTab />}
      {activeTab === 'timeline' && <TimelineTab />}
      {activeTab === 'inspiration' && <InspirationTab />}
    </PageTransition>
  );
}
