// Game lobby for creating and joining games

import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner@2.0.3';

interface GameLobbyProps {
  onCreateGame: () => void;
  onJoinGame: (gameCode: string) => void;
}

export function GameLobby({ onCreateGame, onJoinGame }: GameLobbyProps) {
  const [gameCode, setGameCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoinGame = () => {
    const code = gameCode.trim().toUpperCase();
    if (code.length !== 6) {
      toast.error('Please enter a valid 6-character game code');
      return;
    }
    setIsJoining(true);
    onJoinGame(code);
    // Reset joining state after a delay if join fails
    setTimeout(() => setIsJoining(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-blue-600">Card Battle</h1>
          <p className="text-sm text-gray-600">
            A 2-player online card game
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="mb-3 text-blue-600">Create New Game</h2>
            <Button 
              onClick={onCreateGame} 
              className="w-full"
              size="lg"
            >
              Create Game
            </Button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              You'll get a code to share with your friend
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or</span>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-blue-600">Join Game</h2>
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Enter game code"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center uppercase tracking-wider"
              />
              <Button 
                onClick={handleJoinGame} 
                variant="outline"
                className="w-full"
                size="lg"
                disabled={isJoining || gameCode.trim().length !== 6}
              >
                {isJoining ? 'Joining...' : 'Join Game'}
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-sm text-gray-700 mb-2">How to Play:</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Player 1 gets Spades, Player 2 gets Clubs</li>
            <li>• Each round, a red card is revealed</li>
            <li>• Bid with your black card - highest wins!</li>
            <li>• Win the most valuable cards to win the game</li>
          </ul>
        </div>

        <div className="text-xs text-gray-500 text-center pt-2">
          ⚠️ Game data is stored in shared storage and visible to anyone with the game code
        </div>
      </Card>
    </div>
  );
}
