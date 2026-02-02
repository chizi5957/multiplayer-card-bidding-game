// Storage synchronization utilities using Supabase

import { GameState } from '../types/gameTypes';
import { projectId, publicAnonKey } from './supabase/info';

// Supabase-based storage for true cross-device multiplayer
class SupabaseStorage {
  private baseUrl: string;
  private headers: Record<string, string>;
  private fallbackToLocalStorage: boolean = false;
  private hasNotifiedOffline: boolean = false;

  constructor() {
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-4b22263b`;
    this.headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    };
    console.log('SupabaseStorage initialized with URL:', this.baseUrl);
  }

  async set(key: string, value: any, shared: boolean): Promise<void> {
    try {
      const storageKey = shared ? `shared:${key}` : `local:${key}`;
      
      // Try Supabase first
      try {
        const response = await fetch(`${this.baseUrl}/storage/set`, {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify({ key: storageKey, value }),
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        
        if (!response.ok) {
          // Silently fall back for 503 (database unavailable) errors
          if (response.status === 503) {
            this.fallbackToLocalStorage = true;
            this.notifyOfflineMode();
          } else {
            const errorText = await response.text();
            console.error('Error saving to Supabase storage:', errorText);
          }
          throw new Error('Supabase unavailable');
        }
        
        // If successful, clear fallback flag and reset notification
        this.fallbackToLocalStorage = false;
        this.hasNotifiedOffline = false;
        return;
      } catch (fetchError) {
        // Silently switch to localStorage without logging
        this.fallbackToLocalStorage = true;
        this.notifyOfflineMode();
      }
      
      // Fallback to localStorage
      if (value === null || value === undefined) {
        localStorage.removeItem(storageKey);
      } else {
        localStorage.setItem(storageKey, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Error in storage set:', error);
      throw error;
    }
  }

  async get(key: string): Promise<any> {
    try {
      // Always try Supabase first (don't cache fallback state)
      try {
        // Try shared first
        const encodedKey = encodeURIComponent(`shared:${key}`);
        let response = await fetch(`${this.baseUrl}/storage/get?key=${encodedKey}`, {
          headers: this.headers,
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });

        if (response.ok) {
          const data = await response.json();
          if (data.value !== null && data.value !== undefined) {
            // If successful, clear fallback flag and reset notification
            this.fallbackToLocalStorage = false;
            this.hasNotifiedOffline = false;
            return data.value;
          }
        } else if (response.status === 503) {
          // Database unavailable, silently fall back
          this.fallbackToLocalStorage = true;
          this.notifyOfflineMode();
          return this.getFromLocalStorage(key);
        }

        // Try local
        const encodedLocalKey = encodeURIComponent(`local:${key}`);
        response = await fetch(`${this.baseUrl}/storage/get?key=${encodedLocalKey}`, {
          headers: this.headers,
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });

        if (response.ok) {
          const data = await response.json();
          this.fallbackToLocalStorage = false;
          this.hasNotifiedOffline = false;
          return data.value;
        } else if (response.status === 503) {
          this.fallbackToLocalStorage = true;
          this.notifyOfflineMode();
          return this.getFromLocalStorage(key);
        }

        return null;
      } catch (fetchError) {
        // Silently switch to localStorage without logging
        console.error('Fetch error:', fetchError);
        this.fallbackToLocalStorage = true;
        this.notifyOfflineMode();
        return this.getFromLocalStorage(key);
      }
    } catch (error) {
      console.error('Error reading from storage:', error);
      return null;
    }
  }
  
  private notifyOfflineMode(): void {
    // Only show notification once per session
    if (!this.hasNotifiedOffline) {
      this.hasNotifiedOffline = true;
      console.info('ℹ️ Running in offline mode - using local storage only');
    }
  }

  private getFromLocalStorage(key: string): any {
    try {
      // Try shared first
      const sharedKey = `shared:${key}`;
      const sharedValue = localStorage.getItem(sharedKey);
      if (sharedValue) {
        return JSON.parse(sharedValue);
      }
      
      // Try local
      const localKey = `local:${key}`;
      const localValue = localStorage.getItem(localKey);
      if (localValue) {
        return JSON.parse(localValue);
      }
      
      return null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }
}

const supabaseStorage = new SupabaseStorage();

// Get the storage implementation (always use Supabase for cross-device sync)
function getStorage() {
  return supabaseStorage;
}

// Save game state to shared storage
export async function saveGameState(gameState: GameState): Promise<void> {
  const key = `game:${gameState.gameId}:state`;
  const storage = getStorage();
  await storage.set(key, gameState, true);
}

// Load game state from shared storage
export async function loadGameState(gameId: string): Promise<GameState | null> {
  const key = `game:${gameId}:state`;
  try {
    const storage = getStorage();
    const state = await storage.get(key);
    return state;
  } catch (error) {
    console.error('Error loading game state:', error);
    return null;
  }
}

// Save player's game ID locally (not shared)
export async function savePlayerGameId(gameId: string): Promise<void> {
  const storage = getStorage();
  await storage.set('currentGameId', gameId, false);
}

// Get player's current game ID
export async function getPlayerGameId(): Promise<string | null> {
  try {
    const storage = getStorage();
    return await storage.get('currentGameId');
  } catch {
    return null;
  }
}

// Save player's role locally
export async function savePlayerRole(role: 'player1' | 'player2'): Promise<void> {
  const storage = getStorage();
  await storage.set('playerRole', role, false);
}

// Get player's role
export async function getPlayerRole(): Promise<'player1' | 'player2' | null> {
  try {
    const storage = getStorage();
    return await storage.get('playerRole');
  } catch {
    return null;
  }
}

// Clear local game data
export async function clearLocalGameData(): Promise<void> {
  const storage = getStorage();
  await storage.set('currentGameId', null, false);
  await storage.set('playerRole', null, false);
}
