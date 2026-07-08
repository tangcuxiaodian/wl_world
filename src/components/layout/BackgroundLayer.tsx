import { useAppStore } from '@/stores/useAppStore';

const DEFAULT_BACKGROUNDS: Record<string, string> = {
  'sunset-mountain': 'linear-gradient(135deg, #2d1b69 0%, #e8734a 50%, #f4a460 100%)',
  'morning-window': 'linear-gradient(135deg, #1a3a4a 0%, #4682b4 40%, #87ceeb 100%)',
  'seaside-study': 'linear-gradient(135deg, #1a3a5c 0%, #2e8b8b 50%, #4682b4 100%)',
  'dusk-lake': 'linear-gradient(135deg, #1a1a3e 0%, #8b5e3c 40%, #cd853f 100%)',
  'mist-mountain': 'linear-gradient(135deg, #2c2c2c 0%, #696969 40%, #b8c6d4 100%)',
  'cloud-sunrise': 'linear-gradient(135deg, #191970 0%, #da70d6 30%, #ff7f50 70%, #ffd700 100%)',
};

export default function BackgroundLayer() {
  const backgroundId = useAppStore((s) => s.backgroundId);
  const bgFixed = useAppStore((s) => s.bgFixed);
  const customBackgrounds = useAppStore((s) => s.customBackgrounds);

  // Check if it's a custom background
  const customBg = customBackgrounds.find((b) => b.id === backgroundId);
  const positionClass = bgFixed ? 'fixed' : 'absolute';

  let bgStyle: React.CSSProperties;

  if (customBg) {
    // Custom uploaded image background
    bgStyle = {
      backgroundImage: `url(${customBg.dataUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    };
  } else {
    // Preset gradient background
    const gradient = DEFAULT_BACKGROUNDS[backgroundId] || DEFAULT_BACKGROUNDS['sunset-mountain'];
    bgStyle = { background: gradient };
  }

  return (
    <>
      <div
        className={`${positionClass} inset-0 w-full h-full -z-10 transition-all duration-1000`}
        style={bgStyle}
      />
      <div className={`${positionClass} inset-0 -z-10 bg-black/30`} />
    </>
  );
}
