// Game logic utilities

import { Card, Suit, Rank } from '../types/gameTypes';

// Card value mapping
const RANK_VALUES: Record<Rank, number> = {
  'A': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  'J': 11,
  'Q': 12,
  'K': 13,
};

const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// Generate a deck of cards for a specific suit
export function generateSuitDeck(suit: Suit): Card[] {
  return RANKS.map((rank, index) => ({
    suit,
    rank,
    value: RANK_VALUES[rank],
    id: `${suit}-${rank}-${Date.now()}-${index}`,
  }));
}

// Generate all red cards (Hearts and Diamonds)
export function generateRedDeck(): Card[] {
  const hearts = generateSuitDeck('♥');
  const diamonds = generateSuitDeck('♦');
  return shuffleDeck([...hearts, ...diamonds]);
}

// Shuffle a deck using Fisher-Yates algorithm
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Compare two cards and determine winner
// Returns 'player1', 'player2', or 'tie'
export function compareCards(card1: Card | null, card2: Card | null): 'player1' | 'player2' | 'tie' {
  if (!card1 || !card2) return 'tie';
  
  if (card1.value > card2.value) return 'player1';
  if (card2.value > card1.value) return 'player2';
  return 'tie';
}

// Calculate total score from a pile of cards
export function calculateScore(cards: Card[]): number {
  return cards.reduce((sum, card) => sum + card.value, 0);
}

// Generate a random 6-character game code
export function generateGameCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding similar-looking characters
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Get card display name
export function getCardName(card: Card): string {
  const rankName: Record<Rank, string> = {
    'A': 'Ace',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
    'J': 'Jack',
    'Q': 'Queen',
    'K': 'King',
  };
  
  const suitName: Record<Suit, string> = {
    '♠': 'Spades',
    '♣': 'Clubs',
    '♥': 'Hearts',
    '♦': 'Diamonds',
  };
  
  return `${rankName[card.rank]} of ${suitName[card.suit]}`;
}
