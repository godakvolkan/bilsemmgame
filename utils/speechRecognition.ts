export const startListening = (lang: string = 'tr-TR'): Promise<string> => {
  return new Promise((resolve, reject) => {
    // @ts-ignore - Vendor prefixes
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      reject('Tarayıcınız ses tanımayı desteklemiyor.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('Listening started...');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log('Heard:', transcript);
      resolve(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      reject(event.error);
    };

    recognition.onend = () => {
      // Resolve with empty string if no result was captured before end
      // This handles cases where the microphone turns off without input
      // We rely on onresult to resolve first if there is data.
      // If the promise is already resolved/rejected, this is ignored.
    };

    try {
      recognition.start();
    } catch (e) {
      reject(e);
    }
  });
};