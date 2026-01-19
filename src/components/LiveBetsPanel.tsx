import { useState, useEffect, useRef } from "react";
import { Users, MessageCircle, CloudRain, Send, Smile, ThumbsUp, Reply, Lock, AlertCircle, ChevronDown } from "lucide-react";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import axios from "axios";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TabType = "live-bets" | "live-withdrawals" | "chats";

interface ChatMessage {
  id: number;
  player_id: number;
  message: string;
  type: string;
  created_at: string;
  player: {
    id: number;
    name: string;
  };
}

interface Withdrawal {
  id: number;
  amount: string;
  created_at: string;
  player: {
    name: string;
    phone_number: string;
  };
}

interface LiveBetsPanelProps {
  activeBets?: any[];
  stats?: {
    total_amount: number;
    total_winnings: number;
    online_users: number;
    playing_count: number;
    total_bets: number;
    house_profit: number;
  };
  roundStatus?: 'waiting' | 'flying' | 'crashed';
}

export const LiveBetsPanel = ({ activeBets = [], stats, roundStatus }: LiveBetsPanelProps) => {
  const [activeTab, setActiveTab] = useState<TabType>("live-bets");
  const { player, token } = usePlayerAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const balance = parseFloat(player?.balance || "0");
  const isChatRestricted = balance < 500;

  const fetchChats = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data);
    } catch (error) {
      console.error("Failed to fetch chats", error);
    }
  };

  const fetchWithdrawals = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/recent-withdrawals`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWithdrawals(response.data);
    } catch (error) {
      console.error("Failed to fetch withdrawals", error);
    }
  };

  useEffect(() => {
    if (activeTab === "chats" && token) {
      fetchChats();
      const interval = setInterval(fetchChats, 3000);
      return () => clearInterval(interval);
    }
  }, [activeTab, token]);

  useEffect(() => {
    if (activeTab === "live-withdrawals" && token) {
      fetchWithdrawals();
      const interval = setInterval(fetchWithdrawals, 5000);
      return () => clearInterval(interval);
    }
  }, [activeTab, token]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    if (isChatRestricted) {
      toast.error("you have to have a balance of KES 500 for you to chat");
      return;
    }

    setIsSending(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/chats`,
        { message: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages([...messages, response.data]);
      setNewMessage("");
    } catch (error: any) {
      const msg = error.response?.data?.message || "Failed to send message";
      toast.error(msg);
    } finally {
      setIsSending(false);
    }
  };

  const onlineUsers = stats?.online_users || 80;
  const playingCount = stats?.playing_count || 20;

  return (
    <div className="bg-[#0b1624] rounded-lg border border-white/5 h-full flex flex-col shadow-2xl overflow-hidden font-sans">
      {/* Tabs */}
      <div className="flex bg-[#1a242d] p-1 gap-1">
        <button
          onClick={() => setActiveTab("live-bets")}
          className={cn(
            "flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all tracking-wider",
            activeTab === "live-bets" ? "bg-[#208dd0] text-white" : "text-gray-400 hover:text-gray-200"
          )}
        >
          Live Bets
        </button>
        <button
          onClick={() => setActiveTab("live-withdrawals")}
          className={cn(
            "flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all tracking-wider",
            activeTab === "live-withdrawals" ? "bg-[#208dd0] text-white" : "text-gray-400 hover:text-gray-200"
          )}
        >
          Withdrawals
        </button>
        <button
          onClick={() => setActiveTab("chats")}
          className={cn(
            "flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1 tracking-wider",
            activeTab === "chats" ? "bg-[#208dd0] text-white" : "text-gray-400 hover:text-gray-200"
          )}
        >
          Chats/Rain
        </button>
      </div>

      {/* Online stats Bar - Only show on live-bets tab */}
      {activeTab === "live-bets" && (
        <div className="flex items-center justify-between px-6 py-2 bg-gradient-to-r from-[#208dd0] to-[#28adfa] text-white font-black text-[10px] tracking-tight">
          <div className="flex items-center gap-1 uppercase">ONLINE USERS: {onlineUsers}</div>
          <div className="opacity-40">|</div>
          <div className="flex items-center gap-2 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1eed3e] shadow-[0_0_8px_#1eed3e]" />
            PLAYING : {playingCount}
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "live-bets" && (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-1 px-4 py-3 bg-[#0b1624] border-b border-white/5">
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">Total Bets</span>
                <span className="text-xs font-black text-white">{stats?.total_bets || 0}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">Total Amount</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[8px] font-bold text-gray-500">KES</span>
                  <span className="text-xs font-black text-white">
                    {Number(stats?.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end text-right">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">Total Winnings</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[8px] font-bold text-gray-500">KES</span>
                  <span className="text-xs font-black text-white">
                    {Number(stats?.total_winnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Table header */}
            <div className="grid grid-cols-[1fr_1.8fr_1.2fr] px-4 py-2 bg-[#0b1624] border-b border-white/5">
              <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">User</span>
              <span className="text-center text-[8px] text-gray-500 font-bold uppercase tracking-widest">Bet KES X</span>
              <div className="flex flex-col items-end">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">Cash Out KES</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/[0.03] scrollbar-thin scrollbar-thumb-white/5">
              {activeBets.length === 0 ? (
                <div className="p-10 text-center text-gray-600 text-[10px] font-bold uppercase tracking-widest italic opacity-50">
                  Awaiting Next Round...
                </div>
              ) : (
                activeBets.map((bet, idx) => (
                  <div key={idx} className={cn(
                    "grid grid-cols-[1fr_1.8fr_1.2fr] gap-2 px-4 py-1.5 items-center transition-all duration-300",
                    bet.user === player?.name && "bg-[#208dd0]/20 border border-[#208dd0]/50 shadow-[0_0_10px_rgba(32,141,208,0.2)]", // Highlight user
                    bet.status === 'won' ? "bg-[#113a19]/40 border-y border-[#3ff21d]/10" :
                      bet.status === 'lost' ? "bg-[#2a1313]/40 border-y border-[#f21d1d]/10 opacity-70" :
                        bet.status === 'queued' ? "bg-[#208dd0]/10 border-y border-[#208dd0]/20 animate-pulse" :
                          "hover:bg-white/[0.01]"
                  )}>
                    <span className={cn(
                      "text-[10px] font-bold truncate",
                      bet.status === 'won' ? "text-[#3ff21d]" :
                        bet.status === 'lost' ? "text-[#f21d1d]" :
                          bet.status === 'queued' ? "text-[#208dd0]" :
                            "text-gray-500"
                    )}>
                      {bet.user}
                    </span>
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-[7px] font-bold text-gray-500 uppercase">KES</span>
                      <span className={cn("text-[10px] font-black", bet.status === 'won' ? "text-white" : "text-gray-400")}>
                        {Number(bet.bet).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                      {bet.status === 'won' && (
                        <span className="text-[#208dd0] text-[9px] font-black tracking-tight">x{Number(bet.multiplier).toFixed(2)}x</span>
                      )}
                    </div>
                    <div className="text-right">
                      {bet.status === 'won' ? (
                        <span className="text-[10px] font-black text-[#3ff21d]">
                          KES {Number(bet.cashout).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      ) : bet.status === 'queued' ? (
                        <span className="text-[8px] font-black text-[#208dd0] uppercase tracking-tighter">Next Round</span>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-600 tracking-tighter">--</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === "live-withdrawals" && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0b1624]">
            {withdrawals.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center text-gray-600 text-[9px] font-black uppercase tracking-[0.2em] opacity-30">
                NO RECENT ACTIVITY
              </div>
            ) : (
              withdrawals.map((w, idx) => (
                <div key={w.id || idx} className="bg-white rounded-lg p-4 shadow-sm relative overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500 border border-gray-100">
                  <div className="space-y-4">
                    {/* Header - Bold Name */}
                    <div className="space-y-1">
                      <h3 className="font-black text-[13px] text-[#0b1624] tracking-tight uppercase leading-none">
                        {w.player.name}
                      </h3>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] text-[#4a5568] font-bold">
                          {w.player.name} (******{w.player.phone_number.slice(-4)}) has
                        </span>
                        <span className="bg-[#e1f9eb] text-[#2d9d78] px-2 py-0.5 rounded text-[10px] font-black uppercase">
                          Withdrawn
                        </span>
                        <span className="text-[11px] text-[#4a5568] font-bold">
                          KES {parseFloat(w.amount).toLocaleString()} via mpesa
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400 font-bold mt-1">
                        {format(new Date(w.created_at), 'hh:mm:ss a')}
                      </div>
                    </div>

                    {/* Amount Pill - Bottom Left */}
                    <div className="pt-1">
                      <div className="bg-[#48d38e] text-white px-3 py-1.5 rounded-lg font-black text-xs inline-block shadow-sm">
                        KES {parseFloat(w.amount).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "chats" && (
          <div className="flex-1 flex flex-col bg-[#0b1624] overflow-hidden">
            {/* Messages List */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/5">
              {/* Guest/Connected header as per screenshot */}
              <div className="flex items-center gap-3 p-3 bg-[#1a242d] rounded-lg mb-6">
                <div className="w-10 h-10 rounded-full bg-[#208dd0] flex items-center justify-center text-white font-black text-lg">?</div>
                <div className="flex-1">
                  <p className="font-black text-xs text-white uppercase tracking-tighter">GUEST USER</p>
                  <p className="text-[10px] text-gray-500 font-bold">Not logged in</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-[10px] text-green-500 font-black uppercase">Connected</span>
                </div>
              </div>

              {messages.map((chat, idx) => (
                <div key={chat.id || idx} className="flex gap-3 group animate-in slide-in-from-bottom-1 duration-300">
                  <div className="w-8 h-8 rounded bg-[#1a242d] flex flex-shrink-0 items-center justify-center text-[11px] font-black text-[#208dd0] border border-white/5">
                    {chat.player.name.substring(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="bg-[#1a242d] rounded-xl rounded-tl-none p-3 border border-white/5 group-hover:bg-[#1f2b36] transition-colors">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="font-black text-[11px] text-white tracking-tight">{chat.player.name}</span>
                        <span className="text-[8px] text-gray-600 font-black">
                          {format(new Date(chat.created_at), 'MM/dd/yyyy')} at {format(new Date(chat.created_at), 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 leading-relaxed">{chat.message}</p>

                      <div className="flex items-center gap-4 mt-2">
                        <button className="flex items-center gap-1 text-[9px] font-black text-gray-500 hover:text-[#208dd0] transition-colors uppercase">
                          <ThumbsUp className="w-3 h-3" />
                          <span>0</span>
                        </button>
                        <button className="flex items-center gap-1 text-[9px] font-black text-gray-500 hover:text-[#208dd0] transition-colors uppercase">
                          <Reply className="w-3 h-3" />
                          <span>Reply</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Restriction Banner & Input Area */}
            <div className="p-4 bg-[#0b1624] border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[10px] font-black text-white uppercase tracking-tighter">Balance:</span>
                  <span className="text-[11px] font-black text-[#ff4b4b]">KES {balance.toFixed(2)}</span>
                </div>
                {isChatRestricted && (
                  <div className="flex items-center gap-1.5 text-[#ff4b4b]">
                    <Lock className="w-3 h-3" />
                    <span className="text-[9px] font-black uppercase tracking-tighter">CHAT RESTRICTED</span>
                  </div>
                )}
              </div>

              {isChatRestricted && (
                <div className="relative group">
                  <div className="bg-[#ff4b4b]/10 border border-[#ff4b4b] rounded-lg p-3 flex items-center justify-center gap-3 animate-pulse">
                    <div className="flex-1 text-center">
                      <p className="text-[10px] md:text-[11px] font-black text-white leading-tight">
                        Chat Access is restricted for players with balance below 500 KES
                      </p>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-[#5c4fff] flex items-center justify-center shadow-lg cursor-pointer">
                      <ChevronDown className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message here..."
                    disabled={isChatRestricted || !token}
                    className="w-full bg-[#1a242d] border border-white/10 rounded-lg py-2.5 px-4 pr-10 text-[11px] text-white font-bold focus:outline-none focus:border-[#208dd0] disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-600"
                  />
                  <button
                    type="button"
                    disabled={isChatRestricted || !token}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    <Smile className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!newMessage.trim() || isSending || isChatRestricted || !token}
                  className="w-10 h-10 bg-[#208dd0] rounded-lg flex items-center justify-center text-white disabled:opacity-50 hover:bg-[#28adfa] transition-colors shadow-lg shadow-[#208dd0]/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Footer Session Info */}
      <div className="px-4 py-3 bg-[#111a24] border-t border-white/5">
        <div className="flex items-center justify-between opacity-80">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#0b1624] border border-white/10 flex items-center justify-center text-gray-600">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-gray-300 uppercase tracking-tighter">Authenticated</span>
              <span className="text-[8px] text-gray-600 font-bold uppercase leading-none">Game Session Active</span>
            </div>
          </div>
          <div className="flex flex-col items-end leading-none">
            <div className="flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-[#3ff21d]" />
              <span className="text-[9px] text-[#3ff21d] font-black uppercase">Secure</span>
            </div>
            <span className="text-[7px] text-gray-700 font-bold">SHA-256</span>
          </div>
        </div>
      </div>
    </div>
  );
};
