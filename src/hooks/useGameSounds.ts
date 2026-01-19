import { useRef, useCallback, useEffect } from 'react';
import { usePlayerAuth } from '@/context/PlayerAuthContext';

// STANDARD AVIATOR SOUND EVENT NAMES (Kenyan/Betika Style)
const SOUNDS = {
    aviator_flight_loop: 'https://twendeflight.com/engine.mp3',      // Engine flight hum
    aviator_multiplier_tick: 'https://twendeflight.com/multiplier.mp3',  // Tension beeps
    aviator_cashout_success: 'https://twendeflight.com/cashout.mp3',  // Win sound
    aviator_crash: 'https://twendeflight.com/crash.mp3',              // Round lost / Fly away
    aviator_bet_place: 'https://twendeflight.com/bet.mp3',            // Bet confirmation
    aviator_auto_cashout: 'https://twendeflight.com/cashout.mp3',      // Auto cashout 
    aviator_round_countdown: 'https://twendeflight.com/multiplier.mp3', // Waiting phase ticks (fallback to multiplier)
    aviator_ui_click: 'https://twendeflight.com/click.mp3',           // Soft UI interaction
    aviator_game_start: 'https://twendeflight.com/game-start.mp3',    // Game start chime
    aviator_win: 'https://twendeflight.com/assets/game-success-CYFvNnzm.wav',  // Big win (WAV version)
    aviator_loss: 'https://twendeflight.com/loss.mp3',                // Loss sound
    aviator_flew_away: 'https://twendeflight.com/flew-away.mp3',      // Flew away
    aviator_error: 'https://twendeflight.com/error.mp3',              // UI Error
    MUSIC: 'https://twendeflight.com/bg_music.mp3'                   // Atmosphere/Background Music
};

export const useGameSounds = () => {
    const { settings } = usePlayerAuth();
    const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

    const playSound = useCallback((soundKey: keyof typeof SOUNDS) => {
        const isMusic = soundKey === 'MUSIC';
        const isEnabled = isMusic ? settings.musicEnabled : settings.soundEnabled;

        if (!isEnabled) return;

        try {
            if (!audioRefs.current[soundKey]) {
                audioRefs.current[soundKey] = new Audio(SOUNDS[soundKey]);
            }

            const audio = audioRefs.current[soundKey];

            if (soundKey === 'aviator_flight_loop' || soundKey === 'MUSIC' || soundKey === 'aviator_round_countdown') {
                audio.loop = true;
                audio.volume = isMusic ? 0.2 : 0.4;
            }

            // Avoid restarting persistent sounds
            if ((soundKey === 'aviator_flight_loop' || soundKey === 'MUSIC' || soundKey === 'aviator_round_countdown') && !audio.paused) return;

            audio.currentTime = 0;
            audio.play().catch(e => {
                // Blocked by browser
            });
        } catch (e) {
            console.error("Audio Error:", e);
        }
    }, [settings.soundEnabled, settings.musicEnabled]);

    const stopSound = useCallback((soundKey: keyof typeof SOUNDS) => {
        const audio = audioRefs.current[soundKey];
        if (audio) {
            if (soundKey === 'MUSIC') {
                const fadeOut = setInterval(() => {
                    if (audio.volume > 0.05) {
                        audio.volume -= 0.05;
                    } else {
                        audio.pause();
                        audio.currentTime = 0;
                        clearInterval(fadeOut);
                    }
                }, 50);
            } else {
                audio.pause();
                audio.currentTime = 0;
            }
        }
    }, []);

    // Handle Music Toggle Reactively
    useEffect(() => {
        if (settings.musicEnabled) {
            playSound('MUSIC');
        } else {
            stopSound('MUSIC');
        }
    }, [settings.musicEnabled, playSound, stopSound]);

    // Handle Sound Effects Toggle Reactively
    useEffect(() => {
        if (!settings.soundEnabled) {
            // Kill all game SFX immediately if disabled
            Object.keys(SOUNDS).forEach((key) => {
                if (key !== 'MUSIC') stopSound(key as keyof typeof SOUNDS);
            });
        }
    }, [settings.soundEnabled, stopSound]);

    return { playSound, stopSound };
};
