import React, { useEffect, useState } from 'react';
import { Mic, Check, X, AlertCircle } from 'lucide-react';
import { Button } from './Button';
import { speak, playSound } from '../utils/audio';
import { startListening } from '../utils/speechRecognition';

interface VoiceConfirmationModalProps {
  isOpen: boolean;
  message: string; // The question to ask (e.g. "Çıkmak istiyor musun?")
  onConfirm: () => void;
  onCancel: () => void;
}

export const VoiceConfirmationModal: React.FC<VoiceConfirmationModalProps> = ({
  isOpen,
  message,
  onConfirm,
  onCancel
}) => {
  const [status, setStatus] = useState<'speaking' | 'listening' | 'processing' | 'idle'>('idle');
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setStatus('speaking');
      
      // 1. Ask the question
      speak(`${message} Evet veya Hayır de.`, true, () => {
        // 2. Start listening after speech ends
        startListeningProcess();
      });
    } else {
      setStatus('idle');
      window.speechSynthesis.cancel();
    }
  }, [isOpen, message]);

  const startListeningProcess = async () => {
    setStatus('listening');
    playSound('listening');
    
    try {
      const result = await startListening();
      setTranscript(result);
      processResponse(result);
    } catch (error) {
      console.error("Listening failed", error);
      setStatus('idle');
      // Fallback: User can use buttons
    }
  };

  const processResponse = (text: string) => {
    setStatus('processing');
    const lowerText = text.toLowerCase();
    
    const yesWords = ['evet', 'onayla', 'tamam', 'isterim', 'tabii'];
    const noWords = ['hayır', 'istemem', 'iptal', 'yok', 'kalsın'];

    if (yesWords.some(w => lowerText.includes(w))) {
      playSound('success');
      setTimeout(onConfirm, 500);
    } else if (noWords.some(w => lowerText.includes(w))) {
      playSound('pop');
      setTimeout(onCancel, 500);
    } else {
      speak("Anlamadım. Lütfen tekrar söyle veya düğmelere bas.", true);
      setStatus('idle');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-pop">
      <div className="bg-white rounded-[2rem] p-8 max-w-md w-full text-center shadow-2xl border-4 border-purple-200">
        
        <div className="mb-6">
          <AlertCircle className="w-16 h-16 text-purple-500 mx-auto mb-4" />
          <h3 className="text-2xl font-black text-gray-800 mb-2">{message}</h3>
          <p className="text-gray-500 font-medium">"Evet" veya "Hayır" diyebilirsin</p>
        </div>

        {/* Voice Feedback Animation */}
        <div className="h-24 flex items-center justify-center mb-6">
          {status === 'speaking' && (
            <div className="text-purple-500 animate-pulse font-bold text-lg">
              Sana soruyorum... 🗣️
            </div>
          )}
          {status === 'listening' && (
            <div className="relative">
              <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-20"></div>
              <div className="bg-red-500 text-white p-4 rounded-full shadow-lg relative z-10 animate-bounce">
                <Mic size={32} />
              </div>
              <p className="mt-2 text-red-500 font-bold">Dinliyorum...</p>
            </div>
          )}
          {status === 'processing' && (
            <div className="text-blue-500 font-bold text-lg animate-pulse">
              Düşünüyorum... 🤔
            </div>
          )}
          {status === 'idle' && transcript && (
             <div className="text-gray-600 bg-gray-100 px-4 py-2 rounded-lg">
               "{transcript}" duydum.
             </div>
          )}
        </div>

        {/* Manual Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button 
            variant="secondary" 
            onClick={() => { playSound('pop'); onCancel(); }}
            className="bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            <X size={24} /> Hayır
          </Button>
          <Button 
            variant="primary" 
            onClick={() => { playSound('success'); onConfirm(); }}
            className="bg-green-500 text-white hover:bg-green-600"
          >
            <Check size={24} /> Evet
          </Button>
        </div>
      </div>
    </div>
  );
};