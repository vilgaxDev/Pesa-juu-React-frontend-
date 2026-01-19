import { useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { MultiplierHistory } from "@/components/MultiplierHistory";
import { GameCanvas } from "@/components/GameCanvas";
import { BetPanel } from "@/components/BetPanel";
import { LiveBetsPanel } from "@/components/LiveBetsPanel";
import { BottomNav } from "@/components/BottomNav";
import { toast } from "sonner";
import { useGameLoop } from "@/hooks/useGameLoop";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { useNavigate } from "react-router-dom";
import { useGameSounds } from "@/hooks/useGameSounds";

const Index = () => {
  const { gameState, refresh } = useGameLoop();
  const { player, isAuthenticated } = usePlayerAuth();
  const navigate = useNavigate();
  const { playSound, stopSound } = useGameSounds();
  const lastBeepMultiplier = useRef(1.0);

  // Handle Multiplier Rise Beeps
  useEffect(() => {
    if (gameState?.status === 'flying' && gameState.multiplier) {
      // Beep every 0.1x (1.1, 1.2, 1.3...)
      const currentThreshold = Math.floor(gameState.multiplier * 10) / 10;
      if (currentThreshold > lastBeepMultiplier.current) {
        playSound('aviator_multiplier_tick');
        lastBeepMultiplier.current = currentThreshold;
      }
    } else if (gameState?.status !== 'flying') {
      lastBeepMultiplier.current = 1.0;
    }
  }, [gameState?.multiplier, gameState?.status, playSound]);

  // Handle Global Lifecycle Sounds
  useEffect(() => {
    if (gameState?.status === 'flying') {
      stopSound('aviator_round_countdown');
      playSound('aviator_game_start');
      playSound('aviator_flight_loop');
    } else {
      stopSound('aviator_flight_loop');
      stopSound('aviator_multiplier_tick');

      if (gameState?.status === 'waiting') {
        playSound('aviator_round_countdown');
      } else {
        stopSound('aviator_round_countdown');
      }

      if (gameState?.status === 'crashed') {
        playSound('aviator_flew_away');
      }
    }
  }, [gameState?.status, playSound, stopSound]);

  const handleSignIn = () => {
    navigate("/login");
  };

  const handleSignUp = () => {
    navigate("/register");
  };

  return (
    <div className="min-h-screen bg-[#080a12] flex flex-col pb-20 lg:pb-0">
      <Header />

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4">
        <div className="w-full lg:w-[420px] order-2 lg:order-1 h-[550px] lg:h-[calc(100vh-140px)] sticky top-20">
          <LiveBetsPanel
            activeBets={gameState?.active_bets || []}
            stats={gameState?.stats}
            roundStatus={gameState?.status}
          />
        </div>

        {/* Center - Game Area */}
        <div className="flex-1 flex flex-col gap-2 order-1 lg:order-2">
          {/* Integrated History & Game Area */}
          <div className="bg-[#0b0c14] rounded-lg overflow-hidden border border-white/5 shadow-2xl">
            <MultiplierHistory recentRounds={gameState?.round_history} />
            <GameCanvas
              multiplier={gameState?.multiplier || 1.00}
              status={gameState?.status || 'waiting'}
              roundId={gameState?.round_id}
              crashPoint={gameState?.crash_point}
              countdown={gameState?.countdown}
            />
          </div>

          {/* Dual Panel Layout */}
          <div className="mt-2">
            {/* Headers */}
            <div className="flex w-full h-9 shadow-lg">
              <div className="flex-1 bg-[#0b1624] text-[#28adfa] text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center rounded-tl-xl border border-[#208dd0]/20 border-b-0 border-r-0">
                STAKE SELECTOR
              </div>
              <div className="flex-1 bg-[#28adfa] text-white text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center rounded-tr-xl border border-[#208dd0]/20 border-b-0 border-l-0">
                AI
              </div>
            </div>

            {/* Panels */}
            <div className="flex flex-col md:flex-row gap-0 bg-[#0b1624]/60 border border-[#208dd0]/20 rounded-b-xl overflow-hidden">
              <div className="flex-1 border-b md:border-b-0 md:border-r border-[#208dd0]/20 p-2">
                <BetPanel
                  type="stake"
                  onAction={isAuthenticated ? undefined : handleSignIn}
                  actionLabel={isAuthenticated ? "BET" : "SIGN-IN"}
                  actionVariant={isAuthenticated ? "bet" : "signin"}
                  status={gameState?.status}
                  multiplier={gameState?.multiplier}
                  roundId={gameState?.round_id}
                  onRefresh={refresh}
                />
              </div>
              <div className="flex-1 p-2">
                <BetPanel
                  type="ai"
                  onAction={isAuthenticated ? undefined : handleSignUp}
                  actionLabel={isAuthenticated ? "BET" : "SIGN-UP"}
                  actionVariant={isAuthenticated ? "bet" : "signup"}
                  status={gameState?.status}
                  multiplier={gameState?.multiplier}
                  roundId={gameState?.round_id}
                  onRefresh={refresh}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer (Screenshot blue style) */}
      <footer className="text-center py-2 bg-[#208dd0] text-white text-[10px] font-bold tracking-tight mb-20 lg:mb-0">
        Gaming can be addictive! Not for persons under 18 yearsapply | ©2026. PESAJUU . all rights reserved.
      </footer>
      <BottomNav />
    </div>
  );
};

export default Index;
