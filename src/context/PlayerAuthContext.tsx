import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

// Define the shape of a Player
export interface Player {
    id: number;
    name: string;
    phone_number: string;
    email?: string;
    balance: string;
}

interface PlayerAuthContextType {
    player: Player | null;
    token: string | null;
    isLoading: boolean;
    login: (phoneNumber: string, password: string) => Promise<void>;
    register: (data: { name: string; phone_number: string; password: string; email?: string }) => Promise<void>;
    logout: () => void;
    refreshProfile: () => Promise<void>;
    updateLocalBalance: (amount: number, type: 'deduct' | 'add') => void;
    isAuthenticated: boolean;
    settings: { soundEnabled: boolean; musicEnabled: boolean };
    toggleSetting: (key: 'soundEnabled' | 'musicEnabled') => void;
}

const PlayerAuthContext = createContext<PlayerAuthContextType | undefined>(undefined);

// Helper to get API URL (assuming local dev for now or env var)
const API_URL = `${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player`;

export const PlayerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [player, setPlayer] = useState<Player | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem("player_token"));
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem("player_settings");
        return saved ? JSON.parse(saved) : { soundEnabled: true, musicEnabled: true };
    });

    // Save settings when changed
    useEffect(() => {
        localStorage.setItem("player_settings", JSON.stringify(settings));
    }, [settings]);

    useEffect(() => {
        // Attempt to hydrate user if token exists
        const fetchMe = async () => {
            if (token) {
                try {
                    const response = await fetch(`${API_URL}/me`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setPlayer(data);
                    } else if (response.status === 401) {
                        // Token might be expired, try refreshing
                        console.warn("Token expired, attempting refresh...");
                        try {
                            const refreshRes = await fetch(`${API_URL}/refresh`, {
                                method: 'POST',
                                headers: { Authorization: `Bearer ${token}` }
                            });

                            if (refreshRes.ok) {
                                const refreshData = await refreshRes.json();
                                const newToken = refreshData.access_token;
                                setToken(newToken);
                                localStorage.setItem("player_token", newToken);
                                setPlayer(refreshData.user);
                                console.log("Token refreshed successfully");
                            } else {
                                throw new Error("Refresh failed");
                            }
                        } catch (refreshError) {
                            console.error("Session expired completely", refreshError);
                            logout();
                        }
                    } else {
                        // Other server errors - don't logout, just log
                        console.error("Server error fetching profile:", response.status);
                    }
                } catch (error) {
                    // Network error - don't logout immediately, server might be starting
                    console.error("Network error fetching player profile", error);
                    // Only logout if this persists (could add retry logic here)
                }
            }
            setIsLoading(false);
        };

        fetchMe();
    }, [token]);

    const login = async (phoneNumber: string, password: string) => {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone_number: phoneNumber, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Login failed");
            }

            setToken(data.access_token);
            localStorage.setItem("player_token", data.access_token);
            setPlayer(data.user);
            toast.success("Welcome back!");
        } catch (error: any) {
            toast.error(error.message);
            throw error;
        }
    };

    const register = async (formData: { name: string; phone_number: string; password: string; email?: string }) => {
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.phone_number && data.phone_number[0].includes("taken")) {
                    throw new Error("This phone number is already registered. Please Login.");
                }
                // Handle validation errors key by key if possible, or generic message
                const message = typeof data === 'object' ? JSON.stringify(data) : "Registration failed";
                throw new Error(message);
            }

            toast.success("Account created! Please log in.");
        } catch (error: any) {
            // If the error message is our custom one, just toast it.
            // Otherwise toast a generic failure.
            if (error.message.includes("registered")) {
                toast.error(error.message);
            } else {
                toast.error("Registration failed. Please check your details.");
            }
            throw error;
        }
    };

    const logout = async () => {
        // Optional: Call logout API
        setPlayer(null);
        setToken(null);
        localStorage.removeItem("player_token");
        toast.info("Logged out successfully");
    };

    const refreshProfile = async () => {
        if (token) {
            try {
                const response = await fetch(`${API_URL}/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (response.ok) {
                    const data = await response.json();
                    setPlayer(data);
                }
            } catch (error) {
                console.error("Failed to refresh profile", error);
            }
        }
    };

    const updateLocalBalance = (amount: number, type: 'deduct' | 'add') => {
        if (!player) return;
        const currentBalance = parseFloat(player.balance);
        const newBalance = type === 'deduct'
            ? currentBalance - amount
            : currentBalance + amount;

        setPlayer({ ...player, balance: newBalance.toFixed(2) });
    };

    const toggleSetting = (key: 'soundEnabled' | 'musicEnabled') => {
        setSettings((prev: any) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <PlayerAuthContext.Provider value={{
            player,
            token,
            isLoading,
            login,
            register,
            logout,
            refreshProfile,
            updateLocalBalance, // Export this
            isAuthenticated: !!player,
            settings,
            toggleSetting
        }}>
            {children}
        </PlayerAuthContext.Provider>
    );
};

export const usePlayerAuth = () => {
    const context = useContext(PlayerAuthContext);
    if (context === undefined) {
        throw new Error("usePlayerAuth must be used within a PlayerAuthProvider");
    }
    return context;
};
