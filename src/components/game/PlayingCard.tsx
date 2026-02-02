// Individual playing card component

import { Card } from '../../types/gameTypes';

interface PlayingCardProps {
  card: Card;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  size?: 'small' | 'medium' | 'large';
  faceDown?: boolean;
}

export function PlayingCard({ 
  card, 
  onClick, 
  disabled = false, 
  selected = false,
  size = 'medium',
  faceDown = false
}: PlayingCardProps) {
  const isRed = card.suit === '♥' || card.suit === '♦';
  
  const sizeClasses = {
    small: 'w-12 h-16 text-xs',
    medium: 'w-16 h-24 text-base',
    large: 'w-20 h-28',
  };
  
  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };
  
  if (faceDown) {
    return (
      <div 
        className={`${sizeClasses[size]} bg-blue-600 border-2 border-blue-800 rounded-lg flex items-center justify-center shadow-md`}
        onClick={handleClick}
      >
        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-700 rounded flex items-center justify-center">
          <div className="text-white opacity-50">🂠</div>
        </div>
      </div>
    );
  }
  
  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        ${sizeClasses[size]}
        bg-white border-2 rounded-lg shadow-md
        flex flex-col items-center justify-between p-1
        transition-all duration-200
        ${!disabled && onClick ? 'hover:scale-105 hover:shadow-lg cursor-pointer active:scale-95' : 'cursor-default'}
        ${selected ? 'ring-4 ring-blue-500 scale-105' : 'border-gray-300'}
        ${disabled && onClick ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <div className={`${isRed ? 'text-red-600' : 'text-black'}`}>
        {card.rank}
      </div>
      <div className={`${isRed ? 'text-red-600' : 'text-black'}`}>
        {card.suit}
      </div>
      <div className={`${isRed ? 'text-red-600' : 'text-black'}`}>
        {card.rank}
      </div>
    </button>
  );
}
