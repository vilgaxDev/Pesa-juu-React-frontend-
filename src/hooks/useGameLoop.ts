import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api`;

export interface GameState {
    round_id: number;
    status: 'waiting' | 'flying' | 'crashed';
    multiplier: number;
    display_multiplier?: number; // Added for client-side smoothing
    growth_rate?: number;        // Added from backend
    start_time: string | null;
    server_time?: string; // Added for sync
    crash_point: number | null;
    active_bets: any[];
    recent_winners: any[];
    round_history: any[];
    countdown: number | null;
    stats: {
        total_amount: number;
        total_winnings: number;
        online_users: number;
        playing_count: number;
        total_bets: number;
        house_profit: number;
    };
}

export const useGameLoop = () => {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const rafRef = useRef<number>();
    const timeOffset = useRef<number>(0);

    const isFetching = useRef(false);

    const fetchGameState = useCallback(async () => {
        if (isFetching.current) return;
        isFetching.current = true;

        try {
            const response = await axios.get(`${API_BASE_URL}/game/state`, {
                timeout: 5000 // 5 second timeout for production stability
            });
            const newData = response.data;

            setGameState(prevState => {
                // Preserve display_multiplier during fetch to prevent jitter
                if (prevState && newData.status === 'flying' && prevState.status === 'flying') {
                    return { ...newData, display_multiplier: prevState.display_multiplier };
                }

                // Sync Time
                if (newData.server_time) {
                    const serverTime = new Date(newData.server_time).getTime();
                    const clientTime = Date.now();
                    timeOffset.current = serverTime - clientTime;
                }

                return newData;
            });
            setError(null);
        } catch (err: any) {
            console.error('Failed to fetch game state', err);
            // Don't show technical error to user unless persistent
            if (err.code === 'ECONNABORTED') {
                console.warn("Network timeout - retrying...");
            } else {
                setError(err.message);
            }
        } finally {
            isFetching.current = false;
            setLoading(false);
        }
    }, []);

    // Physics Engine: Client-Side Interpolation
    useEffect(() => {
        const updatePhysics = () => {
            setGameState(current => {
                if (!current) return null;

                if (current.status === 'flying' && current.start_time) {
                    const startTime = new Date(current.start_time).getTime();
                    const now = Date.now() + timeOffset.current; // Sync with server time
                    const elapsedSeconds = (now - startTime) / 1000;

                    // Default growth rate if not provided (0.00006 * 1000 roughly or 0.065 standard)
                    // The backend sends 'growth_rate'
                    const k = current.growth_rate || 0.065;

                    // Simple exponential growth matches backend
                    const interpolated = Math.exp(k * elapsedSeconds);

                    // Ensure we don't go backwards or exceed crash point if known (and crashed)
                    // But if flying, we trust our calc until backend says stop
                    return { ...current, multiplier: interpolated, display_multiplier: interpolated };
                }
                else if (current.status === 'crashed') {
                    // Ensure we show the final crash point
                    return { ...current, multiplier: current.crash_point || current.multiplier };
                }

                return current;
            });

            rafRef.current = requestAnimationFrame(updatePhysics);
        };

        rafRef.current = requestAnimationFrame(updatePhysics);

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []); // Runs continuously

    useEffect(() => {
        // Initial fetch
        fetchGameState();

        // Optimized Polling: Every 500ms (0.5s) for snappy real-time feel
        // The physics engine handles the smooth animation in between.
        const interval = setInterval(fetchGameState, 500);

        return () => clearInterval(interval);
    }, [fetchGameState]);

    return { gameState, loading, error, refresh: fetchGameState };
};
