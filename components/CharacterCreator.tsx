import React, { useState } from 'react';
import { Check, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { Character } from '../types';
import { playSound, speak } from '../utils/audio';

interface CharacterCreatorProps {
  onCharacterCreated: (character: Character) => void;
  onBack: () => void;
}

const ANIMALS = [
  { emoji: '🦁', name: 'Aslan' },
  { emoji: '🐱', name: 'Kedi' },
  { emoji: '🐶', name: 'Köpek' },
  { emoji: '🐰', name: 'Tavşan' },
  { emoji: '🐻', name: 'Ayı' },
  { emoji: '🐼', name: 'Panda' },
  { emoji: '🐸', name: 'Kurbağa' },
  { emoji: '🦊', name: 'Tilki' },
];

const COLORS = [
  { id: 'red', name: 'Kırmızı', bg: 'bg-red-500', text: 'text-red-600', border: 'border-red-400' },
  { id: 'blue', name: 'Mavi', bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-400' },
  { id: 'green', name: 'Yeşil', bg: 'bg-green-500', text: 'text-green-600', border: 'border-green-400' },
  { id: 'yellow', name: 'Sarı', bg: 'bg-yellow-400', text: 'text-yellow-600', border: 'border-yellow-400' },
  { id: 'purple', name: 'Mor', bg: 'bg-purple-500', text: 'text-purple-600', border: 'border-purple-400' },
  { id: 'pink', name: 'Pembe', bg: 'bg-pink-400', text: 'text-pink-600', border: 'border-pink-300' },
];

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onCharacterCreated, onBack }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedAnimal, setSelectedAnimal] = useState<{emoji: string, name: string} | null>(null);
  const [selectedColor, setSelectedColor] = useState<typeof COLORS[0] | null>(null);

  const handleAnimalSelect = (animal: typeof ANIMALS[0]) => {
    setSelectedAnimal(animal);
    playSound('pop');
    speak(animal.name);
  };

  const handleColorSelect = (color: typeof COLORS[0]) => {
    setSelectedColor(color);
    playSound('pop');
    speak(color.name);
  };

  const handleNext = () => {
    if (step === 1 && selectedAnimal) {
      playSound('success');
      speak("Harika! Şimdi bir renk seçelim.", true);
      setStep(2);
    } else if (step === 2 && selectedColor && selectedAnimal) {
      playSound('success');
      
      const newCharacter: Character = {
        id: Date.now().toString(),
        name: `${selectedColor.name} ${selectedAnimal.name}`,
        emoji: selectedAnimal.emoji,
        color: selectedColor.bg,
        textColor: selectedColor.text,
        borderColor: selectedColor.border,
        sound: `Ben ${selectedColor.name} ${selectedAnimal.name}!`
      };

      speak(`Vay canına! ${newCharacter.name} çok havalı görünüyor!`, true, () => {
        onCharacterCreated(newCharacter);
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl p-8 flex flex-col items-center min-h-[80vh] relative overflow-hidden border-8 border-white">
        
        {/* Progress Bar */}
        <div className="flex gap-4 mb-8">
          <div className={`w-16 h-4 rounded-full transition-colors ${step >= 1 ? 'bg-purple-500' : 'bg-gray-200'}`} />
          <div className={`w-16 h-4 rounded-full transition-colors ${step >= 2 ? 'bg-purple-500' : 'bg-gray-200'}`} />
        </div>

        <h2 className="text-4xl md:text-5xl font-black text-purple-600 mb-8 text-center animate-bounce">
          {step === 1 ? "Hayvanını Seç! 🐾" : "Rengini Seç! 🎨"}
        </h2>

        {/* Content Area */}
        <div className="flex-1 w-full flex flex-col items-center justify-center">
          
          {step === 1 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pop">
              {ANIMALS.map((animal) => (
                <button
                  key={animal.name}
                  onClick={() => handleAnimalSelect(animal)}
                  className={`
                    text-8xl p-6 rounded-3xl transition-all duration-300 transform border-4
                    ${selectedAnimal?.name === animal.name 
                      ? 'bg-purple-100 border-purple-500 scale-110 shadow-xl' 
                      : 'bg-gray-50 border-transparent hover:bg-white hover:shadow-lg hover:scale-105'}
                  `}
                >
                  {animal.emoji}
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 animate-pop">
              {COLORS.map((color) => (
                <button
                  key={color.id}
                  onClick={() => handleColorSelect(color)}
                  className={`
                    w-32 h-32 md:w-40 md:h-40 rounded-full transition-all duration-300 transform border-8
                    ${color.bg}
                    ${selectedColor?.id === color.id 
                      ? 'scale-110 shadow-2xl ring-4 ring-purple-400 border-white' 
                      : 'border-white/50 hover:scale-105 opacity-90 hover:opacity-100'}
                  `}
                >
                  {/* Selected Indicator */}
                  {selectedColor?.id === color.id && (
                    <Check className="text-white w-16 h-16 mx-auto drop-shadow-lg" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Preview Area (Shows current selection) */}
        <div className="mt-8 mb-8 h-32 flex items-center justify-center">
          {(selectedAnimal || selectedColor) && (
            <div className={`
              text-8xl p-4 rounded-full shadow-lg transition-all duration-500
              ${selectedColor ? selectedColor.bg : 'bg-gray-200'}
              ${step === 2 ? 'scale-125' : 'scale-100'}
            `}>
              {selectedAnimal ? selectedAnimal.emoji : '❓'}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 w-full justify-center">
           {step === 2 && (
             <Button variant="secondary" onClick={() => setStep(1)} size="lg">
               Geri
             </Button>
           )}
           
           <Button 
             variant="primary" 
             size="xl" 
             onClick={handleNext}
             disabled={step === 1 ? !selectedAnimal : !selectedColor}
             className={`
                px-16 transition-all duration-300
                ${(step === 1 ? !selectedAnimal : !selectedColor) ? 'opacity-50 grayscale' : 'animate-pulse'}
             `}
           >
             {step === 1 ? 'Devam Et' : 'Tamamla!'} <ArrowRight />
           </Button>
        </div>

      </div>
    </div>
  );
};