import { Link } from 'react-router-dom';

const PODS = [
  {
    id: 'study', nameZh: '学习舱', nameEn: 'Study Pod',
    desc: '专注学习，深度思考', icon: '🎯', route: '/study',
    gradient: 'from-purple-500/20 to-blue-500/20',
  },
  {
    id: 'memory', nameZh: '记忆舱', nameEn: 'Memory Pod',
    desc: '记录人生，整理回忆', icon: '📖', route: '/memory',
    gradient: 'from-orange-500/20 to-pink-500/20',
  },
  {
    id: 'creation', nameZh: '创造舱', nameEn: 'Creation Pod',
    desc: '自由创作，项目规划', icon: '✍️', route: '/creation',
    gradient: 'from-gray-500/20 to-slate-500/20',
  },
  {
    id: 'life', nameZh: '生活舱', nameEn: 'Life Pod',
    desc: '生活状态，习惯养成', icon: '🌿', route: '/life',
    gradient: 'from-cyan-500/20 to-emerald-500/20',
  },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 6) return '夜深了，注意休息 🌙';
  if (h < 9) return '早上好，开启新的一天 ☀️';
  if (h < 12) return '上午好，精力充沛 💪';
  if (h < 14) return '中午好，别忘休息 🍵';
  if (h < 18) return '下午好，保持专注 🎯';
  if (h < 21) return '晚上好，放松一下 🌆';
  return '夜深了，注意休息 🌙';
}

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-8">
      {/* 分时问候 */}
      <div className="text-center animate-float-up px-2">
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-2 text-white">
          {getGreeting()}
        </h1>
        <p className="text-white/60 text-sm sm:text-lg">今天想进入哪个空间？</p>
      </div>

      {/* 四大舱入口卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
        {PODS.map((pod, i) => (
          <Link
            key={pod.id}
            to={pod.route}
            className={`glass-card-hover bg-gradient-to-br ${pod.gradient} p-6 flex flex-col items-center gap-3 text-center`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <span className="text-5xl">{pod.icon}</span>
            <div>
              <h3 className="text-lg font-bold text-white">{pod.nameZh}</h3>
              <p className="text-sm text-white/50">{pod.nameEn}</p>
            </div>
            <p className="text-xs text-white/60">{pod.desc}</p>
            <span className="glass-btn-sm mt-1">进入</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
