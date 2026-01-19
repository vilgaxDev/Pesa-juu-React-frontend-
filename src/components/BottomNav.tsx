import { Wallet, Play, PlusCircle, ArrowDownToLine, MessageSquare } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

export const BottomNav = () => {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0b1624]/95 backdrop-blur-md border-t border-white/10 px-2 py-1">
            <div className="flex items-center justify-between max-w-md mx-auto relative">
                <Link to="/transactions" className="flex flex-col items-center gap-1 flex-1 py-1">
                    <Wallet className={cn("w-5 h-5", isActive('/transactions') ? "text-[#28adfa]" : "text-gray-400")} />
                    <span className={cn("text-[9px] font-black uppercase tracking-tighter", isActive('/transactions') ? "text-[#28adfa]" : "text-gray-400")}>
                        Wallet
                    </span>
                </Link>
                <Link to="/" className="flex flex-col items-center gap-1 flex-1 py-1">
                    <Play className={cn("w-5 h-5", isActive('/') ? "text-[#28adfa]" : "text-gray-400")} />
                    <span className={cn("text-[9px] font-black uppercase tracking-tighter", isActive('/') ? "text-[#28adfa]" : "text-gray-400")}>
                        Play Game
                    </span>
                </Link>

                {/* Central Deposit Button */}
                <div className="flex-1 -mt-6 flex flex-col items-center pointer-events-none">
                    <button className="pointer-events-auto w-12 h-12 bg-gradient-to-b from-[#1a242d] to-[#0b1624] rounded-full border-4 border-[#0b1624] flex items-center justify-center shadow-2xl">
                        <PlusCircle className="w-8 h-8 text-[#28adfa]" />
                    </button>
                    <span className="text-[9px] font-black uppercase tracking-tighter text-[#28adfa] mt-1">
                        Deposit
                    </span>
                </div>

                <Link to="/withdraw" className="flex flex-col items-center gap-1 flex-1 py-1">
                    <ArrowDownToLine className={cn("w-5 h-5", isActive('/withdraw') ? "text-[#28adfa]" : "text-gray-400")} />
                    <span className={cn("text-[9px] font-black uppercase tracking-tighter", isActive('/withdraw') ? "text-[#28adfa]" : "text-gray-400")}>
                        Withdrawals
                    </span>
                </Link>
                <button className="flex flex-col items-center gap-1 flex-1 py-1">
                    <MessageSquare className="text-gray-400 w-5 h-5" />
                    <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400">
                        Chat/Rain
                    </span>
                </button>
            </div>
        </div>
    );
};
