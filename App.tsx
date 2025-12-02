import React, { useState } from 'react';
import { Play, Star, Trophy, ArrowLeft } from 'lucide-react';
import { GameState, Character, GameDefinition } from './types';
import { GAMES } from './constants';
import { Button } from './components/Button';
import { GameView } from './components/GameView';
import { CharacterCreator } from './components/CharacterCreator';
import { speak, playSound } from './utils/audio';
import { VoiceConfirmationModal } from './components/VoiceConfirmationModal';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameDefinition | null>(null);
  const [score, setScore] = useState(0);

  // Confirmation State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, message: '', onConfirm: () => {} });

  const handleCharacterCreated = (char: Character) => {
    setSelectedCharacter(char);
    // speak handled in component
    setGameState(GameState.GAME_SELECT);
  };

  const handleGameSelect = (game: GameDefinition) => {
    setSelectedGame(game);
    playSound('pop');
    speak(`${game.name} oyununu seçtin! Yükleniyor...`, true, () => {
      setGameState(GameState.PLAYING);
    });
  };

  const handleAddScore = (points: number) => {
    setScore(prev => prev + points);
    playSound('success');
  };

  // --- Navigation with Confirmation ---

  const requestNavigateToMenu = () => {
    playSound('pop');
    setConfirmModal({
      isOpen: true,
      message: "Ana ekrana dönelim mi?",
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        speak("Ana ekrana dönüyoruz!", true);
        setGameState(GameState.MENU);
      }
    });
  };

  const requestNavigateToCharacterCreator = () => {
    playSound('pop');
    setConfirmModal({
      isOpen: true,
      message: "Karakteri değiştirelim mi?",
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        speak("Tamam, yeni bir karakter tasarlayalım!", true);
        setGameState(GameState.CHARACTER_CREATOR);
      }
    });
  };

  const navigateToGameSelect = () => {
    speak("Oyun seçme ekranına dönüyoruz.", true);
    setGameState(GameState.GAME_SELECT);
  };

  // --- SCREENS ---

  if (gameState === GameState.MENU) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 flex flex-col items-center justify-center p-4 text-center overflow-hidden relative">
        <div className="absolute top-10 left-10 text-8xl opacity-20 animate-wiggle">🎨</div>
        <div className="absolute bottom-20 right-10 text-8xl opacity-20 animate-bounce-slow">🧩</div>
        <div className="absolute top-1/2 left-5 text-6xl opacity-10 animate-spin-slow">⭐</div>
        
        <h1 className="text-7xl md:text-9xl font-black text-white mb-6 drop-shadow-[0_8px_8px_rgba(0,0,0,0.3)] tracking-wider">
          BİLSEM<br/>KIDS
        </h1>
        <p className="text-2xl text-white mb-12 font-bold bg-white/20 px-8 py-3 rounded-full backdrop-blur-sm shadow-lg">
          Eğlenerek Öğren! 🚀
        </p>
        
        <Button 
          variant="primary" 
          size="xl" 
          onClick={() => {
            playSound('click');
            speak('Hoşgeldin! Hadi kendi karakterini tasarla!');
            setGameState(GameState.CHARACTER_CREATOR);
          }}
          icon={<Play size={48} className="fill-current" />}
          className="shadow-[0_10px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.3)]"
        >
          OYNA
        </Button>

        <div className="mt-16 flex gap-6">
           {[1,2,3].map(i => (
             <Star key={i} className="text-yellow-300 animate-pulse drop-shadow-lg" size={48} style={{ animationDelay: `${i*0.2}s`}} fill="currentColor" />
           ))}
        </div>
      </div>
    );
  }

  if (gameState === GameState.CHARACTER_CREATOR) {
    return (
      <>
        <CharacterCreator 
          onCharacterCreated={handleCharacterCreated}
          onBack={requestNavigateToMenu}
        />
        <VoiceConfirmationModal 
          isOpen={confirmModal.isOpen}
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={() => setConfirmModal(prev => ({...prev, isOpen: false}))}
        />
      </>
    );
  }

  if (gameState === GameState.GAME_SELECT) {
    return (
      <div className={`min-h-screen bg-gradient-to-br from-orange-300 to-yellow-300 p-6 flex flex-col`}>
        <div className="flex justify-between items-center mb-6 max-w-6xl mx-auto w-full">
          {/* Character Badge */}
          <div className={`flex items-center gap-4 ${selectedCharacter?.color} px-4 py-2 rounded-full shadow-lg border-4 border-white`}>
            <span className="text-4xl">{selectedCharacter?.emoji}</span>
            <span className="text-xl font-bold text-white hidden md:block">{selectedCharacter?.name}</span>
          </div>
          
          <div className="bg-white px-6 py-2 rounded-full shadow-lg border-b-4 border-gray-200 flex items-center gap-3">
            <Trophy className="text-yellow-500 fill-current" size={32} />
            <span className="text-3xl font-black text-gray-800">{score}</span>
          </div>
        </div>

        <h2 className="text-4xl md:text-5xl font-black text-white text-center mb-8 drop-shadow-md">
          Ne Oynayalım? 🎯
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto w-full pb-8">
          {GAMES.map((game) => {
            const Icon = game.icon;
            return (
              <button
                key={game.id}
                onClick={() => handleGameSelect(game)}
                className={`${game.color} text-white p-6 rounded-[2.5rem] shadow-[0_12px_0_rgba(0,0,0,0.15)] active:shadow-none active:translate-y-3 hover:-translate-y-1 transition-all duration-200 border-4 border-white/30 flex flex-col items-center text-center h-full min-h-[250px] justify-center`}
              >
                <div className="bg-white/20 p-6 rounded-full mb-6 ring-4 ring-white/30">
                  <Icon size={56} strokeWidth={2.5} />
                </div>
                <h3 className="text-3xl font-black mb-2">{game.name}</h3>
                <p className="font-bold opacity-90 text-lg leading-tight">{game.description}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-auto flex justify-center pb-6">
           <Button variant="primary" onClick={requestNavigateToCharacterCreator} className="!bg-white !text-orange-500">
             Karakteri Düzenle
           </Button>
        </div>

        <VoiceConfirmationModal 
          isOpen={confirmModal.isOpen}
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={() => setConfirmModal(prev => ({...prev, isOpen: false}))}
        />
      </div>
    );
  }

  if (gameState === GameState.PLAYING && selectedGame && selectedCharacter) {
    return (
      <GameView 
        game={selectedGame}
        character={selectedCharacter}
        onBack={navigateToGameSelect}
        addScore={handleAddScore}
      />
    );
  }

  return null;
}

export default App;