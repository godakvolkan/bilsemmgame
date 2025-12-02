export const speak = (text: string, priority: boolean = true, onEnd?: () => void) => {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }
  
  // Eğer öncelikli ise (örn: yeni bir soru veya uyarı), önceki konuşmayı durdur
  if (priority) {
    window.speechSynthesis.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.9; // Çocuklar için biraz yavaş
  utterance.pitch = 1.1; // Daha neşeli ve çocuksu bir ton
  
  // Hata yönetimi
  utterance.onerror = (event) => {
    console.error('Speech synthesis error', event);
    if (onEnd) onEnd();
  };

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
};

export const playSound = (type: 'success' | 'click' | 'pop' | 'listening') => {
  let url = '';
  switch (type) {
    case 'success':
      url = 'https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3';
      break;
    case 'click':
      url = 'https://assets.mixkit.co/sfx/preview/mixkit-modern-technology-select-3124.mp3';
      break;
    case 'pop':
      url = 'https://assets.mixkit.co/sfx/preview/mixkit-positive-interface-beep-221.mp3';
      break;
    case 'listening':
      url = 'https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-click-900.mp3';
      break;
  }
  
  if (url) {
    const audio = new Audio(url);
    audio.volume = 0.3;
    audio.play().catch(() => {});
  }
};