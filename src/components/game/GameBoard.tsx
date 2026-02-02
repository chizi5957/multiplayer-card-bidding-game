// Main game board component

import { useState, useEffect } from 'react';
import { GameState, Card as CardType, PlayerRole } from '../../types/gameTypes';
import { PlayingCard } from './PlayingCard';
import { ScorePile } from './ScorePile';
import { ConnectionStatus } from './ConnectionStatus';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Loader2 } from 'lucide-react';
import { compareCards, getCardName } from '../../utils/gameLogic';

interface GameBoardProps {
  gameState: GameState;
  playerRole: PlayerRole;
  onPlayCard: (card: CardType) => void;
  onNewGame: () => void;
}

export function GameBoard({ gameState, playerRole, onPlayCard, onNewGame }: GameBoardProps) {
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  const [revealAnimation, setRevealAnimation] = useState(false);

  const isPlayer1 = playerRole === 'player1';
  const myHand = isPlayer1 ? gameState.player1Hand : gameState.player2Hand;
  const myScore = isPlayer1 ? gameState.player1Score : gameState.player2Score;
  const opponentScore = isPlayer1 ? gameState.player2Score : gameState.player1Score;
  const myPlayedCard = isPlayer1 ? gameState.player1Played : gameState.player2Played;
  const opponentPlayedCard = isPlayer1 ? gameState.player2Played : gameState.player1Played;
  const opponentHand = isPlayer1 ? gameState.player2Hand : gameState.player1Hand;

  const hasPlayedThisRound = myPlayedCard !== null;
  const opponentHasPlayed = opponentPlayedCard !== null;
  const bothPlayed = hasPlayedThisRound && opponentHasPlayed;
  const isRevealing = gameState.status === 'revealing';
  const isGameOver = gameState.status === 'gameOver';

  // Trigger reveal animation
  useEffect(() => {
    if (isRevealing) {
      setRevealAnimation(true);
      const timer = setTimeout(() => setRevealAnimation(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isRevealing]);

  const handleCardClick = (card: CardType) => {
    if (hasPlayedThisRound || isRevealing || isGameOver) return;
    setSelectedCard(card);
  };

  const handleConfirmPlay = () => {
    if (selectedCard) {
      onPlayCard(selectedCard);
      setSelectedCard(null);
    }
  };

  // Determine round winner for display
  let roundWinner: 'player1' | 'player2' | 'tie' | null = null;
  if (isRevealing && gameState.player1Played && gameState.player2Played) {
    roundWinner = compareCards(gameState.player1Played, gameState.player2Played);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-500 p-2 sm:p-4">
      <div className="max-w-4xl mx-auto space-y-3">
        {/* Header */}
        <div className="bg-white rounded-lg p-3 shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs text-gray-500">Game Code: {gameState.gameId}</div>
            <div className="text-xs text-gray-600">Round {gameState.roundNumber} of 13</div>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionStatus />
            <Button onClick={onNewGame} variant="outline" size="sm">
              New Game
            </Button>
          </div>
        </div>

        {/* Status Banner */}
        {!isGameOver && (
          <div className="bg-white rounded-lg p-3 shadow-lg text-center">
            {!hasPlayedThisRound && !isRevealing && (
              <Badge variant="default" className="text-sm py-1 px-3">
                Your Turn - Select a Card
              </Badge>
            )}
            {hasPlayedThisRound && !bothPlayed && !isRevealing && (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-sm text-gray-600">Waiting for opponent...</span>
              </div>
            )}
            {isRevealing && roundWinner && (
              <div className={`text-base ${revealAnimation ? 'animate-pulse' : ''}`}>
                {roundWinner === 'tie' ? (
                  <span className="text-orange-600">It's a Tie! Card carried over to next round...</span>
                ) : (
                  <span className={roundWinner === playerRole ? 'text-green-600' : 'text-red-600'}>
                    {roundWinner === playerRole ? 'You Win This Round!' : 'Opponent Wins This Round!'}
                    {gameState.carriedOverCards.length > 0 && (
                      <span className="block text-sm mt-1">
                        + {gameState.carriedOverCards.length} carried over card{gameState.carriedOverCards.length > 1 ? 's' : ''}!
                      </span>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Game Over Banner */}
        {isGameOver && (
          <div className="bg-white rounded-lg p-4 shadow-lg text-center space-y-2">
            <h2 className="text-blue-600">Game Over!</h2>
            {myScore.length + opponentScore.length > 0 && (
              <div>
                {myScore.reduce((sum, c) => sum + c.value, 0) > opponentScore.reduce((sum, c) => sum + c.value, 0) ? (
                  <p className="text-green-600">You Win! 🎉</p>
                ) : myScore.reduce((sum, c) => sum + c.value, 0) < opponentScore.reduce((sum, c) => sum + c.value, 0) ? (
                  <p className="text-red-600">You Lose</p>
                ) : (
                  <p className="text-gray-600">It's a Tie!</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Opponent's Score */}
        <ScorePile 
          cards={opponentScore} 
          playerName={`Opponent (${isPlayer1 ? '♣ Clubs' : '♠ Spades'})`}
        />

        {/* Center Play Area */}
        <div className="bg-white rounded-lg p-4 shadow-lg">
          <div className="grid grid-cols-3 gap-4 items-center">
            {/* Opponent's Card */}
            <div className="flex flex-col items-center gap-2">
              <div className="text-xs text-gray-500">Opponent</div>
              {opponentPlayedCard && isRevealing ? (
                <PlayingCard card={opponentPlayedCard} size="medium" />
              ) : opponentHasPlayed ? (
                <div className="w-16 h-24 bg-blue-600 border-2 border-blue-800 rounded-lg shadow-md flex items-center justify-center">
                  <div className="text-white">?</div>
                </div>
              ) : (
                <div className="w-16 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-xs text-gray-400 text-center">Waiting</div>
                </div>
              )}
            </div>

            {/* Red Card */}
            <div className="flex flex-col items-center gap-2">
              <div className="text-xs text-gray-500">Prize Card{gameState.carriedOverCards.length > 0 ? 's' : ''}</div>
              <div className="relative">
                {/* Show stacked carried-over cards behind */}
                {gameState.carriedOverCards.length > 0 && (
                  <>
                    {gameState.carriedOverCards.slice(0, 3).map((_, index) => (
                      <div
                        key={index}
                        className="absolute w-20 h-28 bg-gradient-to-br from-red-400 to-pink-500 border-2 border-red-600 rounded-lg shadow-md"
                        style={{
                          top: `-${(index + 1) * 3}px`,
                          left: `${(index + 1) * 3}px`,
                          zIndex: -index - 1,
                        }}
                      />
                    ))}
                  </>
                )}
                {/* Current red card */}
                {gameState.currentRedCard ? (
                  <PlayingCard card={gameState.currentRedCard} size="large" />
                ) : (
                  <div className="w-20 h-28 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <div className="text-xs text-gray-400 text-center">Next</div>
                  </div>
                )}
              </div>
              {gameState.currentRedCard && (
                <div className="text-xs text-gray-600 text-center">
                  Value: {gameState.currentRedCard.value}
                  {gameState.carriedOverCards.length > 0 && (
                    <div className="text-orange-600 mt-1">
                      + {gameState.carriedOverCards.length} carried over (Total: {gameState.currentRedCard.value + gameState.carriedOverCards.reduce((sum, c) => sum + c.value, 0)})
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Your Card */}
            <div className="flex flex-col items-center gap-2">
              <div className="text-xs text-gray-500">Your Card</div>
              {myPlayedCard && isRevealing ? (
                <PlayingCard card={myPlayedCard} size="medium" />
              ) : hasPlayedThisRound ? (
                <div className="w-16 h-24 bg-green-600 border-2 border-green-800 rounded-lg shadow-md flex items-center justify-center">
                  <div className="text-white">✓</div>
                </div>
              ) : selectedCard ? (
                <PlayingCard card={selectedCard} size="medium" selected />
              ) : (
                <div className="w-16 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-xs text-gray-400 text-center">Select</div>
                </div>
              )}
            </div>
          </div>

          {/* Confirm Button */}
          {selectedCard && !hasPlayedThisRound && !isRevealing && (
            <div className="mt-4 space-y-2">
              <Button 
                onClick={handleConfirmPlay}
                className="w-full"
                size="lg"
              >
                Play {getCardName(selectedCard)}
              </Button>
              <Button 
                onClick={() => setSelectedCard(null)}
                variant="ghost"
                className="w-full"
                size="sm"
              >
                Change Selection
              </Button>
            </div>
          )}
        </div>

        {/* Your Score */}
        <ScorePile 
          cards={myScore} 
          playerName={`You (${isPlayer1 ? '♠ Spades' : '♣ Clubs'})`}
          isCurrentPlayer
        />

        {/* Your Hand */}
        <div className="bg-white rounded-lg p-4 shadow-lg">
          <div className="text-sm text-gray-600 mb-3">
            Your Hand ({myHand.length} cards remaining)
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {myHand.map((card) => (
              <PlayingCard
                key={card.id}
                card={card}
                onClick={() => handleCardClick(card)}
                disabled={hasPlayedThisRound || isRevealing || isGameOver}
                selected={selectedCard?.id === card.id}
                size="medium"
              />
            ))}
          </div>
        </div>

        {/* Opponent's Hand Count */}
        <div className="bg-white rounded-lg p-3 shadow-lg text-center text-sm text-gray-600">
          Opponent has {opponentHand.length} cards remaining
        </div>
      </div>
    </div>
  );
}
