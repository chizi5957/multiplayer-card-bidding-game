// Main application component

import { useState, useEffect, useRef } from 'react';
import { GameLobby } from './components/game/GameLobby';
import { WaitingRoom } from './components/game/WaitingRoom';
import { GameBoard } from './components/game/GameBoard';
import { GameState, PlayerRole, Card } from './types/gameTypes';
import { 
  generateGameCode, 
  generateSuitDeck, 
  generateRedDeck,
  compareCards 
} from './utils/gameLogic';
import {
  saveGameState,
  loadGameState,
  savePlayerGameId,
  getPlayerGameId,
  savePlayerRole,
  getPlayerRole,
  clearLocalGameData
} from './utils/storageSync';
import { toast } from 'sonner@2.0.3';
import { Toaster } from './components/ui/sonner';

type AppState = 'lobby' | 'waiting' | 'playing';

export default function App() {
  const [appState, setAppState] = useState<AppState>('lobby');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerRole, setPlayerRole] = useState<PlayerRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pollingInterval = useRef<NodeJS.Timeout | null>(null);

  // Initialize - check if player has an active game
  useEffect(() => {
    const initialize = async () => {
      try {
        const savedGameId = await getPlayerGameId();
        const savedRole = await getPlayerRole();
        
        if (savedGameId && savedRole) {
          const state = await loadGameState(savedGameId);
          if (state && state.status !== 'gameOver') {
            setGameState(state);
            setPlayerRole(savedRole);
            
            if (state.status === 'waiting' || state.status === 'ready') {
              setAppState('waiting');
            } else {
              setAppState('playing');
            }
            
            startPolling(savedGameId);
          } else {
            await clearLocalGameData();
          }
        }
      } catch (error) {
        console.error('Error during initialization:', error);
        toast.error('Error loading game data. Please try again.');
      }
      
      setIsLoading(false);
    };

    initialize();

    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, []);

  // Start polling for game state updates
  const startPolling = (gameId: string) => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
    }

    pollingInterval.current = setInterval(async () => {
      try {
        const updatedState = await loadGameState(gameId);
        if (updatedState) {
          setGameState(updatedState);
          
          // Update app state based on game state
          if (updatedState.status === 'waiting' || updatedState.status === 'ready') {
            setAppState('waiting');
          } else if (updatedState.status === 'playing' || updatedState.status === 'revealing') {
            setAppState('playing');
          } else if (updatedState.status === 'gameOver') {
            setAppState('playing'); // Stay on game board to show final scores
          }
        }
      } catch (error) {
        console.error('Error polling game state:', error);
        // Continue polling despite errors - don't want to stop the game
      }
    }, 1500); // Poll every 1.5 seconds
  };

  // Create a new game
  const handleCreateGame = async () => {
    const gameCode = generateGameCode();
    const now = Date.now();

    const newGameState: GameState = {
      gameId: gameCode,
      status: 'waiting',
      players: {
        player1: { connected: true, ready: true, lastSeen: now },
        player2: { connected: false, ready: false, lastSeen: 0 },
      },
      currentRedCard: null,
      redDeck: generateRedDeck(),
      player1Hand: generateSuitDeck('♠'),
      player2Hand: generateSuitDeck('♣'),
      player1Played: null,
      player2Played: null,
      player1Score: [],
      player2Score: [],
      carriedOverCards: [],
      roundNumber: 1,
      lastUpdate: now,
      createdAt: now,
    };

    await saveGameState(newGameState);
    await savePlayerGameId(gameCode);
    await savePlayerRole('player1');

    setGameState(newGameState);
    setPlayerRole('player1');
    setAppState('waiting');
    startPolling(gameCode);

    toast.success(`Game created! Code: ${gameCode}`);
  };

  // Join an existing game
  const handleJoinGame = async (gameCode: string) => {
    const existingState = await loadGameState(gameCode);

    if (!existingState) {
      toast.error('Game not found. Please check the code.');
      return;
    }

    if (existingState.players.player2.connected) {
      toast.error('Game is full. Please create a new game.');
      return;
    }

    const now = Date.now();
    const updatedState: GameState = {
      ...existingState,
      players: {
        ...existingState.players,
        player2: { connected: true, ready: true, lastSeen: now },
      },
      status: 'ready',
      lastUpdate: now,
    };

    // Draw first red card
    if (updatedState.redDeck.length > 0) {
      updatedState.currentRedCard = updatedState.redDeck[0];
      updatedState.redDeck = updatedState.redDeck.slice(1);
      updatedState.status = 'playing';
    }

    await saveGameState(updatedState);
    await savePlayerGameId(gameCode);
    await savePlayerRole('player2');

    setGameState(updatedState);
    setPlayerRole('player2');
    setAppState('playing');
    startPolling(gameCode);

    toast.success('Joined game successfully!');
  };

  // Handle playing a card
  const handlePlayCard = async (card: Card) => {
    if (!gameState || !playerRole) return;

    const now = Date.now();
    const isPlayer1 = playerRole === 'player1';

    // Update played card
    const updatedState: GameState = {
      ...gameState,
      [isPlayer1 ? 'player1Played' : 'player2Played']: card,
      [isPlayer1 ? 'player1Hand' : 'player2Hand']: 
        (isPlayer1 ? gameState.player1Hand : gameState.player2Hand).filter(c => c.id !== card.id),
      lastUpdate: now,
    };

    // Update player's last seen
    updatedState.players[playerRole].lastSeen = now;

    // Check if both players have played
    const bothPlayed = (isPlayer1 ? updatedState.player2Played : updatedState.player1Played) !== null;

    if (bothPlayed) {
      // Resolve the round
      await resolveRound(updatedState);
    } else {
      await saveGameState(updatedState);
      setGameState(updatedState);
    }
  };

  // Resolve the round after both players have played
  const resolveRound = async (state: GameState) => {
    if (!state.player1Played || !state.player2Played || !state.currentRedCard) return;

    // Set to revealing state first
    const revealingState: GameState = {
      ...state,
      status: 'revealing',
      lastUpdate: Date.now(),
    };
    await saveGameState(revealingState);
    setGameState(revealingState);

    // Wait for reveal animation
    await new Promise(resolve => setTimeout(resolve, 2500));

    const winner = compareCards(state.player1Played, state.player2Played);
    let nextState = { ...state };

    if (winner === 'tie') {
      // Check if this is the final round (round 13)
      const isFinalRound = nextState.roundNumber === 13;
      
      if (isFinalRound) {
        // Final round tie - discard all tied cards and end game
        toast.info('Final round tie! Tied cards discarded. Winner determined by score.');
        nextState = await prepareNextRound(nextState);
      } else {
        // Carry over the current red card to the next round
        nextState.carriedOverCards = [...nextState.carriedOverCards, nextState.currentRedCard];
        
        // Draw a new red card for the next round
        if (nextState.redDeck.length > 0) {
          const newRedCard = nextState.redDeck[0];
          nextState.redDeck = nextState.redDeck.slice(1);
          nextState.currentRedCard = newRedCard;
          nextState.player1Played = null;
          nextState.player2Played = null;
          nextState.roundNumber += 1;
          nextState.status = 'playing';
          
          const carriedCount = nextState.carriedOverCards.length;
          toast.info(`Tie! ${carriedCount} card${carriedCount > 1 ? 's' : ''} carried over to next round.`);
        } else {
          // No more red cards - discard carried over cards and end game
          toast.info('No more cards! Tied cards discarded.');
          nextState = await prepareNextRound(nextState);
        }
      }
    } else {
      // Award current red card AND all carried over cards to winner
      const winnerScore = winner === 'player1' ? 'player1Score' : 'player2Score';
      const cardsToAward = [nextState.currentRedCard, ...nextState.carriedOverCards];
      const carriedCount = nextState.carriedOverCards.length;
      
      nextState[winnerScore] = [...nextState[winnerScore], ...cardsToAward];
      
      // Clear carried over cards
      nextState.carriedOverCards = [];
      
      if (carriedCount > 0) {
        toast.success(`${winner === 'player1' ? 'Player 1' : 'Player 2'} wins ${cardsToAward.length} cards (${carriedCount} carried over)!`);
      }
      
      nextState = await prepareNextRound(nextState);
    }

    nextState.lastUpdate = Date.now();
    await saveGameState(nextState);
    setGameState(nextState);
  };

  // Prepare for the next round
  const prepareNextRound = async (state: GameState): Promise<GameState> => {
    const nextState = { ...state };
    
    // Clear played cards
    nextState.player1Played = null;
    nextState.player2Played = null;

    // Check if game is over
    if (nextState.player1Hand.length === 0 && nextState.player2Hand.length === 0) {
      nextState.status = 'gameOver';
      nextState.currentRedCard = null;
      return nextState;
    }

    // Draw next red card
    if (nextState.redDeck.length > 0) {
      nextState.currentRedCard = nextState.redDeck[0];
      nextState.redDeck = nextState.redDeck.slice(1);
      nextState.roundNumber += 1;
      nextState.status = 'playing';
    } else {
      nextState.status = 'gameOver';
      nextState.currentRedCard = null;
    }

    return nextState;
  };

  // Handle canceling/leaving game
  const handleCancelGame = async () => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
    }
    
    await clearLocalGameData();
    setGameState(null);
    setPlayerRole(null);
    setAppState('lobby');
  };

  // Handle starting a new game
  const handleNewGame = () => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
    }
    
    clearLocalGameData();
    setGameState(null);
    setPlayerRole(null);
    setAppState('lobby');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {appState === 'lobby' && (
        <GameLobby 
          onCreateGame={handleCreateGame}
          onJoinGame={handleJoinGame}
        />
      )}

      {appState === 'waiting' && gameState && playerRole && (
        <WaitingRoom
          gameCode={gameState.gameId}
          playerRole={playerRole}
          opponentConnected={
            playerRole === 'player1' 
              ? gameState.players.player2.connected 
              : gameState.players.player1.connected
          }
          onCancel={handleCancelGame}
        />
      )}

      {appState === 'playing' && gameState && playerRole && (
        <GameBoard
          gameState={gameState}
          playerRole={playerRole}
          onPlayCard={handlePlayCard}
          onNewGame={handleNewGame}
        />
      )}

      <Toaster />
    </>
  );
}
