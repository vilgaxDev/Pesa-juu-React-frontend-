import { useState } from "react";
import { X, ShieldCheck, Hash, Key } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const getMultiplierStyle = (value: number) => {
  if (value < 2) return "border-[#34b4f5] bg-[#34b4f5]/10 text-[#34b4f5] hover:bg-[#34b4f5]/20"; // Blue
  if (value < 10) return "border-[#913ef8] bg-[#913ef8]/10 text-[#913ef8] hover:bg-[#913ef8]/20"; // Purple
  return "border-[#c017b0] bg-[#c017b0]/10 text-[#c017b0] hover:bg-[#c017b0]/20"; // Pink/Magenta
};

interface MultiplierHistoryProps {
  recentRounds?: any[];
}

export const MultiplierHistory = ({ recentRounds = [] }: MultiplierHistoryProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRound, setSelectedRound] = useState<any>(null);

  const handleOpenDetails = (round: any) => {
    setSelectedRound(round);
  };

  return (
    <div className="relative group">
      <div className="flex gap-1.5 py-1.5 px-2 bg-[#0b0c14] items-center overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 items-center">
          {recentRounds.slice(0, 20).map((round, idx) => (
            <button
              key={round.id || idx}
              onClick={() => handleOpenDetails(round)}
              className={cn(
                "flex-shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-black font-game border transition-all hover:brightness-125 active:scale-95",
                getMultiplierStyle(round.multiplier)
              )}
            >
              {round.multiplier?.toFixed(2)}x
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="sticky right-0 flex-shrink-0 w-8 h-6 flex items-center justify-center bg-[#1a242d] rounded-full border border-white/10 cursor-pointer hover:bg-white/10 transition-all z-10 shadow-lg"
        >
          <span className="text-[#28adfa] text-xs font-bold mt-[-2px]">...</span>
        </button>
      </div>

      {/* Expanded Grid View - Changed to Relative to avoid blocking the plane */}
      {isOpen && (
        <div className="w-full bg-[#0b1624]/60 backdrop-blur-sm border-b border-white/5 shadow-inner animate-in fade-in slide-in-from-top-4 duration-300 p-3 pt-4 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-[10px] text-[#28adfa] font-black uppercase tracking-[0.2em] flex items-center gap-2 opacity-80">
                <ShieldCheck className="w-3 h-3" />
                ROUND HISTORY
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-1.5 max-h-[300px] lg:max-h-[400px] overflow-y-auto pr-1 custom-scrollbar pb-1">
              {recentRounds.map((round, idx) => (
                <button
                  key={round.id || idx}
                  onClick={() => {
                    handleOpenDetails(round);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex items-center justify-center px-1 py-1 rounded-full text-[9px] font-black font-game border transition-all hover:scale-105 active:scale-95",
                    getMultiplierStyle(round.multiplier)
                  )}
                >
                  {round.multiplier?.toFixed(2)}x
                </button>
              ))}
            </div>
          </div>
          <div className="h-0.5 mt-2 bg-gradient-to-r from-transparent via-[#28adfa]/20 to-transparent" />
        </div>
      )}

      {/* Round Details / Provably Fair Modal */}
      <Dialog open={!!selectedRound} onOpenChange={() => setSelectedRound(null)}>
        <DialogContent className="bg-[#0b1624] border border-[#208dd0]/20 text-white max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#28adfa]">
              <ShieldCheck className="w-5 h-5" />
              ROUND INFORMATION
            </DialogTitle>
            <DialogDescription className="sr-only">
              Detailed information about the selected game round, including result, server seed and verification hash.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between p-3 bg-black/30 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400 font-bold uppercase">Round ID</span>
              <span className="font-mono font-bold text-[#34b4f5]">#{selectedRound?.id}</span>
            </div>

            <div className="flex flex-col gap-2 p-3 bg-black/30 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400 font-bold uppercase">Result</span>
              <div className={cn(
                "text-3xl font-black font-game text-center",
                selectedRound?.multiplier >= 10 ? "text-[#c017b0]" :
                  selectedRound?.multiplier >= 2 ? "text-[#913ef8]" : "text-[#34b4f5]"
              )}>
                {selectedRound?.multiplier?.toFixed(2)}x
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase px-1">
                <Key className="w-3 h-3" /> Server Seed
              </div>
              <div className="p-3 bg-black/50 rounded-xl border border-white/5 font-mono text-[10px] break-all text-gray-300">
                {selectedRound?.server_seed ?
                  selectedRound.server_seed.substring(0, 8) + "********************************" + selectedRound.server_seed.substring(selectedRound.server_seed.length - 8)
                  : "N/A"}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase px-1">
                <Hash className="w-3 h-3" /> Verification Hash
              </div>
              <div className="p-3 bg-black/50 rounded-xl border border-white/5 font-mono text-[10px] break-all text-[#28adfa]">
                {selectedRound?.hash || "N/A"}
              </div>
            </div>

            <div className="p-3 bg-[#28adfa]/10 rounded-xl border border-[#28adfa]/20 flex items-start gap-3">
              <ShieldCheck className="w-10 h-10 text-[#28adfa] shrink-0" />
              <p className="text-[10px] text-gray-300 leading-relaxed italic">
                This game uses Provably Fair technology. The result was determined before the round started using the hash and encrypted server seed provided above.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
