import PageTransition from '@/components/layout/PageTransition';
import PomodoroTimer from '@/components/features/study/PomodoroTimer';
import AmbientSoundPanel from '@/components/features/study/AmbientSoundPanel';
import FocusStats from '@/components/features/study/FocusStats';

export default function StudyPage() {
  return (
    <PageTransition className="h-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar - Stats */}
        <div className="lg:col-span-3">
          <FocusStats />
        </div>

        {/* Center - Timer */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <PomodoroTimer />
        </div>

        {/* Right Sidebar - Ambient Sound */}
        <div className="lg:col-span-3">
          <AmbientSoundPanel />
        </div>
      </div>
    </PageTransition>
  );
}
