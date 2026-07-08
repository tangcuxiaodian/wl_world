import { useState, useRef } from 'react';
import { Download, Trash2, Sun, Bell, Clock, Type, Eye, Upload, Image } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { exportAllToExcel } from '@/utils/export';
import PageTransition from '@/components/layout/PageTransition';
import GlassCard from '@/components/ui/GlassCard';
import GlassButton from '@/components/ui/GlassButton';

const BACKGROUNDS = [
  { id: 'sunset-mountain', name: '黄昏山脉', colors: ['#2d1b69', '#e8734a', '#f4a460'] },
  { id: 'morning-window', name: '清晨窗边', colors: ['#1a3a4a', '#4682b4', '#87ceeb'] },
  { id: 'seaside-study', name: '海边书房', colors: ['#1a3a5c', '#2e8b8b', '#4682b4'] },
  { id: 'dusk-lake', name: '黄昏湖面', colors: ['#1a1a3e', '#8b5e3c', '#cd853f'] },
  { id: 'mist-mountain', name: '雾中雪山', colors: ['#2c2c2c', '#696969', '#b8c6d4'] },
  { id: 'cloud-sunrise', name: '云海日出', colors: ['#191970', '#da70d6', '#ff7f50', '#ffd700'] },
];

export default function SettingsPage() {
  const {
    backgroundId, cardOpacity, fontSize,
    notificationsEnabled, dailyReminderTime,
    bgFixed, customBackgrounds,
    setBackground, setCardOpacity, setFontSize,
    setNotificationsEnabled, setDailyReminderTime,
    setBgFixed, addCustomBackground, removeCustomBackground,
  } = useAppStore();

  const [clearConfirm, setClearConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportMarkdown = () => {
    alert('Markdown 导出功能将在后续版本中完善');
  };

  const handleExportExcel = async () => {
    try {
      await exportAllToExcel();
    } catch {
      alert('导出失败，请检查浏览器权限');
    }
  };

  const handleClearData = async () => {
    try {
      const dbs = await indexedDB.databases();
      await Promise.all(dbs.map((db) => {
        if (db.name) return indexedDB.deleteDatabase(db.name);
      }));
      localStorage.clear();
      setClearConfirm(false);
      window.location.reload();
    } catch {
      alert('清空数据失败');
    }
  };

  return (
    <PageTransition className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-white">⚙️ 设置</h2>

      {/* Background */}
      <GlassCard>
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Sun size={16} /> 背景主题
        </h3>

        {/* Scroll Mode Toggle */}
        <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-white/5">
          <div>
            <p className="text-sm text-white/70">背景滚动模式</p>
            <p className="text-xs text-white/40 mt-0.5">
              {bgFixed ? '背景固定，内容滚动（当前）' : '背景随内容一起滚动'}
            </p>
          </div>
          <button
            onClick={() => setBgFixed(!bgFixed)}
            className={`w-12 h-6 rounded-full transition-all relative ${
              bgFixed ? 'bg-indigo-500' : 'bg-white/20'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${
              bgFixed ? 'left-6' : 'left-0.5'
            }`} />
          </button>
        </div>

        {/* Preset Backgrounds */}
        <p className="text-xs text-white/40 mb-3">预设主题</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              onClick={() => setBackground(bg.id)}
              className={`rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                backgroundId === bg.id ? 'border-white shadow-glass' : 'border-transparent hover:border-white/30'
              }`}
            >
              <div
                className="h-16 w-full"
                style={{ background: `linear-gradient(135deg, ${bg.colors.join(', ')})` }}
              />
              <p className="text-xs text-white/70 py-1.5 text-center">{bg.name}</p>
            </button>
          ))}
        </div>

        {/* Custom Backgrounds */}
        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-white/40">自定义背景</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  addCustomBackground(
                    file.name.replace(/\.[^.]+$/, ''),
                    reader.result as string
                  );
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
            />
            <GlassButton size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} className="mr-1" /> 上传背景
            </GlassButton>
          </div>

          {customBackgrounds.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {customBackgrounds.map((bg) => (
                <div key={bg.id} className="relative group">
                  <button
                    onClick={() => setBackground(bg.id)}
                    className={`w-full rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      backgroundId === bg.id ? 'border-white shadow-glass' : 'border-transparent hover:border-white/30'
                    }`}
                  >
                    <div
                      className="h-16 w-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${bg.dataUrl})` }}
                    />
                    <p className="text-xs text-white/70 py-1.5 text-center truncate px-1">{bg.name}</p>
                  </button>
                  <button
                    onClick={() => removeCustomBackground(bg.id)}
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-white/30 text-center py-3 flex items-center justify-center gap-1">
              <Image size={12} /> 还没有自定义背景，上传一张试试
            </p>
          )}
        </div>
      </GlassCard>

      {/* Appearance */}
      <GlassCard>
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Eye size={16} /> 外观
        </h3>
        <div className="space-y-4">
          {/* Card Opacity */}
          <div>
            <label className="text-sm text-white/60 block mb-1">卡片透明度</label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-white/40">清晰</span>
              <input
                type="range"
                min="5" max="30"
                value={Math.round(cardOpacity * 100)}
                onChange={(e) => setCardOpacity(parseInt(e.target.value) / 100)}
                className="flex-1 accent-white/60"
              />
              <span className="text-xs text-white/40">透明</span>
              <span className="text-xs text-white/50 w-8">{Math.round(cardOpacity * 100)}%</span>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="text-sm text-white/60 block mb-1 flex items-center gap-1">
              <Type size={14} /> 字体大小
            </label>
            <div className="flex gap-2">
              {(['sm', 'md', 'lg'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    fontSize === size
                      ? 'bg-white/20 text-white'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {size === 'sm' ? '小' : size === 'md' ? '中' : '大'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard>
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Bell size={16} /> 通知提醒
        </h3>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-white/70">启用浏览器通知</span>
          <button
            onClick={() => {
              if (!notificationsEnabled && 'Notification' in window) {
                Notification.requestPermission().then((perm) => {
                  if (perm === 'granted') setNotificationsEnabled(true);
                });
              } else {
                setNotificationsEnabled(!notificationsEnabled);
              }
            }}
            className={`w-12 h-6 rounded-full transition-all ${
              notificationsEnabled ? 'bg-indigo-500' : 'bg-white/20'
            } relative`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${
              notificationsEnabled ? 'left-6' : 'left-0.5'
            }`} />
          </button>
        </div>
        {notificationsEnabled && (
          <div className="flex items-center gap-3">
            <Clock size={14} className="text-white/60" />
            <span className="text-sm text-white/60">每日提醒时间</span>
            <input
              type="time"
              value={dailyReminderTime}
              onChange={(e) => setDailyReminderTime(e.target.value)}
              className="glass-input py-1.5 text-sm"
            />
          </div>
        )}
      </GlassCard>

      {/* Data Management */}
      <GlassCard>
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Download size={16} /> 数据管理
        </h3>
        <div className="flex flex-wrap gap-3">
          <GlassButton onClick={handleExportMarkdown}>
            <Download size={16} className="mr-1.5 inline" /> 导出 Markdown
          </GlassButton>
          <GlassButton onClick={handleExportExcel}>
            <Download size={16} className="mr-1.5 inline" /> 导出 Excel
          </GlassButton>
          <GlassButton
            onClick={() => setClearConfirm(true)}
            variant="danger"
          >
            <Trash2 size={16} className="mr-1.5 inline" /> 清空全部数据
          </GlassButton>
        </div>

        {clearConfirm && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/20 border border-red-400/30">
            <p className="text-sm text-white/80 mb-3">
              ⚠️ 确定要清空全部数据吗？此操作不可撤销，所有本地数据将被永久删除。
            </p>
            <div className="flex gap-2">
              <GlassButton onClick={handleClearData} variant="danger" size="sm">
                确认清空
              </GlassButton>
              <GlassButton onClick={() => setClearConfirm(false)} size="sm">
                取消
              </GlassButton>
            </div>
          </div>
        )}
      </GlassCard>

      {/* About */}
      <GlassCard className="text-center text-white/40 text-xs">
        <p>Space OS v1.0.0 · 个人数字生活空间</p>
        <p className="mt-1">所有数据存储在浏览器本地 · 不上传任何服务器</p>
      </GlassCard>
    </PageTransition>
  );
}
