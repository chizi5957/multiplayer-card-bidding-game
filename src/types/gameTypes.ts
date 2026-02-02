// Core game types and interfaces

export type Suit = '♠' | '♣' | '♥' | '♦';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number;
  id: string;
}

export type GameStatus = 'waiting' | 'ready' | 'playing' | 'revealing' | 'gameOver';

export interface PlayerInfo {
  connected: boolean;
  ready: boolean;
  lastSeen: number;
}

export interface GameState {
  gameId: string;
  status: GameStatus;
  players: {
    player1: PlayerInfo;
    player2: PlayerInfo;
  };
  currentRedCard: Card | null;
  redDeck: Card[];
  player1Hand: Card[];
  player2Hand: Card[];
  player1Played: Card | null;
  player2Played: Card | null;
  player1Score: Card[];
  player2Score: Card[];
  carriedOverCards: Card[]; // Cards carried over from tied rounds
  roundNumber: number;
  lastUpdate: number;
  createdAt: number;
}

export type PlayerRole = 'player1' | 'player2';
