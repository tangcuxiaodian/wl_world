import { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Edit3, FileText, GripVertical, Calendar, Clock } from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useCreationStore } from '@/stores/useCreationStore';
import PageTransition from '@/components/layout/PageTransition';
import SubTabs from '@/components/layout/SubTabs';
import GlassCard from '@/components/ui/GlassCard';
import GlassButton from '@/components/ui/GlassButton';
import GlassInput from '@/components/ui/GlassInput';
import GlassModal from '@/components/ui/GlassModal';
import type { Document, DocumentCategory } from '@/types';

const TABS = [
  { key: 'writing', label: '写作', icon: '✍️' },
  { key: 'project', label: '项目', icon: '📋' },
  { key: 'notes', label: '笔记', icon: '📒' },
];

function countWords(content: string): number {
  try {
    const json = JSON.parse(content);
    const text = JSON.stringify(json);
    const chineseChars = (text.match(/[一-鿿]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    return chineseChars + englishWords;
  } catch {
    return 0;
  }
}

// ── Writing Tab ──
function WritingTab() {
  const { documents, loadDocuments, createDocument, updateDocument, deleteDocument } = useCreationStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: '开始写作...' }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none outline-none min-h-[300px] px-4 py-3',
      },
    },
  });

  useEffect(() => { loadDocuments('writing'); }, [loadDocuments]);

  const handleNew = () => {
    setEditId(null);
    setTitle('');
    editor?.commands.setContent('');
    setIsEditing(true);
  };

  const handleEdit = (doc: Document) => {
    setEditId(doc.id);
    setTitle(doc.title);
    try { editor?.commands.setContent(JSON.parse(doc.content)); }
    catch { editor?.commands.setContent(doc.content); }
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!editor || !title.trim()) return;
    const content = JSON.stringify(editor.getJSON());
    const wordCount = countWords(content);

    if (editId) {
      await updateDocument(editId, { title: title.trim(), content, word_count: wordCount });
    } else {
      await createDocument({
        title: title.trim(),
        content,
        category: 'writing',
        word_count: wordCount,
        progress: 0,
        tags: [],
        deadline: null,
        ai_polished_content: null,
      });
    }
    setIsEditing(false);
    setEditId(null);
  };

  const docs = documents.filter((d) => d.category === 'writing');

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">{docs.length} 篇文稿</p>
        <GlassButton onClick={handleNew} size="sm">
          <Plus size={16} className="mr-1 inline" /> 新写一篇
        </GlassButton>
      </div>

      <GlassModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title={editId ? '编辑文稿' : '新文稿'}
        className="max-w-3xl"
      >
        <div className="space-y-4">
          <GlassInput
            placeholder="文章标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-bold"
          />
          <div className="glass-card p-0 overflow-hidden">
            <div className="border-b border-white/10 px-4 py-2 flex gap-2 flex-wrap">
              <button onClick={() => editor?.chain().focus().toggleBold().run()} className={`p-1.5 rounded text-xs ${editor?.isActive('bold') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}><strong>B</strong></button>
              <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={`p-1.5 rounded text-xs ${editor?.isActive('italic') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}><em>I</em></button>
              <button onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className={`p-1.5 rounded text-xs ${editor?.isActive('heading') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}>H2</button>
              <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={`p-1.5 rounded text-xs ${editor?.isActive('bulletList') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}>•L</button>
              <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={`p-1.5 rounded text-xs ${editor?.isActive('orderedList') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}>1.L</button>
              <button onClick={() => editor?.chain().focus().toggleBlockquote().run()} className={`p-1.5 rounded text-xs ${editor?.isActive('blockquote') ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white'}`}>&ldquo;Q</button>
            </div>
            <EditorContent editor={editor} />
          </div>
          <div className="flex justify-between items-center text-xs text-white/40">
            <span>字数: {editor ? countWords(JSON.stringify(editor.getJSON())) : 0}</span>
            <div className="flex gap-2">
              <GlassButton onClick={() => setIsEditing(false)}>取消</GlassButton>
              <GlassButton onClick={handleSave} variant="primary">保存</GlassButton>
            </div>
          </div>
        </div>
      </GlassModal>

      {docs.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">还没有文稿，开始创作吧 ✍️</GlassCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {docs.map((doc) => (
            <GlassCard key={doc.id} hover onClick={() => handleEdit(doc)}>
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <FileText size={16} /> {doc.title}
                </h4>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteDocument(doc.id); }}
                  className="text-white/30 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex gap-4 text-xs text-white/40">
                <span>字数: {doc.word_count}</span>
                <span>更新于 {new Date(doc.updated_at).toLocaleDateString()}</span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Project Kanban Tab ──
interface KanbanItem {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  progress: number;
  deadline: string | null;
  createdAt: Date;
}

function ProjectTab() {
  const [items, setItems] = useState<KanbanItem[]>(() => {
    try {
      const saved = localStorage.getItem('spaceos:kanban');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    localStorage.setItem('spaceos:kanban', JSON.stringify(items));
  }, [items]);

  const handleAdd = () => {
    if (!title.trim()) return;
    setItems((prev) => [...prev, {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: desc.trim(),
      status: 'todo',
      progress: 0,
      deadline: deadline || null,
      createdAt: new Date(),
    }]);
    setTitle('');
    setDesc('');
    setDeadline('');
    setShowForm(false);
  };

  const moveItem = (id: string, to: KanbanItem['status']) => {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, status: to } : i));
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateProgress = (id: string, progress: number) => {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, progress } : i));
  };

  const COLUMNS: { key: KanbanItem['status']; label: string; color: string }[] = [
    { key: 'todo', label: '待办', color: 'bg-gray-500/20' },
    { key: 'in_progress', label: '进行中', color: 'bg-blue-500/20' },
    { key: 'done', label: '已完成', color: 'bg-green-500/20' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/60 text-sm">{items.length} 个任务</p>
        <GlassButton onClick={() => setShowForm(true)} size="sm">
          <Plus size={16} className="mr-1 inline" /> 新建任务
        </GlassButton>
      </div>

      <GlassModal isOpen={showForm} onClose={() => setShowForm(false)} title="新建项目任务">
        <div className="space-y-3">
          <GlassInput label="任务名称" value={title} onChange={(e) => setTitle(e.target.value)} />
          <GlassInput label="描述（可选）" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <GlassInput label="截止日期（可选）" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <GlassButton onClick={handleAdd} className="w-full" variant="primary">添加</GlassButton>
        </div>
      </GlassModal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.key} className={`rounded-2xl ${col.color} p-4 border border-white/10`}>
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center justify-between">
              {col.label}
              <span className="text-xs text-white/40">{items.filter((i) => i.status === col.key).length}</span>
            </h4>
            <div className="space-y-2">
              {items.filter((i) => i.status === col.key).map((item) => (
                <GlassCard key={item.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      {item.description && <p className="text-xs text-white/40 mt-1 line-clamp-2">{item.description}</p>}
                      {item.deadline && (
                        <p className="text-xs text-white/40 mt-1 flex items-center gap-1">
                          <Calendar size={10} /> {item.deadline}
                        </p>
                      )}
                    </div>
                    <button onClick={() => deleteItem(item.id)} className="text-white/20 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 size={12} />
                    </button>
                  </div>
                  {/* Progress */}
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-white/40 mb-1">
                      <span>进度</span>
                      <span>{item.progress}%</span>
                    </div>
                    <input
                      type="range"
                      min="0" max="100"
                      value={item.progress}
                      onChange={(e) => updateProgress(item.id, parseInt(e.target.value))}
                      className="w-full accent-indigo-400 h-1"
                    />
                  </div>
                  {/* Move buttons */}
                  <div className="flex gap-1 mt-2">
                    {COLUMNS.filter((c) => c.key !== col.key).map((c) => (
                      <button
                        key={c.key}
                        onClick={() => moveItem(item.id, c.key)}
                        className="text-xs px-2 py-0.5 rounded bg-white/10 text-white/50 hover:bg-white/20 hover:text-white transition-colors"
                      >
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </GlassCard>
              ))}
              {items.filter((i) => i.status === col.key).length === 0 && (
                <p className="text-xs text-white/30 text-center py-4">暂无任务</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Notes Tab ──
function NotesTab() {
  const { documents, loadDocuments, createDocument, updateDocument, deleteDocument } = useCreationStore();
  const [input, setInput] = useState('');

  useEffect(() => { loadDocuments('note'); }, [loadDocuments]);

  const handleAdd = async () => {
    if (!input.trim()) return;
    await createDocument({
      title: input.trim().slice(0, 50),
      content: input.trim(),
      category: 'note',
      word_count: input.trim().length,
      progress: 0,
      tags: [],
      deadline: null,
      ai_polished_content: null,
    });
    setInput('');
  };

  const notes = documents.filter((d) => d.category === 'note');

  return (
    <div className="space-y-4">
      <GlassCard className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="速记一条笔记..."
          className="glass-input flex-1"
        />
        <GlassButton onClick={handleAdd} size="sm"><Plus size={16} /></GlassButton>
      </GlassCard>

      {notes.length === 0 ? (
        <GlassCard className="text-center text-white/50 py-8">还没有笔记 📒</GlassCard>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <GlassCard key={note.id} className="relative group">
              <p className="text-sm text-white/80 pr-6 line-clamp-4">{note.content}</p>
              <p className="text-xs text-white/30 mt-2">{new Date(note.created_at).toLocaleDateString()}</p>
              <button
                onClick={() => deleteDocument(note.id)}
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

// ── Creation Page ──
export default function CreationPage() {
  const [activeTab, setActiveTab] = useState('writing');

  return (
    <PageTransition>
      <SubTabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'writing' && <WritingTab />}
      {activeTab === 'project' && <ProjectTab />}
      {activeTab === 'notes' && <NotesTab />}
    </PageTransition>
  );
}
