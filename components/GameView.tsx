import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Volume2, XCircle, CheckCircle, RotateCw } from 'lucide-react';
import { GameDefinition, Character, GameRound } from '../types';
import { generateGameRound } from '../services/geminiService';
import { Button } from './Button';
import { speak, playSound } from '../utils/audio';
import { VoiceConfirmationModal } from './VoiceConfirmationModal';

interface GameViewProps {
  game: GameDefinition;
  character: Character;
  onBack: () => void;
  addScore: (points: number) => void;
}

export const GameView: React.FC<GameViewProps> = ({ game, character, onBack, addScore }) => {
  const [roundData, setRoundData] = useState<GameRound | null>(null);
  const [loading, setLoading] = useState(true);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  
  // Standard Game State
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);

  // Wheel Game State
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelResult, setWheelResult] = useState<number | null>(null);
  
  // Load new round
  const loadRound = async () => {
    setLoading(true);
    setSelectedOption(null);
    setIsCorrect(null);
    setWheelResult(null);
    
    try {
      const data = await generateGameRound(game.promptKey);
      setRoundData(data);
      setLoading(false);
      
      // Auto-speak question
      if (data.questionAudio) {
        setTimeout(() => speak(data.questionAudio!), 500);
      }
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRound();
  }, [game.promptKey]);

  // --- STANDARD GAME LOGIC ---
  const handleOptionClick = (index: number) => {
    if (loading || isCorrect === true || !roundData || !roundData.options) return;

    setSelectedOption(index);

    if (index === roundData.correctIndex) {
      setIsCorrect(true);
      playSound('success');
      speak(roundData.feedbackSuccess || "Harika!");
      addScore(10);
      setStreak(s => s + 1);
      setTimeout(() => loadRound(), 2500);
    } else {
      setIsCorrect(false);
      playSound('pop');
      speak(roundData.feedbackError || "Tekrar dene bakalım!");
      setStreak(0);
      setTimeout(() => {
        setIsCorrect(null);
        setSelectedOption(null);
      }, 1000);
    }
  };

  // --- WHEEL GAME LOGIC ---
  const spinWheel = () => {
    if (isSpinning || !roundData?.wheelItems) return;

    setIsSpinning(true);
    setWheelResult(null);
    playSound('listening'); // Mechanical sound start

    const segmentCount = roundData.wheelItems.length;
    const segmentAngle = 360 / segmentCount;
    
    // 1. Decide the winner beforehand
    const winningIndex = Math.floor(Math.random() * segmentCount);
    
    // 2. Calculate rotation to land exactly on winningIndex
    // If the pointer is at top (0deg), and item 0 starts at 0deg.
    // Item `i` is at `i * segmentAngle`.
    // To bring item `i` to top, we need to rotate `- (i * segmentAngle)`.
    // We also add randomness for full spins (5-10 spins).
    const fullSpins = 360 * (5 + Math.floor(Math.random() * 3));
    const targetAngle = fullSpins - (winningIndex * segmentAngle); 

    setWheelRotation(targetAngle);

    // Stop time (must match CSS transition duration)
    setTimeout(() => {
      setIsSpinning(false);
      setWheelResult(winningIndex);
      
      const winningItem = roundData.wheelItems![winningIndex];
      playSound('success');
      speak(`İşte ${winningItem.name}! ${winningItem.soundText}`, true);
      addScore(5);
    }, 4000); 
  };
  
  const handleExitClick = () => {
    playSound('pop');
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    playSound('click');
    onBack();
  };

  // --- RENDER HELPERS ---

  const renderWheel = () => {
    if (!roundData?.wheelItems) return null;
    
    const items = roundData.wheelItems;
    const colors = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F472B6', '#FCD34D', '#4ADE80'];
    const angle = 360 / items.length;

    return (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <div className="relative w-80 h-80 md:w-96 md:h-96">
          {/* Pointer */}
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-20 text-red-600 drop-shadow-xl text-5xl">
             ▼
          </div>

          {/* Wheel Container */}
          <div 
            className="w-full h-full rounded-full border-8 border-white shadow-2xl relative overflow-hidden transition-transform ease-out"
            style={{ 
              transform: `rotate(${wheelRotation}deg)`,
              transitionDuration: '4000ms'
            }}
          >
            {/* Background Slices */}
             <div 
               className="absolute inset-0 rounded-full -z-10"
               style={{
                 background: `conic-gradient(${items.map((_, i) => 
                   `${colors[i % colors.length]} ${i * (360/items.length)}deg ${(i+1) * (360/items.length)}deg`
                 ).join(', ')})`
               }}
             />

             {/* Separator Lines */}
             {items.map((_, i) => (
               <div 
                 key={`line-${i}`}
                 className="absolute top-0 left-1/2 w-1 h-1/2 bg-white origin-bottom"
                 style={{ transform: `rotate(${i * angle}deg)` }}
               />
             ))}

             {/* Icons */}
             {items.map((item, index) => (
               <div
                 key={index}
                 className="absolute top-0 left-1/2 -ml-8 h-1/2 w-16 origin-bottom pt-6 flex justify-center"
                 style={{ 
                   transform: `rotate(${index * angle + (angle/2)}deg)` // Center in slice
                 }}
               >
                 <div className="text-5xl filter drop-shadow-md">
                   {item.emoji}
                 </div>
               </div>
             ))}
          </div>

          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white rounded-full shadow-lg z-10 flex items-center justify-center border-4 border-gray-100">
             <div className="w-12 h-12 bg-yellow-400 rounded-full animate-pulse border-4 border-yellow-200"></div>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-12 flex flex-col items-center gap-6 h-48 justify-end">
          {!wheelResult && (
            <Button 
              variant="secondary" 
              size="xl" 
              onClick={spinWheel} 
              disabled={isSpinning}
              className={`shadow-xl ${isSpinning ? 'opacity-50 cursor-not-allowed' : 'animate-bounce'}`}
              icon={<RotateCw size={32} className={isSpinning ? 'animate-spin' : ''} />}
            >
              {isSpinning ? 'Dönüyor...' : 'ÇEVİR!'}
            </Button>
          )}

          {/* Result Card */}
          {wheelResult !== null && roundData.wheelItems && (
            <div className="bg-white p-6 rounded-[2rem] shadow-2xl animate-pop flex flex-col items-center border-4 border-yellow-400 min-w-[300px]">
              <div className="text-8xl mb-2 animate-bounce">
                {roundData.wheelItems[wheelResult].emoji}
              </div>
              <h3 className="text-3xl font-black text-purple-600 mb-1">
                {roundData.wheelItems[wheelResult].name}
              </h3>
              <Button onClick={spinWheel} className="mt-2" size="sm">
                Tekrar Çevir
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${game.color} flex flex-col relative overflow-hidden`}>
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 text-9xl opacity-10 animate-spin-slow">⚙️</div>
        <div className="absolute bottom-10 right-10 text-9xl opacity-10 animate-bounce">🧩</div>
      </div>

      {/* Header */}
      <div className="bg-white/20 p-4 backdrop-blur-md flex justify-between items-center shadow-lg z-10">
        <Button variant="primary" size="sm" onClick={handleExitClick} icon={<ArrowLeft size={24} />}>
          Çıkış
        </Button>
        <div className="flex items-center gap-3 bg-white px-6 py-2 rounded-full shadow-md">
           <span className="text-3xl animate-bounce">{character.emoji}</span>
           {streak > 1 && (
             <span className="text-orange-500 font-black text-xl flex items-center gap-1 animate-pulse">
               {streak}x 🔥
             </span>
           )}
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 max-w-4xl mx-auto w-full">
        
        {loading ? (
          <div className="flex flex-col items-center">
             <div className="text-6xl animate-bounce mb-4">🤔</div>
             <p className="text-white text-2xl font-bold animate-pulse">Oyun hazırlanıyor...</p>
          </div>
        ) : roundData ? (
          <>
            {/* Conditional Rendering based on Game Type */}
            {roundData.type === 'wheel' ? (
              renderWheel()
            ) : (
              /* STANDARD GRID GAME */
              <>
                <div className="bg-white rounded-[3rem] p-8 mb-8 text-center shadow-[0_10px_0_rgba(0,0,0,0.1)] w-full relative animate-pop">
                  <button 
                    onClick={() => speak(roundData.questionAudio || "")}
                    className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 p-4 rounded-full shadow-lg transition-transform active:scale-95"
                  >
                    <Volume2 size={32} />
                  </button>
                  
                  <div className="mt-6 text-2xl font-bold text-gray-500 mb-2">
                    {roundData.questionAudio}
                  </div>
                  
                  <div className="text-8xl md:text-9xl font-black py-4 tracking-widest filter drop-shadow-md">
                    {roundData.questionDisplay}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 md:gap-8 w-full">
                  {roundData.options?.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isWinner = isCorrect === true && isSelected;
                    const isLoser = isCorrect === false && isSelected;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionClick(idx)}
                        disabled={isCorrect === true}
                        className={`
                          relative group h-32 md:h-48 rounded-[2rem] text-6xl md:text-8xl flex items-center justify-center 
                          shadow-[0_8px_0_rgba(0,0,0,0.2)] transition-all duration-200 
                          active:shadow-none active:translate-y-2 hover:-translate-y-1 border-4 
                          ${isWinner 
                            ? 'bg-green-400 border-green-500 scale-105 rotate-3' 
                            : isLoser 
                              ? 'bg-red-400 border-red-500 shake' 
                              : 'bg-white border-white hover:border-yellow-300'}
                        `}
                      >
                        <span className={`transform transition-transform ${isWinner ? 'animate-bounce' : 'group-hover:scale-110'}`}>
                          {option}
                        </span>
                        
                        {isWinner && (
                          <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 rounded-[2rem]">
                            <CheckCircle className="text-white w-16 h-16 drop-shadow-lg" />
                          </div>
                        )}
                        {isLoser && (
                          <div className="absolute inset-0 flex items-center justify-center bg-red-500/20 rounded-[2rem]">
                            <XCircle className="text-white w-16 h-16 drop-shadow-lg" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="text-white text-xl">Bir hata oluştu.</div>
        )}
      </div>

      <VoiceConfirmationModal 
        isOpen={showExitConfirm}
        message="Oyundan çıkalım mı?"
        onConfirm={confirmExit}
        onCancel={() => setShowExitConfirm(false)}
      />
    </div>
  );
};