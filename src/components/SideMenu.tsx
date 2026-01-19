import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
    Music,
    PlayCircle,
    Wallet,
    History,
    LogOut,
    Menu,
    ChevronRight,
    Volume2
} from "lucide-react";
import { usePlayerAuth } from "@/context/PlayerAuthContext";

interface SideMenuProps {
    user: {
        name: string;
        phone: string;
    };
    onDeposit?: () => void;
}

export const SideMenu = ({ user, onDeposit }: SideMenuProps) => {
    const { logout, settings, toggleSetting } = usePlayerAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <button className="p-2 hover:bg-muted rounded transition-colors group">
                    <Menu className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                </button>
            </SheetTrigger>
            <SheetContent className="w-[300px] sm:w-[350px] bg-card border-l border-border/50 p-0 flex flex-col">
                <SheetHeader className="p-4 border-b border-border/30 bg-muted/20">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12 border-2 border-primary/20 bg-secondary">
                            <AvatarFallback className="bg-secondary text-secondary-foreground font-bold text-lg">
                                {user.name.substring(0, 1).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col text-left">
                            <SheetTitle className="text-sm font-bold uppercase tracking-wide">
                                {user.name}
                            </SheetTitle>
                            <span className="text-xs text-muted-foreground font-medium">
                                {user.phone}
                            </span>
                        </div>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto py-4 space-y-6 px-4">
                    {/* Settings */}
                    <div className="space-y-3 p-1">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Music className="w-4 h-4 text-muted-foreground" />
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Music</span>
                            </div>
                            <Switch
                                checked={settings.musicEnabled}
                                onCheckedChange={() => toggleSetting('musicEnabled')}
                                className="scale-90"
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Volume2 className="w-4 h-4 text-muted-foreground" />
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Sound Effects</span>
                            </div>
                            <Switch
                                checked={settings.soundEnabled}
                                onCheckedChange={() => toggleSetting('soundEnabled')}
                                className="scale-90"
                            />
                        </div>
                    </div>

                    {/* Action Button */}
                    <Button
                        onClick={onDeposit}
                        className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold uppercase py-6 text-sm tracking-widest shadow-lg shadow-black/20"
                    >
                        Offer Rain
                    </Button>

                    {/* Navigation Items */}
                    <nav className="space-y-1">
                        <Link to="/">
                            <button className="w-full flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted transition-colors group">
                                <div className="flex items-center gap-3">
                                    <PlayCircle className="w-5 h-5 text-primary" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Play PESAJUU</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </Link>

                        <div className="pt-4 pb-2">
                            <h3 className="px-3 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">My Account</h3>
                            <div className="space-y-1">
                                <Link to="/withdraw" className="w-full flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted transition-colors">
                                    <Wallet className="w-5 h-5 text-muted-foreground" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Withdraw Funds</span>
                                </Link>
                                <Link to="/transactions">
                                    <button className="w-full flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted transition-colors">
                                        <History className="w-5 h-5 text-muted-foreground" />
                                        <span className="text-xs font-bold uppercase tracking-wider">My Transactions</span>
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </nav>

                    {/* Affiliate Section */}
                    <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-4 space-y-3">
                        <p className="text-xs font-medium leading-relaxed">
                            <span className="text-blue-400 font-bold uppercase">Invite Friends</span> and get <span className="text-blue-400 font-bold">40%</span> on their first Deposit.
                        </p>
                        <Button variant="outline" className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10 font-bold uppercase text-[10px] py-1 tracking-widest">
                            Register as Affiliate
                        </Button>
                    </div>
                </div >

                {/* Footer */}
                < div className="p-4 border-t border-border/30" >
                    <Button
                        onClick={handleLogout}
                        variant="destructive"
                        className="w-full font-bold uppercase tracking-widest gap-2 py-6 text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </Button>
                    <div className="mt-4 flex flex-col items-center gap-1 opacity-50">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-tighter">This game is</span>
                        <div className="flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[9px] font-bold text-green-500 uppercase tracking-widest">Provably Fair</span>
                        </div>
                    </div>
                </div >
            </SheetContent >
        </Sheet >
    );
};
