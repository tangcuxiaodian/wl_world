export function useGreeting(): { text: string; emoji: string } {
  const h = new Date().getHours();
  if (h < 6) return { text: '夜深了，注意休息', emoji: '🌙' };
  if (h < 9) return { text: '早上好，开启新的一天', emoji: '☀️' };
  if (h < 12) return { text: '上午好，精力充沛', emoji: '💪' };
  if (h < 14) return { text: '中午好，别忘休息', emoji: '🍵' };
  if (h < 18) return { text: '下午好，保持专注', emoji: '🎯' };
  if (h < 21) return { text: '晚上好，放松一下', emoji: '🌆' };
  return { text: '夜深了，注意休息', emoji: '🌙' };
}
