import { useState, useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { toast } from "sonner";
import axios from "axios";
import { cn } from "@/lib/utils";
import { useGameSounds } from "@/hooks/useGameSounds";

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player`;

interface BetPanelProps {
  type: "stake" | "ai";
  onAction?: () => void;
  actionLabel: string;
  actionVariant: "signin" | "signup" | "bet";
  status?: string;
  multiplier?: number;
  roundId?: number; // Added
  onRefresh?: () => void;
}

const presetAmounts = [50, 100, 200, 500];

export const BetPanel = ({
  type,
  onAction,
  actionLabel,
  actionVariant,
  status = 'waiting',
  multiplier = 1.00,
  roundId,
  onRefresh
}: BetPanelProps) => {
  const { token, isAuthenticated, isLoading: authLoading, refreshProfile, updateLocalBalance, player } = usePlayerAuth();
  const [amount, setAmount] = useState(10);
  const [autoCashout, setAutoCashout] = useState(false);
  const [cashoutValue, setCashoutValue] = useState(1.20);
  const [isPending, setIsPending] = useState(false);
  const [hasBet, setHasBet] = useState(false);
  const [betData, setBetData] = useState<any>(null);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [onWinMult, setOnWinMult] = useState(2.0);
  const [onLossMult, setOnLossMult] = useState(2.0);
  const [enableOnWin, setEnableOnWin] = useState(false);
  const [enableOnLoss, setEnableOnLoss] = useState(false);
  const [baseBet, setBaseBet] = useState(10); // Store initial base bet
  const [internalTab, setInternalTab] = useState<'bet' | 'ai'>('bet');
  const [lastRoundId, setLastRoundId] = useState<number | undefined>(undefined);
  const { playSound } = useGameSounds();


  const isWaiting = status === 'waiting';
  const isFlying = status === 'flying';
  const isCrashed = status === 'crashed';

  // AI Strategy Logic: Handle Round Result & Prepare Next Bet
  useEffect(() => {
    if (isCrashed) {
      const isQueued = betData?.status === 'queued' || betData?.is_queued;

      if (isQueued) {
        // PRESERVE queued bets during crash - they are for the NEXT round
        console.log("Preserving queued bet during crash");
        return;
      }

      if (isAutoPlay && hasBet) {
        let nextAmount = amount;
        // Determine Win/Loss
        const won = !!betData?.cashed_out;
        if (won) {
          if (enableOnWin) nextAmount = Math.floor(amount * onWinMult);
          else nextAmount = baseBet;
        } else {
          if (enableOnLoss) nextAmount = Math.floor(amount * onLossMult);
          else nextAmount = baseBet;
        }
        setAmount(Math.max(1, nextAmount));
      }

      // Reset active bet state
      setHasBet(false);
      setBetData(null);
    }
  }, [isCrashed, isAutoPlay, hasBet, betData, enableOnWin, onWinMult, enableOnLoss, onLossMult, baseBet]);

  // State Transition Logic
  useEffect(() => {
    // If round ID changes, it means a NEW round has effectively started/prepared
    if (roundId && lastRoundId && roundId !== lastRoundId) {
      // Dynamic Transition for Queued Bets
      if (hasBet && (betData?.status === 'queued' || betData?.is_queued)) {
        setBetData((prev: any) => ({ ...prev, status: 'active', is_queued: false }));
        if (!isAutoPlay) toast.info("Your queued bet is now active!");
      }
    }
    if (roundId) setLastRoundId(roundId);

    // Also fallback to isWaiting for safety (if roundId logic misses)
    if (isWaiting) {
      if (hasBet && (betData?.status === 'queued' || betData?.is_queued)) {
        setBetData((prev: any) => ({ ...prev, status: 'active', is_queued: false }));
      }
      else if (hasBet && betData?.status !== 'queued' && !betData?.is_queued && (!roundId || roundId !== betData?.game_round_id)) {
        // Reset ONLY if we are sure it's an old bet (no logic to prove it yet safely without ID)
        // For now rely on Crashed cleanup mostly.
      }
    }
  }, [roundId, isWaiting, hasBet, betData, isAutoPlay, lastRoundId]);

  // AI strategy: automatically place bet
  useEffect(() => {
    if (isAutoPlay && isWaiting && isAuthenticated && !hasBet && !isPending) {
      // Only place bet if we have calculated the amount (which happens in the isCrashed effect)
      // Delay slightly
      const timer = setTimeout(() => {
        handleBet();
      }, 1000 + Math.random() * 500);
      return () => clearTimeout(timer);
    }
  }, [isAutoPlay, isWaiting, isAuthenticated, hasBet, isPending, amount]);

  // Handle auto cashout (Manual or AI)
  useEffect(() => {
    if (isFlying && hasBet && !betData?.cashed_out && !betData?.is_queued && betData?.status !== 'queued') {
      // For AI, always use the cashoutValue set in UI
      const currentTarget = autoCashout ? cashoutValue : null;
      if (currentTarget && multiplier >= currentTarget) {
        handleCashout();
      }
    }
  }, [multiplier, isFlying, hasBet, autoCashout, cashoutValue, isAutoPlay, betData]);

  const handleHalf = () => { playSound('aviator_ui_click'); setAmount(prev => Math.max(1, Math.floor(prev / 2))); };
  const handleDouble = () => { playSound('aviator_ui_click'); setAmount(prev => prev * 2); };
  const handleDecrement = () => { playSound('aviator_ui_click'); setAmount(prev => Math.max(1, prev - 10)); };
  const handleIncrement = () => { playSound('aviator_ui_click'); setAmount(prev => prev + 10); };

  const handleCashout = async () => {
    if (!isFlying || !hasBet || betData?.cashed_out || betData?.status === 'queued') return;

    setIsPending(true);

    // OPTIMISTIC CASHOUT:
    // 1. Calculate Estimated Win
    const estimatedMultiplier = multiplier;
    const estimatedPayout = Number((amount * estimatedMultiplier).toFixed(2));

    // 2. Update Local Balance Instantly
    updateLocalBalance(estimatedPayout, 'add');

    // 3. Mark as Cashed Out in UI Instantly
    setBetData((prev: any) => ({
      ...prev,
      cashed_out: true,
      payout: estimatedPayout,
      multiplier: estimatedMultiplier
    }));

    // 4. Show Instant Success Feedback
    playSound('aviator_cashout_success');
    if (!isAutoPlay) toast.success(`Cashed out at ${estimatedMultiplier}x! Win: KES ${estimatedPayout}`);

    try {
      const response = await axios.post(`${API_BASE_URL}/game/cashout`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update with REAL server data (might differ slighty)
      // Check difference? If server payout is higher, we assume we kept the extra.
      // If server payout is slightly different, we should reconcile?
      // For now, assume optimistic is close enough to keep UI smooth.
      // But we should correct the balance if significant diff.

      setBetData((prev: any) => ({
        ...prev,
        cashed_out: true,
        payout: response.data.payout,
        multiplier: response.data.multiplier
      }));

      // Sync profile eventually
      refreshProfile();

    } catch (error: any) {
      // REVERT OPTIMISTIC CASHOUT
      // If it failed (e.g. crashed 10ms ago), we must take the money back!
      updateLocalBalance(estimatedPayout, 'deduct');

      setBetData((prev: any) => ({ ...prev, cashed_out: false })); // Revert state

      if (!isAutoPlay) toast.error(error.response?.data?.error || "Cashout failed - Plane Crashed?");
    } finally {
      setIsPending(false);
    }
  };

  const getButtonColor = (variant: string) => {
    switch (variant) {
      case 'success': return 'bg-green-500 hover:bg-green-600 shadow-green-500/20';
      case 'danger': return 'bg-red-500 hover:bg-red-600 shadow-red-500/20';
      case 'secondary': return 'bg-gray-600 hover:bg-gray-700';
      default: return 'bg-[#28adfa] hover:brightness-110 shadow-blue-500/20'; // Primary
    }
  };

  // Controls are disabled if you have an active bet in waiting or flying (and not yet cashed out)
  const isControlsDisabled = !isAuthenticated || isAutoPlay || (hasBet && (isWaiting || (isFlying && !betData?.cashed_out)));

  const handleCancelQueue = async () => {
    playSound('aviator_ui_click');
    setIsPending(true);

    try {
      // OPTIMISTIC CANCEL
      // Instant Refund and Reset
      // Potential Issue: if updateLocalBalance fails, we catch it.
      updateLocalBalance(amount, 'add');
      setHasBet(false);
      setBetData(null);
      toast.info("Bet cancelled");

      await axios.post(`${API_BASE_URL}/game/cancel-queue`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      refreshProfile(); // Sync balance eventually
    } catch (error: any) {
      // Revert if failed (e.g. game already started?)
      // If error happened in optimistic part (e.g. updateLocalBalance), we shouldn't "deduct" back?
      // Check if it was axios error?
      // Simplify: if bet cancellation fails for ANY reason, we assume we still have the bet?
      // If local add failed, we don't have the money.

      // We'll try to deduct ONLY if meaningful.
      try { updateLocalBalance(amount, 'deduct'); } catch (e) { }

      setHasBet(true); // Restore usage
      toast.error(error.response?.data?.error || "Could not cancel bet");
    } finally {
      setIsPending(false);
    }
  };


  const handleBet = async () => {
    if (!isAuthenticated) {
      onAction?.();
      return;
    }

    if (amount < 50) {
      playSound('aviator_ui_click');
      toast.error("Minimum bet is KES 50");
      if (isAutoPlay) setIsAutoPlay(false);
      return;
    }

    const currentBalance = player ? parseFloat(player.balance) : 0;
    if (amount > currentBalance) {
      toast.error("Insufficient balance. Please deposit funds.");
      if (isAutoPlay) setIsAutoPlay(false); // STOP AI
      return;
    }

    playSound('aviator_bet_place');
    setIsPending(true);

    try {
      // OPTIMISTIC UPDATE:
      // 1. Determine expected status based on current game state
      // If waiting -> active. If flying/crashed -> queued.
      const expectedStatus = status === 'waiting' ? 'active' : 'queued';

      // 2. Set fake bet data immediately
      setHasBet(true);
      setBetData({
        amount,
        status: expectedStatus,
        is_queued: expectedStatus === 'queued',
        cashed_out: false
      });

      // 3. Deduct balance immediately
      updateLocalBalance(amount, 'deduct');

      const response = await axios.post(`${API_BASE_URL}/game/bet`,
        { amount, auto_cashout: autoCashout ? cashoutValue : null },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const serverBet = response.data.bet;
      const serverStatus = response.data.status;

      // Update with REAL data from server (id, etc)
      setBetData({
        ...serverBet,
        status: serverStatus,
        is_queued: serverStatus === 'queued'
      });

      if (!isAutoPlay) toast.success("Bet placed!");

      if (onRefresh) onRefresh();
      // refreshProfile(); // No need to fetch, we already updated locally. But maybe good to sync eventually?
      // Let's keep refresh to ensure sync, but the user won't notice delay.
      refreshProfile();

    } catch (error: any) {
      // REVERT OPTIMISTIC UPDATE
      setHasBet(false);
      setBetData(null);
      // Only refund if we actually deducted? Yes, we did at step 3.
      // But if Step 3 threw error, then we jump here. 
      // If Step 3 threw, we shouldn't refund?
      // Step 3 (updateLocalBalance) shouldn't throw. 
      // If it throws, we can't refund.
      // But typically it works.
      try { updateLocalBalance(amount, 'add'); } catch (e) { } // Best effort refund

      if (error.response?.data?.error?.includes("balance") || error.response?.status === 400) {
        playSound('aviator_ui_click');
      }
      if (!isAutoPlay) toast.error(error.response?.data?.error || "Failed to place bet");
      if (isAutoPlay) setIsAutoPlay(false);
    } finally {
      setIsPending(false);
    }
  };

  const getButtonState = () => {
    if (authLoading) return { label: "CONNECTING...", variant: "secondary", onClick: () => { }, disabled: true };
    if (!isAuthenticated) return { label: actionLabel, variant: actionVariant, onClick: onAction };

    if (hasBet) {
      // Check if it's a queued bet (waiting for next round)
      if (betData?.status === 'queued' || betData?.is_queued) {
        return {
          label: "WAITING FOR NEXT ROUND\nCANCEL",
          variant: "danger", // Red
          onClick: handleCancelQueue,
          disabled: false
        };
      }

      if (isWaiting) return {
        label: "WAITING FOR NEXT ROUND", // Already placed active bet
        variant: "danger",
        onClick: () => { },
        disabled: true
      };

      if (isFlying) {
        // If already cashed out, allow queuing for next round immediately
        if (betData?.cashed_out) return { label: "BET", variant: "primary", onClick: handleBet, disabled: false };
        return { label: `CASH OUT\n${(amount * multiplier).toFixed(2)} KES`, variant: "success", onClick: handleCashout };
      }
      // Round crashed but hasBet true (waiting for cleanup or lost), allow betting for next
      if (isCrashed) return { label: "BET", variant: "primary", onClick: handleBet, disabled: false };

      return { label: "WAITING...", variant: "danger", onClick: () => { }, disabled: true };
    }

    if (isAutoPlay) return { label: "AI RUNNING", variant: "danger", onClick: () => setIsAutoPlay(false) };

    // Allow betting in flying or crashed state (Queued)
    return { label: "BET", variant: "primary", onClick: handleBet, disabled: false };
  };

  const buttonState = getButtonState();

  const isQueued = betData?.status === 'queued' || betData?.is_queued;
  const isWaitingNextRound = isQueued || (hasBet && isWaiting);

  return (
    <div className={cn(
      "flex-1 space-y-3 bg-[#0b1624]/60 p-4 rounded-xl border shadow-xl relative overflow-hidden transition-colors",
      isWaitingNextRound ? "border-red-500 shadow-red-900/20" : "border-white/5"
    )}>

      {/* AI Header / Overlay if Running */}
      {isAutoPlay && type === 'ai' && (
        <div className="absolute top-0 left-0 w-full h-1 bg-green-500 animate-pulse z-10" />
      )}

      {/* Internal Tabs for AI Panel */}
      {type === 'ai' && (
        <div className="flex bg-black/40 rounded-full p-1 mb-4 mx-4 mt-2 relative z-20">
          <button
            onClick={() => { playSound('aviator_ui_click'); if (!isAutoPlay) setInternalTab('bet'); }}
            className={cn(
              "flex-1 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
              internalTab === 'bet' ? "bg-[#28adfa] text-white shadow-lg" : "text-gray-400 hover:text-white"
            )}
            disabled={isAutoPlay}
          >
            Bet
          </button>
          <button
            onClick={() => { playSound('aviator_ui_click'); setInternalTab('ai'); }}
            className={cn(
              "flex-1 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
              internalTab === 'ai' ? "bg-[#28adfa] text-white shadow-lg" : "text-gray-400 hover:text-white"
            )}
          >
            Auto / AI
          </button>
        </div>
      )}

      {/* AI SPECIFIC UI */}
      {type === 'ai' && internalTab === 'ai' ? (
        <div className="space-y-4">

          {/* Row 1: Base Bet & Auto Cashout */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#12141c] p-2 rounded-lg border border-white/10">
              <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Base Bet</label>
              <div className="flex items-center gap-2">
                <button onClick={() => setAmount(Math.max(10, amount - 10))} disabled={isControlsDisabled}><Minus className="w-4 h-4 text-gray-400 hover:text-white" /></button>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setAmount(val);
                    setBaseBet(val); // Update base bet when user types manually
                  }}
                  disabled={isControlsDisabled}
                  className="w-full bg-transparent text-center font-bold text-white focus:outline-none"
                />
                <button onClick={() => setAmount(amount + 10)} disabled={isControlsDisabled}><Plus className="w-4 h-4 text-gray-400 hover:text-white" /></button>
              </div>
            </div>
            <div className="bg-[#12141c] p-2 rounded-lg border border-white/10">
              <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Auto Cashout</label>
              <div className="flex items-center gap-2">
                <button onClick={() => { playSound('aviator_ui_click'); setCashoutValue(Math.max(1.01, cashoutValue - 0.1)); }} disabled={isControlsDisabled}><Minus className="w-4 h-4 text-gray-400 hover:text-white" /></button>
                <input
                  type="number"
                  value={cashoutValue}
                  step="0.1"
                  onChange={(e) => setCashoutValue(Number(e.target.value))}
                  disabled={isControlsDisabled}
                  className="w-full bg-transparent text-center font-bold text-white focus:outline-none"
                />
                <button onClick={() => { playSound('aviator_ui_click'); setCashoutValue(cashoutValue + 0.1); }} disabled={isControlsDisabled}><Plus className="w-4 h-4 text-gray-400 hover:text-white" /></button>
              </div>
            </div>
          </div>

          {/* Row 2: Strategy Config */}
          <div className="grid grid-cols-2 gap-4">
            {/* On Win */}
            <div className="bg-[#12141c] p-2 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full border ${enableOnWin && isAuthenticated ? 'bg-green-500 border-green-500' : 'border-gray-500'}`} onClick={() => { playSound('aviator_ui_click'); !isControlsDisabled && setEnableOnWin(!enableOnWin); }} role="button" />
                <span className="text-[10px] text-green-500 font-bold uppercase">If You Win:</span>
              </div>
              <div className={`flex items-center gap-2 bg-black/20 rounded px-2 py-1 ${!enableOnWin ? 'opacity-30 pointer-events-none' : ''}`}>
                <span className="text-[10px] text-gray-400">Increase by:</span>
                <input
                  type="number"
                  value={onWinMult}
                  onChange={(e) => setOnWinMult(Number(e.target.value))}
                  disabled={isControlsDisabled}
                  className="w-12 bg-transparent text-right font-bold text-white text-xs focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">x</span>
              </div>
            </div>

            {/* On Loss */}
            <div className="bg-[#12141c] p-2 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full border ${enableOnLoss && isAuthenticated ? 'bg-red-500 border-red-500' : 'border-gray-500'}`} onClick={() => { playSound('aviator_ui_click'); !isControlsDisabled && setEnableOnLoss(!enableOnLoss); }} role="button" />
                <span className="text-[10px] text-red-500 font-bold uppercase">If You Lose:</span>
              </div>
              <div className={`flex items-center gap-2 bg-black/20 rounded px-2 py-1 ${!enableOnLoss ? 'opacity-30 pointer-events-none' : ''}`}>
                <span className="text-[10px] text-gray-400">Increase by:</span>
                <input
                  type="number"
                  value={onLossMult}
                  onChange={(e) => setOnLossMult(Number(e.target.value))}
                  disabled={isControlsDisabled}
                  className="w-12 bg-transparent text-right font-bold text-white text-xs focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">x</span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          {!isAuthenticated ? (
            <button
              onClick={() => { playSound('aviator_ui_click'); onAction?.(); }}
              className="w-full py-3 rounded-lg font-black text-lg uppercase tracking-wider transition-all shadow-lg active:scale-[0.98] bg-[#28adfa] hover:brightness-110 text-white shadow-blue-500/20"
            >
              {actionLabel}
            </button>
          ) : (
            <button
              onClick={() => {
                playSound('aviator_ui_click');
                if (isAutoPlay) {
                  setIsAutoPlay(false);
                  setAmount(baseBet); // Reset to base on stop? Optional.
                } else {
                  if (amount < 50) {
                    toast.error("Minimum bet is KES 50");
                    return;
                  }
                  // Validate
                  if (!autoCashout && type === 'ai') {
                    setAutoCashout(true);
                  }
                  setBaseBet(amount); // Lock in base bet
                  setIsAutoPlay(true);
                  if (isWaiting && !hasBet) handleBet(); // Start immediately if waiting
                }
              }}
              className={cn(
                "w-full py-3 rounded-lg font-black text-lg uppercase tracking-wider transition-all shadow-lg active:scale-[0.98]",
                isAutoPlay
                  ? "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20"
                  : "bg-[#28adfa] hover:brightness-110 text-white shadow-blue-500/20"
              )}
            >
              {isAutoPlay ? "STOP AI" : "START AI"}
            </button>
          )}

          {!isAutoPlay && amount < 50 && (
            <div className="text-center text-[10px] text-red-500 font-black mt-1 tracking-wide bg-red-500/10 py-1 rounded">
              ⚠ MINIMUM STAKE: KES 50
            </div>
          )}

          {isAutoPlay && (
            <div className="text-center text-[10px] text-gray-400 animate-pulse">
              WAITING FOR NEXT ROUND...
            </div>
          )}

        </div>
      ) : (
        /* STANDARD STAKE UI */
        <>
          {/* 2. AMOUNT CONTROLS */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleHalf}
              disabled={isControlsDisabled}
              className="w-10 h-8 flex items-center justify-center bg-[#1a242d] rounded-md text-[10px] font-black hover:bg-[#208dd0]/20 text-gray-400 border border-white/5 disabled:opacity-30"
            >
              1/2
            </button>

            <div className="flex items-center flex-1 bg-[#1a242d] rounded-md border border-white/10 overflow-hidden h-8">
              <button
                onClick={handleDecrement}
                disabled={isControlsDisabled}
                className="px-2 h-full hover:bg-white/5 transition-colors disabled:opacity-30"
              >
                <Minus className="w-3 h-3 text-[#28adfa]" />
              </button>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 0))}
                disabled={isControlsDisabled}
                className="flex-1 bg-transparent text-center font-black text-sm focus:outline-none text-white disabled:opacity-30"
              />
              <button
                onClick={handleIncrement}
                disabled={isControlsDisabled}
                className="px-2 h-full hover:bg-white/5 transition-colors disabled:opacity-30"
              >
                <Plus className="w-3 h-3 text-[#28adfa]" />
              </button>
            </div>

            <button
              onClick={handleDouble}
              disabled={isControlsDisabled}
              className="w-10 h-8 flex items-center justify-center bg-[#1a242d] rounded-md text-[10px] font-black hover:bg-[#208dd0]/20 text-gray-400 border border-white/5 disabled:opacity-30"
            >
              *2
            </button>
          </div>

          {/* 3. PRESET AMOUNTS */}
          <div className="grid grid-cols-4 gap-1.5">
            {presetAmounts.map((preset) => (
              <button
                key={preset}
                onClick={() => setAmount(preset)}
                disabled={isControlsDisabled}
                className={cn(
                  "py-1 rounded-md text-[10px] font-black transition-all border border-white/5 disabled:opacity-30",
                  amount === preset ? "bg-[#1a242d] text-white border-[#28adfa]/40 shadow-lg" : "bg-[#1a242d]/80 text-gray-500 hover:text-white"
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* 4. MAIN ACTION BUTTON */}
          <div className="relative">
            {isWaitingNextRound && (
              <div className="absolute -top-4 left-0 right-0 text-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">WAITING NEXT ROUND...</span>
              </div>
            )}
            <button
              onClick={buttonState.onClick}
              disabled={(buttonState.disabled || isPending) && !isAutoPlay}
              className={cn(
                "w-full py-3.5 rounded-xl font-black text-xl uppercase tracking-tighter transition-all whitespace-pre-line shadow-[0_4px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none",
                getButtonColor(buttonState.variant),
                "text-white mt-2", // Added mt-2 to make space for label
                (buttonState.disabled || isPending) && "opacity-80 grayscale-0 cursor-not-allowed"
              )}
            >
              {buttonState.label}
            </button>

            {/* Standard Mode Disclaimer */}
            {amount < 50 && !hasBet && (
              <div className="text-center text-[10px] text-red-500 font-black mt-1 tracking-wide bg-red-500/10 py-1 rounded">
                ⚠ MINIMUM STAKE: KES 50
              </div>
            )}
          </div>

          {/* 5. AUTO CONTROLS (TIGHTER) */}
          <div className="pt-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-500 uppercase">Auto Cash Out</span>
                <Switch
                  checked={autoCashout}
                  onCheckedChange={setAutoCashout}
                  className="data-[state=checked]:bg-green-500 scale-90"
                />
              </div>
              <div className="flex items-center bg-[#1a242d] rounded-md px-2 border border-white/10">
                <input
                  type="number"
                  step="0.01"
                  value={cashoutValue}
                  onChange={(e) => setCashoutValue(parseFloat(e.target.value) || 1.00)}
                  disabled={!autoCashout || isControlsDisabled}
                  className="w-12 bg-transparent py-1 text-xs text-center font-black text-white focus:outline-none disabled:opacity-30"
                />
                <span className="text-[10px] font-black text-gray-500">x</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
