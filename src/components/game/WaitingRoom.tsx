// Waiting room shown after creating a game

import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface WaitingRoomProps {
  gameCode: string;
  playerRole: 'player1' | 'player2';
  opponentConnected: boolean;
  onCancel: () => void;
}

export function WaitingRoom({ gameCode, playerRole, opponentConnected, onCancel }: WaitingRoomProps) {
  const copyGameCode = async () => {
    try {
      // Try modern Clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(gameCode);
        toast.success('Game code copied to clipboard!');
        return;
      }
    } catch (err) {
      // Clipboard API failed, try fallback
    }
    
    // Fallback: Create a temporary textarea
    try {
      const textarea = document.createElement('textarea');
      textarea.value = gameCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, gameCode.length);
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      if (successful) {
        toast.success('Game code copied to clipboard!');
      } else {
        toast.info(`Code: ${gameCode} - Please copy manually`);
      }
    } catch (err) {
      // If all else fails, show the code in a toast
      toast.info(`Code: ${gameCode} - Please copy manually`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-blue-600">
            {opponentConnected ? 'Opponent Joined!' : 'Waiting for Opponent...'}
          </h2>
          {!opponentConnected && (
            <div className="flex justify-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Your Game Code:</p>
            <div className="text-3xl tracking-wider bg-gray-100 py-3 px-4 rounded-lg border-2 border-gray-300">
              {gameCode}
            </div>
          </div>

          <Button
            onClick={copyGameCode}
            variant="outline"
            className="w-full"
            size="lg"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Game Code
          </Button>
        </div>

        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
          <p className="text-sm text-gray-700">
            <span className="text-gray-900">You are: </span>
            Player {playerRole === 'player1' ? '1 (♠ Spades)' : '2 (♣ Clubs)'}
          </p>
        </div>

        {!opponentConnected && (
          <div className="text-sm text-gray-600 text-center space-y-1">
            <p>Share this code with your friend</p>
            <p>They can join by entering the code on the home screen</p>
          </div>
        )}

        {opponentConnected && (
          <div className="text-center space-y-2">
            <p className="text-green-600">✓ Both players connected</p>
            <p className="text-sm text-gray-600">Game will start shortly...</p>
          </div>
        )}

        <Button
          onClick={onCancel}
          variant="ghost"
          className="w-full"
        >
          Cancel Game
        </Button>
      </Card>
    </div>
  );
}
