import { Link } from "react-router-dom";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { SideMenu } from "./SideMenu";
import { DepositModal } from "./DepositModal";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "./ui/button";
import { Music, Volume2, VolumeX, Music2 } from "lucide-react";

export const Header = () => {
  const { player, isAuthenticated, settings, toggleSetting } = usePlayerAuth();
  const [isDepositOpen, setIsDepositOpen] = useState(false);

  return (
    <header className="flex items-center justify-between px-3 lg:px-6 py-3 lg:py-4 bg-[#0b1624] border-b border-white/5 sticky top-0 z-40">
      <Link to="/" className="flex items-center gap-2">
        <h1 className="text-sm lg:text-xl font-black text-[#f19537] tracking-widest uppercase italic">
         PESAJUU
        </h1>
      </Link>

      <div className="flex items-center gap-2 lg:gap-4">
        {isAuthenticated && player ? (
          <>
            {/* Mobile Audio Toggles */}
            <div className="lg:hidden flex items-center gap-1.5 mr-1">
              <button
                onClick={() => toggleSetting('musicEnabled')}
                className={cn("p-2 rounded-full transition-colors", settings.musicEnabled ? "bg-[#f19537] text-white" : "bg-white/5 text-gray-500")}
              >
                {settings.musicEnabled ? <Music className="w-3.5 h-3.5" /> : <Music2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => toggleSetting('soundEnabled')}
                className={cn("p-2 rounded-full transition-colors", settings.soundEnabled ? "bg-[#f19537] text-white" : "bg-white/5 text-gray-500")}
              >
                {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Mobile/Tablet Balance Button (Orange) */}
            <Button
              onClick={() => setIsDepositOpen(true)}
              className="lg:hidden flex h-8 bg-[#f19537]/90 hover:bg-[#f19537] text-white px-3 py-0 rounded-full border border-[#f19537]/20 shadow-lg"
            >
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-black leading-none">
                    KES {parseFloat(player.balance).toFixed(2)}
                  </span>
                </div>
                <div className="w-[1px] h-4 bg-white/20 mx-1" />
                <span className="text-[9px] font-black uppercase">Deposit</span>
              </div>
            </Button>

            {/* Desktop View */}
            <div className="hidden lg:flex items-center gap-4">
              {/* Audio Toggles */}
              <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 mr-2">
                <button
                  onClick={() => toggleSetting('musicEnabled')}
                  className={cn("transition-colors", settings.musicEnabled ? "text-[#f19537]" : "text-gray-500")}
                  title="Toggle Music"
                >
                  {settings.musicEnabled ? <Music className="w-4 h-4" /> : <Music2 className="w-4 h-4" />}
                </button>
                <div className="w-[1px] h-3 bg-white/10" />
                <button
                  onClick={() => toggleSetting('soundEnabled')}
                  className={cn("transition-colors", settings.soundEnabled ? "text-[#f19537]" : "text-gray-500")}
                  title="Toggle Sound Effects"
                >
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-col items-end leading-none">
                <span className="text-[10px] text-gray-400 font-bold uppercase mb-0.5">Balance</span>
                <span className="text-[#3ff21d] font-black text-sm">
                  KES {parseFloat(player.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <Link to="/withdraw">
                <Button
                  className="h-10 bg-white/5 hover:bg-white/10 text-white font-black text-xs px-6 rounded-md border border-white/10"
                >
                  WITHDRAW
                </Button>
              </Link>
              <Button
                onClick={() => setIsDepositOpen(true)}
                className="h-10 bg-[#28adfa] hover:bg-[#208dd0] text-white font-black text-xs px-6 rounded-md shadow-lg shadow-blue-500/10"
              >
                DEPOSIT
              </Button>
            </div>

            <SideMenu user={{ name: player.name, phone: player.phone_number }} onDeposit={() => setIsDepositOpen(true)} />
            <DepositModal open={isDepositOpen} onOpenChange={setIsDepositOpen} />
          </>
        ) : (
          <div className="flex items-center gap-2 lg:gap-3">
            <Link to="/register">
              <button className="px-3 lg:px-5 py-1.5 lg:py-2 bg-white text-black rounded-md font-black text-[9px] lg:text-[10px] tracking-widest hover:bg-gray-100 transition-all border border-white">
                SIGN-UP
              </button>
            </Link>
            <Link to="/login">
              <button className="px-3 lg:px-5 py-1.5 lg:py-2 bg-white text-black rounded-md font-black text-[9px] lg:text-[10px] tracking-widest hover:bg-gray-100 transition-all border border-white">
                SIGN-IN
              </button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
