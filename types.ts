import { LucideIcon } from 'lucide-react';

export enum GameState {
  MENU = 'MENU',
  CHARACTER_CREATOR = 'CHARACTER_CREATOR', // Değiştirildi
  GAME_SELECT = 'GAME_SELECT',
  PLAYING = 'PLAYING',
}

export interface Character {
  id: string; // number yerine string (unique ID için)
  name: string;
  emoji: string;
  color: string; // Tailwind bg class
  textColor: string; // Tailwind text class
  borderColor: string; // Tailwind border class
  sound: string;
}

export interface GameDefinition {
  id: string;
  name: string;
  icon: LucideIcon;
  description: string;
  color: string;
  promptKey: string;
}

// Wheel (Çark) öğesi için yapı
export interface WheelItem {
  emoji: string;
  name: string;
  soundText: string; // "Hav hav hav!" gibi
}

// Yeni: Oyun turu verisi (AI'dan gelen JSON yapısı)
export interface GameRound {
  type: 'selection' | 'pattern' | 'difference' | 'wheel';
  
  // Standart Oyunlar İçin
  questionAudio?: string; 
  questionDisplay?: string; 
  options?: string[]; 
  correctIndex?: number; 
  feedbackSuccess?: string; 
  feedbackError?: string;

  // Çark Oyunu İçin
  wheelItems?: WheelItem[]; // Çark dilimleri
}

export interface GameSession {
  gameId: string;
  score: number;
}