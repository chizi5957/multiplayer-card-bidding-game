// Score pile component showing collected cards

import { Card } from '../../types/gameTypes';
import { calculateScore } from '../../utils/gameLogic';
import { PlayingCard } from './PlayingCard';

interface ScorePileProps {
  cards: Card[];
  playerName: string;
  isCurrentPlayer?: boolean;
}

export function ScorePile({ cards, playerName, isCurrentPlayer = false }: ScorePileProps) {
  const score = calculateScore(cards);
  
  return (
    <div className={`p-3 rounded-lg border-2 ${isCurrentPlayer ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-700">{playerName}</span>
        <span className="px-2 py-1 bg-white rounded border border-gray-300">
          Score: {score}
        </span>
      </div>
      
      <div className="flex flex-wrap gap-1 min-h-[60px]">
        {cards.length === 0 ? (
          <div className="text-xs text-gray-400 italic">No cards yet</div>
        ) : (
          cards.slice(-5).map((card, index) => (
            <div key={card.id} className="relative" style={{ marginLeft: index > 0 ? '-20px' : '0' }}>
              <PlayingCard card={card} size="small" disabled />
            </div>
          ))
        )}
        {cards.length > 5 && (
          <div className="flex items-center text-xs text-gray-500 ml-1">
            +{cards.length - 5} more
          </div>
        )}
      </div>
    </div>
  );
}
